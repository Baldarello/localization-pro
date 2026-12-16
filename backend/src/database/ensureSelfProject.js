// Progetto pubblico "LocalizationPro" dell'app stessa: creato idempotente all'avvio del backend
// (dopo db:migrate), cosi' appare nel marketplace /explore e la community puo' contribuire a
// tradurre l'interfaccia dell'app. Owner: account di servizio con password random (non loginabile).
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const models = require("./models/index.js");
const ProjectDao = require("./dao/ProjectDao.js");
const { AVAILABLE_LANGUAGES } = require("../constants.js");

const SELF_PROJECT_NAME = "LocalizationPro";
const SELF_OWNER_EMAIL = "bot+localizationpro@tnl.one";
const SELF_LANG_CODES = ["en", "it", "es", "de", "fr"];
const SELF_DESCRIPTION = "LocalizationPro (TnT) itself — the open-source localization manager. Help translate the app's own interface into your language!";

// Stringhe reali dell'UI (chiave -> en + it); le altre lingue restano da tradurre via community.
const SELF_TERMS = [
  { id: "term-self-01", text: "app.projects", translations: { en: "Projects", it: "Progetti" } },
  { id: "term-self-02", text: "app.newProject", translations: { en: "New Project", it: "Nuovo progetto" } },
  { id: "term-self-03", text: "nav.explore", translations: { en: "Explore", it: "Esplora" } },
  { id: "term-self-04", text: "nav.upgrade", translations: { en: "Upgrade", it: "Aggiorna piano" } },
  { id: "term-self-05", text: "auth.welcomeBack", translations: { en: "Welcome Back", it: "Bentornato" } },
  { id: "term-self-06", text: "auth.email", translations: { en: "Email Address", it: "Indirizzo email" } },
  { id: "term-self-07", text: "auth.password", translations: { en: "Password", it: "Password" } },
  { id: "term-self-08", text: "auth.logIn", translations: { en: "Log In", it: "Accedi" } },
  { id: "term-self-09", text: "auth.signUp", translations: { en: "Sign up", it: "Registrati" } },
  { id: "term-self-10", text: "auth.forgotPassword", translations: { en: "Forgot password?", it: "Password dimenticata?" } },
  { id: "term-self-11", text: "editor.searchTerms", translations: { en: "Search terms...", it: "Cerca termini..." } },
  { id: "term-self-12", text: "editor.showUntranslated", translations: { en: "Show untranslated (for you)", it: "Mostra non tradotti (per te)" } },
  { id: "term-self-13", text: "editor.context", translations: { en: "Context", it: "Contesto" } },
  { id: "term-self-14", text: "editor.comments", translations: { en: "Comments", it: "Commenti" } },
  { id: "term-self-15", text: "editor.postComment", translations: { en: "Post Comment", it: "Pubblica commento" } },
  { id: "term-self-16", text: "tabs.translate", translations: { en: "Translate", it: "Traduci" } },
  { id: "term-self-17", text: "tabs.history", translations: { en: "History", it: "Cronologia" } },
  { id: "term-self-18", text: "tabs.stats", translations: { en: "Stats", it: "Statistiche" } },
  { id: "term-self-19", text: "common.cancel", translations: { en: "Cancel", it: "Annulla" } },
  { id: "term-self-20", text: "common.logout", translations: { en: "Logout", it: "Esci" } }
];

async function ensureSelfProject() {
  const existing = await models.Project.findOne({ where: { name: SELF_PROJECT_NAME } });
  if (existing) return existing;
  let owner = await models.User.findOne({ where: { email: SELF_OWNER_EMAIL } });
  if (!owner) {
    owner = await models.User.create({
      id: `user-${Date.now()}`,
      name: "LocalizationPro",
      email: SELF_OWNER_EMAIL,
      password: await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10),
      avatarInitials: "TN"
    });
  }
  const project = await ProjectDao.createProject(SELF_PROJECT_NAME, owner.id);
  await ProjectDao.updateProjectLanguages(project.id, AVAILABLE_LANGUAGES.filter((l) => SELF_LANG_CODES.includes(l.code)));
  await ProjectDao.updateProjectShare(project.id, "public", SELF_DESCRIPTION);
  // Terms sul branch main + commit (diretto sui modelli: niente email/WS all'avvio).
  const branch = await models.Branch.findOne({ where: { projectId: project.id, name: "main" } });
  branch.workingTerms = SELF_TERMS;
  await branch.save();
  await models.Commit.create({
    id: `commit-${Date.now()}`,
    message: "Add app UI terms",
    authorId: owner.id,
    timestamp: new Date(),
    terms: SELF_TERMS,
    branchId: branch.id
  });
  return project;
}

module.exports = { ensureSelfProject };
