// Endpoint pubblici (senza login, rate-limited): marketplace dei progetti "public"
// e pagina di contribuzione dei progetti "public"/"unlisted" (link /contribute/<projectId>).
// I progetti "private" non sono raggiungibili da qui.
const express = require("express");
const ProjectDao = require("../database/dao/ProjectDao.js");
const { authenticate, rateLimit } = require("../middleware/auth.js");

const router = express.Router();

// Marketplace: lista dei soli progetti public, con filtro opzionale ?q= e ?lang=<code>.
router.get("/projects", rateLimit(30, 60e3), async (req, res, next) => {
  try {
    const q = (req.query.q || "").toString().trim().toLowerCase();
    const lang = (req.query.lang || "").toString().trim().toLowerCase();
    let projects = await ProjectDao.getPublicProjects();
    if (q) projects = projects.filter((p) => p.name.toLowerCase().includes(q));
    if (lang) projects = projects.filter((p) => (p.languages || []).some((l) => l.code === lang));
    res.json(projects);
  } catch (error) {
    next(error);
  }
});

// Dettaglio pubblico di un progetto public/unlisted (mai private): info + branch, niente team.
router.get("/projects/:projectId", rateLimit(30, 60e3), async (req, res, next) => {
  try {
    const project = await ProjectDao.getPublicProject(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found." });
    res.json(project);
  } catch (error) {
    next(error);
  }
});

// Anteprima pubblica delle traduzioni: stato COMMITTATO di un branch per una locale
// (default: branch corrente del progetto, locale di default).
router.get("/projects/:projectId/translations", rateLimit(30, 60e3), async (req, res, next) => {
  try {
    const project = await ProjectDao.getPublicProject(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found." });
    const branch = req.query.branch || project.currentBranchName || "main";
    const locale = req.query.locale || project.defaultLanguageCode;
    const translations = await ProjectDao.getTermsForLocale(project.id, locale, branch);
    if (translations === null) return res.status(404).json({ message: `Branch '${branch}' not found.` });
    res.json({ locale, branch, translations });
  } catch (error) {
    next(error);
  }
});

// Contribuisci (richiede login): aggiunge l'utente come translator con le lingue scelte
// e crea il branch personale contrib-<nome>-<id> copiato dal branch corrente del progetto.
router.post("/projects/:projectId/contribute", authenticate, rateLimit(10, 60e3), async (req, res, next) => {
  try {
    const result = await ProjectDao.contributeToProject(req.params.projectId, req.user, req.body.languages);
    res.status(result.alreadyMember ? 200 : 201).json(result);
  } catch (error) {
    const status = error.status || 400;
    res.status(status).json({ message: error.message });
  }
});

module.exports = router;
