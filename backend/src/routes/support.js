// Supporto in-app: gli utenti loggati aprono un ticket nel progetto YouTrack configurato.
// Il token (YOUTRACK_TOKEN) e' un permanent token di un utente bot: il reporter del ticket sara' il bot.
// Env: YOUTRACK_BASE_URL (default https://tnd.youtrack.cloud), YOUTRACK_TOKEN, YOUTRACK_PROJECT_KEY (default LOC).

const express = require("express");
const { authenticate, rateLimit } = require("../middleware/auth.js");
const logger = require("../helpers/logger.js").default;

const router = express.Router();

const isConfigured = () => Boolean(process.env.YOUTRACK_TOKEN);

const createYouTrackIssue = async ({ summary, description }) => {
  const baseUrl = (process.env.YOUTRACK_BASE_URL || "https://tnd.youtrack.cloud").replace(/\/+$/, "");
  const projectKey = process.env.YOUTRACK_PROJECT_KEY || "LOC";
  const res = await fetch(`${baseUrl}/api/issues?fields=idReadable,summary,url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.YOUTRACK_TOKEN}`
    },
    body: JSON.stringify({
      summary,
      description,
      // niente customFields: i default del progetto LOC sono Type=Question, Priority=Normal, State=New
      project: { $type: "Project", shortName: projectKey }
    })
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(`YouTrack returned ${res.status}`);
    err.youtrackStatus = res.status;
    err.youtrackBody = body;
    throw err;
  }
  // la REST non restituisce sempre "url": lo ricostruiamo dall'idReadable
  if (!body.url && body.idReadable) body.url = `${baseUrl}/issue/${body.idReadable}`;
  return body;
};

router.post("/ticket", authenticate, rateLimit(10, 60000), async (req, res, next) => {
  try {
    if (!isConfigured()) {
      return res.status(503).json({ code: "support_not_configured", message: "Support tickets are not configured on this server." });
    }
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
    const issue = await createYouTrackIssue({
      summary: `[LocalizationPro] ${subject.trim().slice(0, 200)}`,
      description: lines.join("\n")
    });
    res.json({ idReadable: issue.idReadable, url: issue.url || null, summary: issue.summary });
  } catch (error) {
    if (error.youtrackStatus) {
      logger.error(`Support ticket failed: YouTrack ${error.youtrackStatus}`, error.youtrackBody);
      return res.status(502).json({ message: "Could not create the support ticket (YouTrack error)." });
    }
    logger.error("Support ticket failed:", error);
    next(error);
  }
});

module.exports = router;
