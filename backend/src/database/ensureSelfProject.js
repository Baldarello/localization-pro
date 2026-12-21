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

// Stringhe reali dell'UI (chiave -> en/it/es/de/fr, le 5 lingue del progetto self).
const SELF_TERMS = [
  { id: "term-self-01", text: "app.projects", translations: { en: "Projects", it: "Progetti", es: "Proyectos", de: "Projekte", fr: "Projets" } },
  { id: "term-self-02", text: "app.newProject", translations: { en: "New Project", it: "Nuovo progetto", es: "Nuevo proyecto", de: "Neues Projekt", fr: "Nouveau projet" } },
  { id: "term-self-03", text: "nav.explore", translations: { en: "Explore", it: "Esplora", es: "Explorar", de: "Entdecken", fr: "Explorer" } },
  { id: "term-self-04", text: "nav.upgrade", translations: { en: "Upgrade", it: "Aggiorna piano", es: "Mejorar plan", de: "Upgrade", fr: "Améliorer l'offre" } },
  { id: "term-self-05", text: "auth.welcomeBack", translations: { en: "Welcome Back", it: "Bentornato", es: "Bienvenido de nuevo", de: "Willkommen zurück", fr: "Bon retour" } },
  { id: "term-self-06", text: "auth.email", translations: { en: "Email Address", it: "Indirizzo email", es: "Correo electrónico", de: "E-Mail-Adresse", fr: "Adresse e-mail" } },
  { id: "term-self-07", text: "auth.password", translations: { en: "Password", it: "Password", es: "Contraseña", de: "Passwort", fr: "Mot de passe" } },
  { id: "term-self-08", text: "auth.logIn", translations: { en: "Log In", it: "Accedi", es: "Iniciar sesión", de: "Anmelden", fr: "Connexion" } },
  { id: "term-self-09", text: "auth.signUp", translations: { en: "Sign up", it: "Registrati", es: "Regístrate", de: "Registrieren", fr: "S'inscrire" } },
  { id: "term-self-10", text: "auth.forgotPassword", translations: { en: "Forgot password?", it: "Password dimenticata?", es: "¿Olvidaste tu contraseña?", de: "Passwort vergessen?", fr: "Mot de passe oublié ?" } },
  { id: "term-self-11", text: "editor.searchTerms", translations: { en: "Search terms...", it: "Cerca termini...", es: "Buscar términos...", de: "Begriffe suchen...", fr: "Rechercher des termes..." } },
  { id: "term-self-12", text: "editor.showUntranslated", translations: { en: "Show untranslated (for you)", it: "Mostra non tradotti (per te)", es: "Mostrar sin traducir (para ti)", de: "Unübersetzte anzeigen (für dich)", fr: "Afficher non traduits (pour vous)" } },
  { id: "term-self-13", text: "editor.context", translations: { en: "Context", it: "Contesto", es: "Contexto", de: "Kontext", fr: "Contexte" } },
  { id: "term-self-14", text: "editor.comments", translations: { en: "Comments", it: "Commenti", es: "Comentarios", de: "Kommentare", fr: "Commentaires" } },
  { id: "term-self-15", text: "editor.postComment", translations: { en: "Post Comment", it: "Pubblica commento", es: "Publicar comentario", de: "Kommentar posten", fr: "Publier le commentaire" } },
  { id: "term-self-16", text: "tabs.translate", translations: { en: "Translate", it: "Traduci", es: "Traducir", de: "Übersetzen", fr: "Traduire" } },
  { id: "term-self-17", text: "tabs.history", translations: { en: "History", it: "Cronologia", es: "Historial", de: "Verlauf", fr: "Historique" } },
  { id: "term-self-18", text: "tabs.stats", translations: { en: "Stats", it: "Statistiche", es: "Estadísticas", de: "Statistiken", fr: "Statistiques" } },
  { id: "term-self-19", text: "common.cancel", translations: { en: "Cancel", it: "Annulla", es: "Cancelar", de: "Abbrechen", fr: "Annuler" } },
  { id: "term-self-20", text: "common.logout", translations: { en: "Logout", it: "Esci", es: "Cerrar sesión", de: "Abmelden", fr: "Déconnexion" } }
];

async function ensureSelfProject() {
  // Lookup scoped all'owner di servizio: il nome "LocalizationPro" da solo non e' univoco e un
  // progetto pubblico omonimo creato da altri (name-squatting) non deve essere adottato/backfillato.
  const serviceOwner = await models.User.findOne({ where: { email: SELF_OWNER_EMAIL } });
  const ownedMemberships = serviceOwner
    ? await models.TeamMembership.findAll({ where: { userId: serviceOwner.id, role: "admin" } })
    : [];
  const ownedProjectIds = ownedMemberships.map((m) => m.projectId);
  const existing = await models.Project.findOne({ where: { name: SELF_PROJECT_NAME, id: ownedProjectIds } });
  if (existing) {
    // Backfill: riempi le lingue mancanti sui termini esistenti (senza sovrascrivere) e
    // committa, cosi' le traduzioni restano visibili anche dallo stato committato del branch.
    const branch = await models.Branch.findOne({ where: { projectId: existing.id, name: "main" } });
    if (branch && Array.isArray(branch.workingTerms)) {
      let changed = false;
      const merged = branch.workingTerms.map((t) => {
        const seed = SELF_TERMS.find((s) => s.text === t.text);
        if (!seed) return t;
        const translations = { ...(t.translations || {}) };
        for (const [lang, value] of Object.entries(seed.translations)) {
          if (!translations[lang]) {
            translations[lang] = value;
            changed = true;
          }
        }
        return changed ? { ...t, translations } : t;
      });
      if (changed) {
        const owner = await models.User.findOne({ where: { email: SELF_OWNER_EMAIL } });
        branch.workingTerms = merged;
        await branch.save();
        await models.Commit.create({
          id: `commit-${Date.now()}`,
          message: "Add es/de/fr app UI terms",
          authorId: owner ? owner.id : null,
          timestamp: new Date(),
          terms: merged,
          branchId: branch.id
        });
      }
    }
    return existing;
  }
  let owner = await models.User.findOne({ where: { email: SELF_OWNER_EMAIL } });
  if (!owner) {
    owner = await models.User.create({
      id: `user-${Date.now()}`,
      name: "LocalizationPro",
      email: SELF_OWNER_EMAIL,
      password: await bcrypt.hash(crypto.randomBytes(24).toString("hex"), 10),
      avatarInitials: "TN",
      emailVerified: true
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
