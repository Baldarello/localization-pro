// Auth condivisa: sessione Passport, API key (X-Api-Key-Prefix + Authorization: Bearer) o X-User-ID.
const UserDao = require("../database/dao/UserDao.js");
const ProjectDao = require("../database/dao/ProjectDao.js");
const { contribBranchName } = require("../constants.js");
const logger = require("../helpers/logger.js").default;

// Risolve l'utente dalla richiesta. Ritorna { user } (user null se anonimo),
// { error: 500 } su errore interno, { unauthorized: msg } se credenziali presenti ma non valide.
const resolveAuthUser = async (req) => {
  if (req.isAuthenticated()) return { user: req.user };
  const keyPrefix = req.headers["x-api-key-prefix"];
  const authHeader = req.headers["authorization"];
  if (keyPrefix && authHeader && authHeader.startsWith("Bearer ")) {
    const secret = authHeader.substring(7);
    try {
      const result = await ProjectDao.validateAndGetApiKey(keyPrefix, secret);
      if (result) {
        req.apiKey = result.apiKey;
        return { user: result.user };
      }
    } catch (error) {
      logger.error("API Key Auth Error:", error);
      return { error: 500 };
    }
  }
  // X-User-ID e' una backdoor di sviluppo: la accettiamo solo fuori produzione E solo se
  // DEV_USER_ID_HEADER=true e' impostato esplicitamente (mai in prod, mai di default).
  const userId = process.env.NODE_ENV === "production" || process.env.DEV_USER_ID_HEADER !== "true" ? undefined : req.headers["x-user-id"];
  if (!userId) return { user: null };
  try {
    const user = await UserDao.getUserById(userId);
    if (!user) return { unauthorized: "Unauthorized: Invalid user ID." };
    return { user };
  } catch (error) {
    logger.error("Authentication error:", error);
    return { error: 500 };
  }
};

const authenticate = async (req, res, next) => {
  const { user, error, unauthorized } = await resolveAuthUser(req);
  if (error) return res.status(500).json({ message: "Internal Server Error" });
  if (unauthorized) return res.status(401).json({ message: unauthorized });
  if (!user) return res.status(401).json({ message: "Unauthorized: No active session or valid API key found." });
  // Scope della API key: una chiave readonly non puo' fare scritture REST (GET/HEAD/OPTIONS ok).
  // Su MCP (solo POST) il controllo e' per-tool in routes/mcp.js.
  if (req.apiKey && req.apiKey.permissions === "readonly" && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return res.status(403).json({ message: "Forbidden: read-only API key cannot perform writes." });
  }
  req.user = user;
  next();
};

// Come authenticate ma non blocca: req.user resta undefined se anonimo (usato dall'endpoint MCP,
// che espone solo i tool pubblici agli anonimi).
const authenticateOptional = async (req, res, next) => {
  const { user } = await resolveAuthUser(req);
  if (user) req.user = user;
  next();
};

// Verifica che la richiesta riguardi un progetto a cui il chiamante puo' accedere:
// - API key: la chiave deve appartenere al progetto richiesto (req.apiKey.projectId === projectId)
// - sessione: l'utente deve essere membro del team del progetto
const requireProjectMember = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.params.id;
    const project = await ProjectDao.getProjectById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    if (req.apiKey) {
      if (req.apiKey.projectId !== projectId) return res.status(403).json({ message: "Forbidden: API key does not belong to this project." });
    } else if (!req.user || !project.team || !project.team[req.user.id]) {
      return res.status(403).json({ message: "Forbidden: you are not a member of this project." });
    }
    req.project = project;
    next();
  } catch (error) {
    next(error);
  }
};

// Scrittura su branch: admin/editor su qualsiasi branch; translator solo sul proprio branch
// di contribuzione "contrib-<nome>-<id>" (mai su main/prod). Ritorna anche il langCode opzionale per
// verificare che il translator traduca solo le lingue assegnate.
// Risolve il branch di contribuzione del translator: prima la colonna Branches.contributorId,
// poi fallback legacy (membership.contribBranch o nome branch contrib-<...>-<idSuffix>).
const resolveContribBranch = (project, user) => {
  const own = (project.branches || []).find((b) => b.contributorId === user.id);
  if (own) return own.name;
  const membership = project && project.team && project.team[user.id];
  if (membership && membership.contribBranch) return membership.contribBranch;
  const suffix = `-${String(user.id).replace(/^user-/, "")}`;
  const legacy = (project.branches || []).find((b) => b.name.startsWith("contrib-") && b.name.endsWith(suffix));
  return legacy ? legacy.name : contribBranchName(user);
};
const canWriteBranch = (project, user, branchName) => {
  const membership = project && project.team && project.team[user.id];
  if (!membership) return false;
  if (membership.role === "admin" || membership.role === "editor") return true;
  return membership.role === "translator" && branchName === resolveContribBranch(project, user);
};
const canWriteLocale = (project, userId, langCode) => {
  const membership = project && project.team && project.team[userId];
  if (!membership) return false;
  if (membership.role === "admin" || membership.role === "editor") return true;
  return membership.role === "translator" && (!langCode || (membership.languages || []).includes(langCode));
};
// Da usare DOPO requireProjectMember (usa req.project e req.user).
// getBranchName/getLangCode sono funzioni di (req) -> string; langCode null = nessuna restrizione lingua.
const requireWriteAccess = (getBranchName, getLangCode) => async (req, res, next) => {
  try {
    const branchName = getBranchName(req);
    if (!canWriteBranch(req.project, req.user, branchName)) {
      return res.status(403).json({ message: "Forbidden: translators can only write to their own contribution branch." });
    }
    const langCode = getLangCode ? getLangCode(req) : null;
    if (!canWriteLocale(req.project, req.user.id, langCode)) {
      return res.status(403).json({ message: `Forbidden: you can only translate the languages assigned to you.` });
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Blocca le écriture su branch protetti (isProtected). Da usare DOPO requireProjectMember
// (usa req.project) e requireWriteAccess, sulle route che modificano il branch.
const requireBranchNotProtected = (getBranchName) => async (req, res, next) => {
  try {
    const branchName = getBranchName(req);
    const branch = (req.project.branches || []).find((b) => b.name === branchName);
    if (branch && branch.isProtected) {
      return res.status(403).json({ message: "Forbidden: this branch is protected." });
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Rate limiter in-memory (per IP+path): enough to slow brute force without external deps.
const rateLimit = (max, windowMs) => {
  const attempts = new Map();
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`;
    const now = Date.now();
    let a = attempts.get(key);
    if (!a || now > a.reset) {
      a = { count: 0, reset: now + windowMs };
      attempts.set(key, a);
    }
    a.count += 1;
    if (a.count > max) return res.status(429).json({ message: "Too many requests, please try again later." });
    next();
  };
};

module.exports = { authenticate, authenticateOptional, requireProjectMember, requireWriteAccess, requireBranchNotProtected, canWriteBranch, canWriteLocale, resolveContribBranch, rateLimit };
