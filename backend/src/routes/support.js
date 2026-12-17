// Supporto in-app: gli utenti loggati aprono ticket nel progetto YouTrack configurato
// e li rivedono (stato + commenti) dentro l'app, senza account YouTrack.
// Il token (YOUTRACK_TOKEN) e' un permanent token di un utente bot: il reporter del ticket sara' il bot.
// Env: YOUTRACK_BASE_URL (default https://tnd.youtrack.cloud), YOUTRACK_TOKEN, YOUTRACK_PROJECT_KEY (default LOC).

const express = require("express");
const { authenticate, rateLimit } = require("../middleware/auth.js");
const logger = require("../helpers/logger.js").default;
const SupportDao = require("../database/dao/SupportDao.js");

const router = express.Router();

const isConfigured = () => Boolean(process.env.YOUTRACK_TOKEN);
const ytBase = () => (process.env.YOUTRACK_BASE_URL || "https://tnd.youtrack.cloud").replace(/\/+$/, "");
const ytProjectKey = () => process.env.YOUTRACK_PROJECT_KEY || "LOC";

// Chiamata generica alla REST di YouTrack con il token bot; solleva err.youtrackStatus se non ok.
const ytFetch = async (path, options = {}) => {
  const res = await fetch(`${ytBase()}${path}`, {
    signal: AbortSignal.timeout(15000),
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.YOUTRACK_TOKEN}`,
      ...(options.headers || {})
    }
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`YouTrack returned ${res.status}`);
    err.youtrackStatus = res.status;
    err.youtrackBody = body;
    throw err;
  }
  return body;
};

const notConfigured = (res) => res.status(503).json({ code: "support_not_configured", message: "Support tickets are not configured on this server." });
const ytError = (res, error, next) => {
  if (error.youtrackStatus) {
    logger.error(`Support: YouTrack ${error.youtrackStatus}`, error.youtrackBody);
    return res.status(502).json({ message: "Could not reach the support system (YouTrack error)." });
  }
  if (error.name === "TimeoutError" || error.name === "AbortError") {
    return res.status(504).json({ message: "The support system did not respond in time." });
  }
  logger.error("Support error:", error);
  next(error);
};

// Estrae lo State dai customFields YouTrack: [{name:"State", value:{name:"New"}}] -> "New"
const extractState = (issue) => {
  const f = (issue.customFields || []).find((c) => c.name === "State");
  return f && f.value ? f.value.name : null;
};

const issueView = (issue) => ({
  issueId: issue.idReadable,
  summary: issue.summary,
  state: extractState(issue),
  resolved: Boolean(issue.resolved),
  updated: issue.updated || null,
  url: issue.url || `${ytBase()}/issue/${issue.idReadable}`
});

const commentView = (c) => ({
  id: c.id,
  text: c.rawText || c.text || "",
  created: c.created || null,
  author: (c.author && (c.author.fullName || c.author.login)) || null
});

// Crea un ticket YouTrack e lo collega all'utente loggato.
router.post("/ticket", authenticate, rateLimit(10, 60000), async (req, res, next) => {
  try {
    if (!isConfigured()) return notConfigured(res);
    const { subject, message, context } = req.body || {};
    if (typeof subject !== "string" || subject.trim().length < 3 || subject.length > 200) {
      return res.status(400).json({ message: "subject is required (3-200 chars)" });
    }
    if (typeof message !== "string" || message.trim().length < 10 || message.length > 5000) {
      return res.status(400).json({ message: "message is required (10-5000 chars)" });
    }
    const user = req.user;
    const lines = [
      "**Support request from LocalizationPro (in-app)**",
      "",
      `- User: ${user.name || user.email} <${user.email}> (id: ${user.id})`,
      `- Sent at: ${new Date().toISOString()}`,
      `- User-Agent: ${req.headers["user-agent"] || "n/a"}`
    ];
    if (typeof context === "string" && context.trim()) lines.push(`- Context: ${context.trim().slice(0, 500)}`);
    lines.push("", "---", "", message.trim());
    // niente customFields: i default del progetto LOC sono Type=Question, Priority=Normal, State=New
    const issue = await ytFetch(`/api/issues?fields=idReadable,summary,url`, {
      method: "POST",
      body: JSON.stringify({
        summary: `[LocalizationPro] ${subject.trim().slice(0, 200)}`,
        description: lines.join("\n"),
        project: { $type: "Project", shortName: ytProjectKey() }
      })
    });
    if (!issue.url && issue.idReadable) issue.url = `${ytBase()}/issue/${issue.idReadable}`;
    await SupportDao.createTicket(user.id, issue.idReadable, issue.summary || subject.trim().slice(0, 200));
    res.json({ idReadable: issue.idReadable, url: issue.url || null, summary: issue.summary });
  } catch (error) {
    ytError(res, error, next);
  }
});

// Lista i ticket dell'utente loggato, arricchiti con lo stato attuale da YouTrack.
// Una sola search YouTrack per chunk di 100 id (query "id: LOC-2, LOC-3, ...").
router.get("/tickets", authenticate, rateLimit(30, 60000), async (req, res, next) => {
  try {
    if (!isConfigured()) return notConfigured(res);
    const rows = await SupportDao.listByUser(req.user.id);
    if (!rows.length) return res.json([]);
    const byId = new Map();
    const CHUNK = 100;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const ids = rows.slice(i, i + CHUNK).map((r) => r.issueId).join(", ");
      const query = `project: ${ytProjectKey()} id: ${ids}`;
      const issues = await ytFetch(`/api/issues?query=${encodeURIComponent(query)}&fields=idReadable,summary,resolved,updated,customFields(name,value(name))`);
      for (const issue of issues || []) byId.set(issue.idReadable, issue);
    }
    res.json(
      rows.map((r) => {
        const issue = byId.get(r.issueId);
        // ticket cancellato su YouTrack: lo mostro comunque con lo stato salvato
        if (!issue) return { issueId: r.issueId, summary: r.summary, state: null, resolved: false, updated: null, url: `${ytBase()}/issue/${r.issueId}`, created: r.createdAt };
        return { ...issueView(issue), created: r.createdAt };
      })
    );
  } catch (error) {
    ytError(res, error, next);
  }
});

// Commenti di un ticket proprio.
router.get("/tickets/:issueId/comments", authenticate, rateLimit(30, 60000), async (req, res, next) => {
  try {
    if (!isConfigured()) return notConfigured(res);
    const owned = await SupportDao.findOwned(req.user.id, req.params.issueId);
    if (!owned) return res.status(404).json({ message: "Ticket not found" });
    const comments = await ytFetch(`/api/issues/${encodeURIComponent(req.params.issueId)}/comments?fields=id,rawText,text,created,author(login,fullName)`);
    res.json((comments || []).map(commentView));
  } catch (error) {
    ytError(res, error, next);
  }
});

// Aggiunge un commento a un ticket proprio (visibile anche su YouTrack, reporter bot).
router.post("/tickets/:issueId/comments", authenticate, rateLimit(20, 60000), async (req, res, next) => {
  try {
    if (!isConfigured()) return notConfigured(res);
    const owned = await SupportDao.findOwned(req.user.id, req.params.issueId);
    if (!owned) return res.status(404).json({ message: "Ticket not found" });
    const { text } = req.body || {};
    if (typeof text !== "string" || !text.trim() || text.length > 5000) {
      return res.status(400).json({ message: "text is required (1-5000 chars)" });
    }
    const comment = await ytFetch(`/api/issues/${encodeURIComponent(req.params.issueId)}/comments?fields=id,rawText,text,created,author(login,fullName)`, {
      method: "POST",
      body: JSON.stringify({ text: `*${req.user.name || req.user.email}:* ${text.trim()}` })
    });
    res.json(commentView(comment));
  } catch (error) {
    ytError(res, error, next);
  }
});

module.exports = router;
