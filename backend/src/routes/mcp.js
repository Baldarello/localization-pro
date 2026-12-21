// MCP (Model Context Protocol) endpoint: Streamable HTTP stateless su /api/v1/mcp.
// Auth lato backend riutilizzata: sessione Passport oppure API key (X-Api-Key-Prefix + Authorization: Bearer).
// Anonimi: solo il tool pubblico "register" (signup via agente); tutti gli altri tool richiedono auth.
// I branch sono trattabili come ambienti separati: letture/scritture/history accettano il parametro "branch".
const express = require("express");
const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StreamableHTTPServerTransport } = require("@modelcontextprotocol/sdk/server/streamableHttp.js");
const { z } = require("zod");
const ProjectDao = require("../database/dao/ProjectDao.js");
const UserDao = require("../database/dao/UserDao.js");
const { authenticateOptional, canWriteBranch, canWriteLocale } = require("../middleware/auth.js");
const { contribBranchName } = require("../constants.js");
const { resolveContribBranch } = require("../middleware/auth.js");
const logger = require("../helpers/logger.js").default;
const { sendVerificationEmail } = require("../helpers/mailer.js");

const router = express.Router();

const toResult = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const toError = (message) => ({ content: [{ type: "text", text: message }], isError: true });

// Verifica che l'utente sia membro del progetto (team include il owner come admin).
// Con API key vale anche lo scope della chiave: deve appartenere al progetto richiesto.
const getAccessibleProject = async (user, projectId, apiKey) => {
  const project = await ProjectDao.getProjectById(projectId);
  if (!project) throw new Error(`Project '${projectId}' not found.`);
  if (apiKey && apiKey.projectId !== projectId) throw new Error(`Access denied: API key is scoped to project '${apiKey.projectId}'.`);
  if (!project.team || !project.team[user.id]) throw new Error(`Access denied to project '${projectId}'.`);
  return project;
};

// Scrittura traduzioni: admin/editor sempre; translator solo sulle lingue assegnate.
const canWriteTranslation = (project, userId, langCode) => {
  const membership = project.team && project.team[userId];
  if (!membership) return false;
  if (membership.role === "admin" || membership.role === "editor") return true;
  if (membership.role === "translator") return !langCode || (membership.languages || []).includes(langCode);
  return false;
};

const findBranch = (project, branchName) => {
  const branch = (project.branches || []).find((b) => b.name === branchName);
  if (!branch) throw new Error(`Branch '${branchName}' not found in project '${project.id}'.`);
  return branch;
};

// I branch protetti non si scrivono/commitano via MCP (come dal frontend).
const assertBranchWritable = (project, branchName) => {
  if (findBranch(project, branchName).isProtected) throw new Error(`Branch '${branchName}' is protected.`);
};

// Rate limit specifico del tool pubblico register (5/min/IP come la route REST /auth/register):
// senza, l'endpoint MCP (60/min) permetterebbe email flood via email di verifica.
const registerAttempts = new Map();
const registerRateOk = (ip) => {
  const now = Date.now();
  const a = registerAttempts.get(ip);
  if (!a || now > a.reset) {
    registerAttempts.set(ip, { count: 1, reset: now + 60e3 });
    return true;
  }
  a.count += 1;
  return a.count <= 5;
};

const createMcpServer = (user, apiKey, clientIp) => {
  const server = new McpServer({ name: "tnt-localization-pro", version: "1.0.0" });

  // Utente anonimo: solo tool pubblici (register). Tutto il resto resta irraggiungibile.
  if (!user) {
    server.registerTool(
      "register",
      {
        title: "Register",
        description: "Create a new user account (public, no authentication required). After registering, authenticate via REST POST /api/v1/auth/login (session cookie) or a project API key to unlock all other tools.",
        inputSchema: {
          name: z.string().min(1).describe("Full name"),
          email: z.string().email().describe("Email address"),
          pass: z.string().min(8).describe("Password (min 8 characters)"),
          ref: z.string().optional().describe("Optional referral code (from a /register?ref=<code> or /contribute/<projectId>?ref=<code> link)")
        }
      },
      async ({ name, email, pass, ref }) => {
        try {
          if (!registerRateOk(clientIp || "unknown")) return toError("Too many requests, please try again later.");
          const newUser = await UserDao.registerUser(name, email, pass, ref);
          const verification = await UserDao.setupEmailVerification(newUser.id);
          if (verification.required) {
            await sendVerificationEmail({ name: newUser.name, email: newUser.email }, verification.token);
          }
          return toResult({
            user: newUser,
            message: verification.required
              ? "Registration successful! A verification link was sent to your email — verify it, then log in via /api/v1/auth/login to get a session, or create a project API key."
              : "Registration successful! Log in via /api/v1/auth/login to get a session, or create a project API key."
          });
        } catch (e) {
          // Messaggio generico: niente account enumeration via messaggio di errore.
          return toError("Registration failed: invalid data or email already in use.");
        }
      }
    );
    server.registerTool(
      "list_public_projects",
      {
        title: "List public projects (marketplace)",
        description: "Browse public localization projects open to community contributions (public, no authentication required). Each entry has id, name, languages and term count. Use the project id with the web app at /contribute/<projectId> to contribute.",
        inputSchema: {
          q: z.string().optional().describe("Optional name search"),
          lang: z.string().optional().describe("Optional language code filter, e.g. 'it'")
        }
      },
      async ({ q, lang }) => {
        try {
          let projects = await ProjectDao.getPublicProjects();
          if (q) projects = projects.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
          if (lang) projects = projects.filter((p) => (p.languages || []).some((l) => l.code === lang));
          return toResult(projects);
        } catch (e) {
          return toError(e.message);
        }
      }
    );
    return server;
  }

  server.registerTool(
    "list_projects",
    { title: "List projects",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false }, description: "List all localization projects the authenticated user is a member of." },
    async () => {
      const projects = await ProjectDao.getAllProjects(user.id);
      // Con API key solo il progetto della chiave (niente lista completa del creator con email altrui).
      return toResult(apiKey ? projects.filter((p) => p.id === apiKey.projectId) : projects);
    }
  );

  server.registerTool(
    "get_project",
    {
      title: "Get project",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      description: "Full details of a project (languages, branches with commits, team roles) by ID.",
      inputSchema: { projectId: z.string().describe("Project ID, e.g. proj-1234567890") }
    },
    async ({ projectId }) => {
      try {
        return toResult(await getAccessibleProject(user, projectId, apiKey));
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "get_project_locales",
    {
      title: "Get project locales",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      description: "List the language locales configured for a project.",
      inputSchema: { projectId: z.string().describe("Project ID") }
    },
    async ({ projectId }) => {
      try {
        await getAccessibleProject(user, projectId, apiKey);
        return toResult(await ProjectDao.getLocalesForProject(projectId));
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "get_translations",
    {
      title: "Get translations (committed state)",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      description: "Key->translation map for one locale of a branch, from the LATEST COMMIT (use get_branch_terms for uncommitted working terms).",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        locale: z.string().describe("Language code, e.g. 'en', 'it'"),
        branch: z.string().optional().describe("Branch name (default 'main')")
      }
    },
    async ({ projectId, locale, branch }) => {
      try {
        await getAccessibleProject(user, projectId, apiKey);
        const translations = await ProjectDao.getTermsForLocale(projectId, locale, branch || "main");
        if (translations === null) return toError(`Project '${projectId}' or branch '${branch || "main"}' not found.`);
        return toResult({ [locale]: translations });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "set_translation",
    {
      title: "Set translation (write)",
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
      description: "Create or update the translation of a term key in a branch's working terms. Commit the branch afterwards to make it visible in get_translations. Admin/editor can write any locale; translator only assigned languages.",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        termKey: z.string().describe("Term key, e.g. 'welcome.title'"),
        locale: z.string().describe("Language code, e.g. 'en', 'it'"),
        value: z.string().describe("Translation text"),
        branch: z.string().optional().describe("Branch to write to (default: the project's current branch)")
      }
    },
    async ({ projectId, termKey, locale, value, branch }) => {
      try {
        if (apiKey && apiKey.permissions === "readonly") return toError("Access denied: read-only API key.");
        const project = await getAccessibleProject(user, projectId, apiKey);
        const targetBranch = branch || project.currentBranchName;
        if (!canWriteTranslation(project, user.id, locale)) return toError(`Access denied: role '${project.team[user.id].role}' cannot write locale '${locale}'.`);
        if (!canWriteBranch(project, user, targetBranch)) return toError(`Access denied: translators can only write to their own contribution branch '${resolveContribBranch(project, user)}'.`);
        assertBranchWritable(project, targetBranch);
        const result = await ProjectDao.upsertTranslation(projectId, termKey, locale, value, user.id, branch);
        return toResult({ branch: targetBranch, ...result });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "add_term",
    {
      title: "Add term (write)",
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      description: "Add a new empty term key to a branch's working terms.",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        text: z.string().describe("Term key, e.g. 'welcome.title'"),
        branch: z.string().optional().describe("Branch to write to (default: the project's current branch)")
      }
    },
    async ({ projectId, text, branch }) => {
      try {
        if (apiKey && apiKey.permissions === "readonly") return toError("Access denied: read-only API key.");
        const project = await getAccessibleProject(user, projectId, apiKey);
        const targetBranch = branch || project.currentBranchName;
        if (!canWriteTranslation(project, user.id)) return toError(`Access denied: role '${project.team[user.id].role}' cannot add terms.`);
        if (!canWriteBranch(project, user, targetBranch)) return toError(`Access denied: translators can only write to their own contribution branch '${resolveContribBranch(project, user)}'.`);
        assertBranchWritable(project, targetBranch);
        const term = await ProjectDao.addTerm(projectId, text, user.id, branch);
        return toResult({ branch: targetBranch, term });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "list_branches",
    {
      title: "List branches",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      description: "List branches of a project (usable as separate environments, e.g. dev/staging/prod) with protection flag and commit count.",
      inputSchema: { projectId: z.string().describe("Project ID") }
    },
    async ({ projectId }) => {
      try {
        const project = await getAccessibleProject(user, projectId, apiKey);
        return toResult({
          currentBranch: project.currentBranchName,
          branches: (project.branches || []).map((b) => ({
            name: b.name,
            isProtected: !!b.isProtected,
            commitCount: (b.commits || []).length,
            lastCommitAt: b.commits && b.commits[0] ? b.commits[0].timestamp : null,
            workingTermCount: (b.workingTerms || []).length
          }))
        });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "get_branch_terms",
    {
      title: "Get branch working terms",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      description: "All terms (with translations) in a branch's UNCOMMITTED working state.",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        branch: z.string().describe("Branch name")
      }
    },
    async ({ projectId, branch }) => {
      try {
        const project = await getAccessibleProject(user, projectId, apiKey);
        return toResult({ branch, workingTerms: findBranch(project, branch).workingTerms || [] });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "list_commits",
    {
      title: "List commits",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      description: "Commit history of a branch, newest first.",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        branch: z.string().describe("Branch name")
      }
    },
    async ({ projectId, branch }) => {
      try {
        const project = await getAccessibleProject(user, projectId, apiKey);
        const commits = findBranch(project, branch).commits || [];
        return toResult({
          branch,
          commits: commits.map((c) => ({
            id: c.id,
            message: c.message,
            timestamp: c.timestamp,
            author: c.author ? { id: c.author.id, name: c.author.name } : null,
            termCount: (c.terms || []).length
          }))
        });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "get_term_history",
    {
      title: "Get term translation history",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      description: "History of a term's translation in a branch: value at each commit (newest first) plus the current uncommitted working value.",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        termKey: z.string().describe("Term key"),
        branch: z.string().describe("Branch name"),
        locale: z.string().optional().describe("Filter to one language code; omit for all locales")
      }
    },
    async ({ projectId, termKey, branch, locale }) => {
      try {
        const project = await getAccessibleProject(user, projectId, apiKey);
        const b = findBranch(project, branch);
        const pick = (terms) => {
          const t = (terms || []).find((x) => x.text === termKey);
          if (!t) return null;
          return locale ? (t.translations || {})[locale] ?? null : t.translations || {};
        };
        const history = (b.commits || []).map((c) => ({
          commitId: c.id,
          message: c.message,
          timestamp: c.timestamp,
          author: c.author ? c.author.name : null,
          value: pick(c.terms)
        }));
        return toResult({ termKey, branch, locale: locale || null, workingValue: pick(b.workingTerms), history });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "create_branch",
    {
      title: "Create branch (write)",
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      description: "Create a new branch (e.g. an environment like 'staging' or 'prod') copying working terms and commit history from a source branch.",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        name: z.string().describe("New branch name, e.g. 'staging'"),
        from: z.string().optional().describe("Source branch to copy from (default 'main')")
      }
    },
    async ({ projectId, name, from }) => {
      try {
        if (apiKey && apiKey.permissions === "readonly") return toError("Access denied: read-only API key.");
        const project = await getAccessibleProject(user, projectId, apiKey);
        if (!canWriteTranslation(project, user.id)) return toError(`Access denied: role '${project.team[user.id].role}' cannot create branches.`);
        if (!canWriteBranch(project, user, name)) return toError(`Access denied: translators can only create their own contribution branch '${resolveContribBranch(project, user)}'.`);
        const branch = await ProjectDao.createBranch(projectId, name, from || "main", user.id);
        return toResult({ name: branch.name, id: branch.id });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  server.registerTool(
    "commit_branch",
    {
      title: "Commit branch (write)",
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      description: "Snapshot a branch's working terms into a new commit, making them visible to get_translations.",
      inputSchema: {
        projectId: z.string().describe("Project ID"),
        branch: z.string().describe("Branch name"),
        message: z.string().describe("Commit message")
      }
    },
    async ({ projectId, branch, message }) => {
      try {
        if (apiKey && apiKey.permissions === "readonly") return toError("Access denied: read-only API key.");
        const project = await getAccessibleProject(user, projectId, apiKey);
        if (!canWriteTranslation(project, user.id)) return toError(`Access denied: role '${project.team[user.id].role}' cannot commit.`);
        if (!canWriteBranch(project, user, branch)) return toError(`Access denied: translators can only commit their own contribution branch '${resolveContribBranch(project, user)}'.`);
        assertBranchWritable(project, branch);
        const commit = await ProjectDao.createCommit(projectId, branch, message, user.id);
        return toResult({ id: commit.id, message: commit.message, timestamp: commit.timestamp, termCount: (commit.terms || []).length });
      } catch (e) {
        return toError(e.message);
      }
    }
  );

  return server;
};

// Transport stateless: una nuova istanza per ogni richiesta POST.
const handle = async (req, res) => {
  // Credenziali API key presenti ma non valide -> 401, non richiesta anonima.
  if (!req.user && (req.headers["x-api-key-prefix"] || req.headers["authorization"])) {
    return res.status(401).json({ jsonrpc: "2.0", id: null, error: { code: -32001, message: "Unauthorized: invalid API key." } });
  }
  if (req.method !== "POST") {
    return res.status(405).json({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32000, message: "Stateless MCP server: only POST is supported." }
    });
  }
  try {
    const server = createMcpServer(req.user, req.apiKey, req.ip);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    res.on("close", () => {
      transport.close();
      server.close();
    });
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err) {
    logger.error("MCP error:", err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: "2.0",
        id: req.body && req.body.id !== undefined ? req.body.id : null,
        error: { code: -32603, message: "Internal server error" }
      });
    }
  }
};

router.post("/mcp/chatgpt", require("../middleware/auth.js").rateLimit(120, 60000), require("./oauth").bearer, handle);
router.post("/mcp", authenticateOptional, require("../middleware/auth.js").rateLimit(60, 60e3), handle);
router.get("/mcp", authenticateOptional, handle);
router.delete("/mcp", authenticateOptional, handle);

module.exports = router;
