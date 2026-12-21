var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var ProjectDao_exports = {};
__export(ProjectDao_exports, {
  addMember: () => addMember,
  addTerm: () => addTerm,
  bulkUpdateTerms: () => bulkUpdateTerms,
  contributeToProject: () => contributeToProject,
  createApiKey: () => createApiKey,
  createBranch: () => createBranch,
  createBranchFromCommit: () => createBranchFromCommit,
  createComment: () => createComment,
  createCommit: () => createCommit,
  createProject: () => createProject,
  deleteApiKey: () => deleteApiKey,
  deleteBranch: () => deleteBranch,
  deleteLatestCommit: () => deleteLatestCommit,
  deleteProject: () => deleteProject,
  deleteTerm: () => deleteTerm,
  findLastModifiedTranslation: () => findLastModifiedTranslation,
  getAllProjects: () => getAllProjects,
  getApiKeysForProject: () => getApiKeysForProject,
  getCommentsForTerm: () => getCommentsForTerm,
  getLocalesForProject: () => getLocalesForProject,
  getProjectById: () => getProjectById,
  getPublicProjects: () => getPublicProjects,
  getPublicProject: () => getPublicProject,
  getTermsForLocale: () => getTermsForLocale,
  mergeBranches: () => mergeBranches,
  removeMember: () => removeMember,
  revokeInvitation: () => revokeInvitation,
  setDefaultLanguage: () => setDefaultLanguage,
  switchBranch: () => switchBranch,
  updateBranchProtection: () => updateBranchProtection,
  updateMemberLanguages: () => updateMemberLanguages,
  updateMemberRole: () => updateMemberRole,
  updateProjectLanguages: () => updateProjectLanguages,
  updateProjectShare: () => updateProjectShare,
  updateTermContext: () => updateTermContext,
  updateTermText: () => updateTermText,
  updateTranslation: () => updateTranslation,
  upsertTranslation: () => upsertTranslation,
  validateAndGetApiKey: () => validateAndGetApiKey,
  validateAndGetUserFromApiKey: () => validateAndGetUserFromApiKey
});
module.exports = __toCommonJS(ProjectDao_exports);
var import_models = require("../models/index.js");
var import_constants = require("../../constants.js");
var import_Sequelize = __toESM(require("../Sequelize.js"));
var import_mailer = require("../../helpers/mailer.js");
var import_WebSocketServer = require("../../config/WebSocketServer.js");
var import_crypto = __toESM(require("crypto"));
var import_bcrypt = __toESM(require("bcrypt"));
class UsageLimitError extends Error {
  constructor(message) {
    super(message);
    this.name = "UsageLimitError";
    this.status = 403;
  }
}
class ValidationError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "ValidationError";
    this.status = status;
  }
}
const parseTerms = (terms) => {
  if (typeof terms === "string") {
    try {
      const parsed = JSON.parse(terms);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }
  return Array.isArray(terms) ? terms : [];
};
// Record utente sicuro da ritornare ai client: mai hash password, secret 2FA, token o referralCode altrui.
const sanitizeUserRecord = (user) => {
  const p = user.get({ plain: true });
  for (const k of ["password", "twoFactorSecret", "recoveryCodes", "emailVerificationToken", "emailVerificationExpires", "resetPasswordToken", "resetPasswordExpires", "googleId", "referralCode"]) delete p[k];
  return p;
};
const formatProject = (project) => {
  if (!project) return null;
  const plainProject = project.get({ plain: true });
  if (typeof plainProject.languages === "string") {
    try {
      plainProject.languages = JSON.parse(plainProject.languages);
    } catch (e) {
      plainProject.languages = [];
    }
  }
  if (!Array.isArray(plainProject.languages)) {
    plainProject.languages = [];
  }
  plainProject.team = {};
  if (plainProject.users) {
    plainProject.users.forEach((user) => {
      if (user.TeamMembership) {
        let languages = user.TeamMembership.languages;
        if (typeof languages === "string") {
          try {
            languages = JSON.parse(languages);
          } catch (e) {
            languages = [];
          }
        }
        plainProject.team[user.id] = {
          role: user.TeamMembership.role,
          // Final fallback to ensure it's an array, handles null/undefined from DB
          languages: Array.isArray(languages) ? languages : [],
          contribBranch: user.TeamMembership.contribBranch || null
        };
      }
    });
  }
  delete plainProject.users;
  plainProject.pendingInvitations = plainProject.invitations || [];
  delete plainProject.invitations;
  plainProject.branches?.forEach((branch) => {
    branch.workingTerms = parseTerms(branch.workingTerms);
    branch.commits?.forEach((commit) => {
      commit.terms = parseTerms(commit.terms);
    });
    branch.commits?.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  });
  return plainProject;
};
const findProjectById = async (projectId) => {
  return await import_models.Project.findByPk(projectId, {
    include: [
      {
        model: import_models.Branch,
        as: "branches",
        include: [{ model: import_models.Commit, as: "commits", include: [{ model: import_models.User, as: "author", attributes: ["id", "name", "avatarInitials"] }] }]
      },
      {
        model: import_models.User,
        as: "users",
        attributes: ["id", "name", "email", "avatarInitials"],
        through: { attributes: ["role", "languages"] }
      },
      {
        model: import_models.ApiKey,
        as: "apiKeys",
        attributes: { exclude: ["secretHash"] }
      },
      {
        model: import_models.Invitation,
        as: "invitations"
      }
    ]
  });
};
const getProjectById = async (projectId) => {
  const project = await findProjectById(projectId);
  return formatProject(project);
};
const getAllProjects = async (userId) => {
  const user = await import_models.User.findByPk(userId, {
    include: [{
      model: import_models.Project,
      as: "projects",
      include: [
        { model: import_models.Branch, as: "branches", include: [{ model: import_models.Commit, as: "commits" }] },
        {
          model: import_models.User,
          as: "users",
          attributes: ["id", "name", "email", "avatarInitials"],
          through: { attributes: ["role", "languages"] }
        },
        {
          model: import_models.ApiKey,
          as: "apiKeys",
          attributes: { exclude: ["secretHash"] }
        },
        {
          model: import_models.Invitation,
          as: "invitations"
        }
      ]
    }]
  });
  if (!user) return [];
  const sortedProjects = user.projects.sort((a, b) => a.name.localeCompare(b.name));
  return sortedProjects.map((p) => formatProject(p));
};
const createProject = async (name, userId) => {
  if (process.env.ENFORCE_USAGE_LIMITS === "true") {
    const adminProjectCount = await import_models.TeamMembership.count({ where: { userId, role: "admin" } });
    if (adminProjectCount >= 3) {
      throw new UsageLimitError("You have reached the maximum of 3 projects.");
    }
  }
  const englishLang = import_constants.AVAILABLE_LANGUAGES.find((l) => l.code === "en") || { code: "en", name: "English" };
  const newProject = await import_models.Project.create({
    id: `proj-${import_crypto.default.randomBytes(8).toString("hex")}`,
    name,
    languages: [englishLang],
    defaultLanguageCode: "en",
    currentBranchName: "main",
    createdById: userId
  });
  await import_models.TeamMembership.create({
    projectId: newProject.id,
    userId,
    role: "admin",
    languages: ["en"],
    createdById: userId
  });
  const mainBranch = await import_models.Branch.create({ name: "main", projectId: newProject.id, workingTerms: [], createdById: userId });
  await import_models.Commit.create({
    id: `commit-${Date.now()}`,
    message: "Initial commit",
    authorId: userId,
    timestamp: /* @__PURE__ */ new Date(),
    terms: [],
    branchId: mainBranch.id
  });
  const fullProject = await findProjectById(newProject.id);
  return formatProject(fullProject);
};
const deleteProject = async (projectId) => {
  const deletedCount = await import_models.Project.destroy({ where: { id: projectId } });
  return deletedCount > 0;
};

// --- Progetti pubblici / contribuzione community ---
// Payload pubblico: niente email del team, niente commit con author.
const toPublicProject = (p, memberCount) => ({
  id: p.id,
  name: p.name,
  languages: p.languages,
  defaultLanguageCode: p.defaultLanguageCode,
  currentBranchName: p.currentBranchName,
  visibility: p.visibility || "private",
  description: p.description || "",
  termCount: (p.branches || []).find((b) => b.name === (p.currentBranchName || "main"))?.workingTerms?.length || 0,
  memberCount,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt
});
const getPublicProjects = async () => {
  const rows = await import_models.Project.findAll({
    where: { visibility: "public" },
    include: [{ model: import_models.Branch, as: "branches" }],
    order: [["updatedAt", "DESC"]]
  });
  return await Promise.all(rows.map(async (r) => {
    const memberCount = await import_models.TeamMembership.count({ where: { projectId: r.id } });
    return toPublicProject(formatProject(r), memberCount);
  }));
};
// Ritorna il progetto solo se non e' private (unlisted = accessibile via link diretto).
const getPublicProject = async (projectId) => {
  const p = await getProjectById(projectId);
  if (!p || (p.visibility || "private") === "private") return null;
  const memberCount = await import_models.TeamMembership.count({ where: { projectId } });
  return {
    ...toPublicProject(p, memberCount),
    branches: (p.branches || []).map((b) => ({
      name: b.name,
      isProtected: !!b.isProtected,
      commitCount: (b.commits || []).length,
      lastCommitAt: b.commits && b.commits[0] ? b.commits[0].timestamp : null
    }))
  };
};
// Un utente loggato si unisce a un progetto public/unlisted come translator sul proprio branch
// contrib-<nome>-<id> (copia del branch corrente del progetto): mai in scrittura su main/prod.
const contributeToProject = async (projectId, user, languages) => {
  const userId = user.id;
  const p = await getProjectById(projectId);
  if (!p || (p.visibility || "private") === "private") {
    throw new ValidationError("Project not found.", 404);
  }
  const branchName = import_constants.contribBranchName(user);
  const projectLanguages = (p.languages || []).map((l) => l.code);
  const chosen = (Array.isArray(languages) && languages.length ? languages : projectLanguages).filter((c) => projectLanguages.includes(c));
  const existing = await import_models.TeamMembership.findOne({ where: { projectId, userId } });
  if (existing) {
    if (existing.role !== "translator") {
      throw new ValidationError(`You are already a member of this project as '${existing.role}'.`, 400);
    }
    const update = {};
    if (chosen.length) update.languages = chosen;
    if (!existing.contribBranch) update.contribBranch = branchName;
    if (Object.keys(update).length) await import_models.TeamMembership.update(update, { where: { projectId, userId } });
  } else {
    await import_models.TeamMembership.create({
      projectId,
      userId,
      role: "translator",
      languages: chosen.length ? chosen : projectLanguages,
      contribBranch: branchName,
      createdById: userId
    });
  }
  let branch = await import_models.Branch.findOne({ where: { projectId, name: branchName } });
  if (!branch) branch = await createBranch(projectId, branchName, p.currentBranchName || "main", userId);
  // Associa il branch all'utente (colonna Branches.contributorId): il guard non dipende dal nome.
  if (!branch.contributorId) {
    await import_models.Branch.update({ contributorId: userId }, { where: { projectId, name: branchName } });
  }
  return { projectId, branch: branchName, role: "translator", languages: chosen.length ? chosen : projectLanguages, alreadyMember: !!existing };
};
const updateProjectShare = async (projectId, visibility, description) => {
  const update = {};
  if (visibility !== undefined) {
    if (!["private", "unlisted", "public"].includes(visibility)) {
      throw new ValidationError("visibility must be one of: private, unlisted, public");
    }
    update.visibility = visibility;
  }
  if (description !== undefined) {
    update.description = String(description || "").slice(0, 2000);
  }
  if (!Object.keys(update).length) throw new ValidationError("Nothing to update (visibility or description).");
  const [count] = await import_models.Project.update(update, { where: { id: projectId } });
  if (!count) throw new ValidationError("Project not found", 404);
  return getProjectById(projectId);
};
const updateProjectLanguages = async (projectId, newLanguages) => {
  const project = await findProjectById(projectId);
  if (!project) throw new Error("Project not found");
  const newLangCodes = newLanguages.map((l) => l.code);
  const newDefaultLang = newLangCodes.includes(project.defaultLanguageCode) ? project.defaultLanguageCode : newLangCodes[0] || "";
  const t = await import_Sequelize.default.transaction();
  try {
    for (const user of project.users) {
      if (user.TeamMembership) {
        let currentLangs = user.TeamMembership.languages || [];
        if (typeof currentLangs === "string") {
          try {
            currentLangs = JSON.parse(currentLangs);
          } catch (e) {
            currentLangs = [];
          }
        }
        const updatedLangs = currentLangs.filter((code) => newLangCodes.includes(code));
        await import_models.TeamMembership.update(
          { languages: updatedLangs },
          {
            where: {
              projectId,
              userId: user.id
            },
            transaction: t
          }
        );
      }
    }
    project.languages = newLanguages;
    project.defaultLanguageCode = newDefaultLang;
    await project.save({ transaction: t });
    await t.commit();
  } catch (error) {
    await t.rollback();
    throw error;
  }
  const updatedProject = await findProjectById(projectId);
  return formatProject(updatedProject);
};
const setDefaultLanguage = async (projectId, langCode) => {
  await import_models.Project.update({ defaultLanguageCode: langCode }, { where: { id: projectId } });
};
const switchBranch = async (projectId, branchName) => {
  await import_models.Project.update({ currentBranchName: branchName }, { where: { id: projectId } });
};
const getCurrentBranch = async (projectId) => {
  const project = await import_models.Project.findByPk(projectId);
  if (!project) throw new Error("Project not found");
  const branch = await import_models.Branch.findOne({ where: { projectId, name: project.currentBranchName } });
  if (!branch) throw new Error("Current branch not found");
  branch.workingTerms = parseTerms(branch.workingTerms);
  return branch;
};
const getBranch = async (projectId, branchName) => {
  const branch = await import_models.Branch.findOne({ where: { projectId, name: branchName } });
  if (!branch) throw new Error(`Branch '${branchName}' not found`);
  branch.workingTerms = parseTerms(branch.workingTerms);
  return branch;
};
const addTerm = async (projectId, termText, authorId, branchName) => {
  const branch = branchName ? await getBranch(projectId, branchName) : await getCurrentBranch(projectId);
  const trimmedText = termText?.trim();
  if (!trimmedText) {
    throw new ValidationError("Term key cannot be empty.");
  }
  const isDuplicate = branch.workingTerms.some(
    (term) => term.text.toLowerCase() === trimmedText.toLowerCase()
  );
  if (isDuplicate) {
    throw new ValidationError(`Term key "${trimmedText}" already exists in this branch.`, 409);
  }
  if (process.env.ENFORCE_USAGE_LIMITS === "true") {
    if (branch.workingTerms.length >= 5e3) {
      throw new UsageLimitError("This project has reached the maximum of 5000 terms.");
    }
  }
  const newTerm = {
    id: `term-${Date.now()}`,
    text: trimmedText,
    translations: {}
  };
  branch.workingTerms = [...branch.workingTerms, newTerm];
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branch.name, authorId);
  return newTerm;
};
const updateTermText = async (projectId, termId, newText, authorId) => {
  const branch = await getCurrentBranch(projectId);
  const newTerms = branch.workingTerms.map((t) => {
    if (t.id === termId) {
      return { ...t, text: newText };
    }
    return t;
  });
  branch.workingTerms = newTerms;
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branch.name, authorId);
};
const updateTermContext = async (projectId, termId, newContext, authorId) => {
  const branch = await getCurrentBranch(projectId);
  const newTerms = branch.workingTerms.map((t) => {
    if (t.id === termId) {
      return { ...t, context: newContext };
    }
    return t;
  });
  branch.workingTerms = newTerms;
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branch.name, authorId);
};
const deleteTerm = async (projectId, termId, authorId) => {
  const branch = await getCurrentBranch(projectId);
  branch.workingTerms = branch.workingTerms.filter((t) => t.id !== termId);
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branch.name, authorId);
};
const updateTranslation = async (projectId, termId, langCode, value, authorId) => {
  const branch = await getCurrentBranch(projectId);
  const newTerms = branch.workingTerms.map((t) => {
    if (t.id === termId) {
      const newTranslations = { ...t.translations || {}, [langCode]: value };
      return { ...t, translations: newTranslations };
    }
    return t;
  });
  branch.workingTerms = newTerms;
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branch.name, authorId);
};
const upsertTranslation = async (projectId, termKey, langCode, translation, authorId, branchName) => {
  const branch = branchName ? await getBranch(projectId, branchName) : await getCurrentBranch(projectId);
  const normalizedKey = termKey.trim();
  if (!normalizedKey) {
    throw new ValidationError("Term key cannot be empty.");
  }
  const termIndex = branch.workingTerms.findIndex((t) => t.text === normalizedKey);
  let resultAction = "updated";
  let term;
  if (termIndex > -1) {
    term = { ...branch.workingTerms[termIndex] };
    term.translations = { ...term.translations, [langCode]: translation };
    const newTerms = [...branch.workingTerms];
    newTerms[termIndex] = term;
    branch.workingTerms = newTerms;
  } else {
    if (process.env.ENFORCE_USAGE_LIMITS === "true") {
      if (branch.workingTerms.length >= 5e3) {
        throw new UsageLimitError("This project has reached the maximum of 5000 terms.");
      }
    }
    resultAction = "created";
    term = {
      id: `term-${Date.now()}`,
      text: normalizedKey,
      translations: { [langCode]: translation }
    };
    branch.workingTerms = [...branch.workingTerms, term];
  }
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branch.name, authorId);
  return { term, action: resultAction };
};
const bulkUpdateTerms = async (projectId, newTerms, authorId, branchName) => {
  const branch = branchName ? await getBranch(projectId, branchName) : await getCurrentBranch(projectId);
  if (process.env.ENFORCE_USAGE_LIMITS === "true") {
    if (newTerms.length > 5e3) {
      throw new UsageLimitError(`This import would result in ${newTerms.length} terms, exceeding the 5000 term limit.`);
    }
  }
  branch.workingTerms = newTerms;
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branch.name, authorId);
};
const addMember = async (projectId, email, role, languages, inviterId) => {
  const project = await import_models.Project.findByPk(projectId, {
    include: [
      { model: import_models.User, as: "users" },
      { model: import_models.Invitation, as: "invitations" }
    ]
  });
  if (!project) return { success: false, message: "Project not found.", code: "project_not_found" };
  if (process.env.ENFORCE_USAGE_LIMITS === "true") {
    const currentMemberCount = project.users?.length || 0;
    const pendingInvitationCount = project.invitations?.length || 0;
    if (currentMemberCount + pendingInvitationCount >= 5) {
      throw new UsageLimitError("This project has reached the maximum of 5 team members.");
    }
  }
  const inviter = await import_models.User.findByPk(inviterId);
  if (!inviter) return { success: false, message: "Inviting user could not be identified." };
  const userToAdd = await import_models.User.findOne({ where: { email } });
  if (userToAdd) {
    const existing = await import_models.TeamMembership.findOne({ where: { projectId, userId: userToAdd.id } });
    if (existing) return { user: sanitizeUserRecord(userToAdd), success: false, message: "This user is already a member of the project.", code: "user_exists" };
    await import_models.TeamMembership.create({ projectId, userId: userToAdd.id, role, languages, createdById: inviterId });
    return { user: sanitizeUserRecord(userToAdd), success: true, message: `${userToAdd.name} was added to the project.` };
  } else {
    const existingInvitation = await import_models.Invitation.findOne({ where: { email, projectId } });
    if (existingInvitation) {
      return { success: false, message: `An invitation has already been sent to ${email} for this project.`, code: "invitation_exists" };
    }
    await import_models.Invitation.create({
      email,
      projectId,
      role,
      languages,
      invitedById: inviterId
    });
    const registrationUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const subject = `You've been invited to collaborate on ${import_mailer.escapeHtml(project.name)}`;
    const html = `
            <p>Hi there,</p>
            <p><b>${import_mailer.escapeHtml(inviter.name)}</b> has invited you to join the project "<b>${import_mailer.escapeHtml(project.name)}</b>" on TnT as a <b>${import_mailer.escapeHtml(role)}</b>.</p>
            <p>To accept the invitation, please sign up for an account using this email address (${import_mailer.escapeHtml(email)}).</p>
            <a href="${registrationUrl}?view=register" style="display: inline-block; padding: 10px 20px; background-color: #1976d2; color: white; text-decoration: none; border-radius: 5px;">Click here to Register</a>
            <br/><br/>
            <p>Thanks,<br/>The TnT Team</p>`;
    (0, import_mailer.sendEmail)(email, subject, html);
    return { user: null, success: true, message: `Invitation sent to ${email}. They will be added to the project upon registration.` };
  }
};
const revokeInvitation = async (projectId, invitationId) => {
  const result = await import_models.Invitation.destroy({
    where: {
      id: invitationId,
      projectId
    }
  });
  return result > 0;
};
const removeMember = async (projectId, userId) => {
  await import_models.TeamMembership.destroy({ where: { projectId, userId } });
  // Le API key del membro rimosso non devono restare valide
  await import_models.ApiKey.destroy({ where: { projectId, createdById: userId } });
};
const updateMemberRole = async (projectId, userId, role) => {
  await import_models.TeamMembership.update({ role }, { where: { projectId, userId } });
};
const updateMemberLanguages = async (projectId, userId, languages) => {
  await import_models.TeamMembership.update({ languages }, { where: { projectId, userId } });
};
const createCommit = async (projectId, branchName, message, authorId) => {
  const branch = await import_models.Branch.findOne({ where: { projectId, name: branchName } });
  if (!branch) throw new Error("Branch not found");
  const workingTerms = parseTerms(branch.workingTerms);
  const newCommit = await import_models.Commit.create({
    id: `commit-${Date.now()}`,
    message,
    authorId,
    timestamp: /* @__PURE__ */ new Date(),
    terms: workingTerms,
    branchId: branch.id
  });
  const fullCommit = await import_models.Commit.findByPk(newCommit.id, {
    include: [{ model: import_models.User, as: "author", attributes: ["id", "name", "avatarInitials"] }]
  });
  const project = await import_models.Project.findByPk(projectId, {
    include: [{
      model: import_models.User,
      as: "users",
      attributes: ["id", "email", "name", "settings"]
    }]
  });
  if (project && project.users) {
    const author = fullCommit.author;
    const subject = `New commit in ${import_mailer.escapeHtml(project.name)} on branch "${import_mailer.escapeHtml(branchName)}"`;
    const html = `
            <p>Hi there,</p>
            <p>A new commit has been made in <strong>${import_mailer.escapeHtml(project.name)}</strong> on branch "<strong>${import_mailer.escapeHtml(branchName)}</strong>" by <strong>${import_mailer.escapeHtml(author.name)}</strong>.</p>
            <p><strong>Message:</strong> ${import_mailer.escapeHtml(message)}</p>
            <p>You can view the changes in the project's history tab.</p>
            <hr>
            <p><small>You are receiving this because you have commit notifications enabled.</small></p>`;
    project.users.forEach((user) => {
      if (user.id !== authorId && user.settings?.commitNotifications) {
        (0, import_mailer.sendEmail)(user.email, subject, html);
      }
    });
  }
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branchName, authorId);
  return fullCommit.get({ plain: true });
};
const deleteLatestCommit = async (projectId, branchName, authorId) => {
  const branch = await import_models.Branch.findOne({ where: { projectId, name: branchName }, include: [{ model: import_models.Commit, as: "commits" }] });
  if (!branch) throw new Error("Branch not found");
  branch.commits.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  if (branch.commits.length <= 1) {
    throw new Error("Cannot delete the initial commit.");
  }
  const latestCommit = branch.commits[0];
  const parentCommit = branch.commits[1];
  await import_models.Commit.destroy({ where: { id: latestCommit.id } });
  branch.workingTerms = parentCommit.terms;
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branchName, authorId);
};
const createBranch = async (projectId, newBranchName, sourceBranchName, createdById) => {
  const sourceBranch = await import_models.Branch.findOne({ where: { projectId, name: sourceBranchName }, include: [{ model: import_models.Commit, as: "commits" }] });
  if (!sourceBranch) throw new Error("Source branch not found");
  const workingTermsToCopy = parseTerms(sourceBranch.workingTerms);
  const newBranch = await import_models.Branch.create({ name: newBranchName, projectId, workingTerms: workingTermsToCopy, createdById });
  sourceBranch.commits.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  for (const commit of sourceBranch.commits) {
    await import_models.Commit.create({
      ...commit.get({ plain: true }),
      id: `commit-${Date.now()}-${Math.random()}`,
      // new ID
      branchId: newBranch.id
    });
  }
  return newBranch.get({ plain: true });
};
const updateBranchProtection = async (projectId, branchName, isProtected, authorId) => {
  const branch = await import_models.Branch.findOne({ where: { projectId, name: branchName } });
  if (!branch) {
    throw new ValidationError("Branch not found", 404);
  }
  branch.isProtected = isProtected;
  await branch.save();
  (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, branchName, authorId);
};
const createBranchFromCommit = async (projectId, commitId, newBranchName, createdById) => {
  // Commit cercati solo dentro i branch del progetto: niente IDOR cross-project.
  const commit = await import_models.Commit.findOne({
    where: { id: commitId },
    include: [{ model: import_models.Branch, as: "branch", where: { projectId } }]
  });
  if (!commit) throw new ValidationError("Commit not found in this project", 404);
  const newBranch = await import_models.Branch.create({ name: newBranchName, projectId, workingTerms: commit.terms, createdById });
  await import_models.Commit.create({
    id: `commit-${Date.now()}`,
    message: `Initial commit for branch "${newBranchName}" from commit ${commitId.slice(0, 7)}`,
    authorId: commit.authorId,
    timestamp: /* @__PURE__ */ new Date(),
    terms: commit.terms,
    branchId: newBranch.id
  });
  return newBranch.get({ plain: true });
};
const deleteBranch = async (projectId, branchName) => {
  if (branchName === "main") throw new Error("Cannot delete the main branch");
  const branch = await import_models.Branch.findOne({ where: { projectId, name: branchName } });
  if (branch && branch.isProtected) throw new Error("Cannot delete a protected branch");
  await import_models.Branch.destroy({ where: { projectId, name: branchName } });
};
const mergeBranches = async (projectId, sourceBranchName, targetBranchName, authorId) => {
  const t = await import_Sequelize.default.transaction();
  try {
    const sourceBranch = await import_models.Branch.findOne({ where: { projectId, name: sourceBranchName }, transaction: t });
    const targetBranch = await import_models.Branch.findOne({ where: { projectId, name: targetBranchName }, transaction: t });
    if (!sourceBranch || !targetBranch) {
      throw new Error("One or both branches not found");
    }
    const sourceTermsList = parseTerms(sourceBranch.workingTerms);
    const targetTermsList = parseTerms(targetBranch.workingTerms);
    const mergedTermsMap = new Map(targetTermsList.map((term) => [term.id, term]));
    for (const sourceTerm of sourceTermsList) {
      mergedTermsMap.set(sourceTerm.id, sourceTerm);
    }
    const mergedTerms = Array.from(mergedTermsMap.values());
    targetBranch.workingTerms = mergedTerms;
    await targetBranch.save({ transaction: t });
    const commitMessage = `Merge branch '${sourceBranchName}' into ${targetBranchName}`;
    await import_models.Commit.create({
      id: `commit-${Date.now()}`,
      message: commitMessage,
      authorId,
      timestamp: /* @__PURE__ */ new Date(),
      terms: mergedTerms,
      // The state after the merge
      branchId: targetBranch.id
    }, { transaction: t });
    await t.commit();
    (0, import_WebSocketServer.broadcastBranchUpdate)(projectId, targetBranch.name, authorId);
  } catch (error) {
    await t.rollback();
    console.error("Merge failed, transaction rolled back:", error);
    throw error;
  }
};
const getCommentsForTerm = async (projectId, termId) => {
  return await import_models.Comment.findAll({
    where: { projectId, termId },
    include: [{ model: import_models.User, as: "author", attributes: ["id", "name", "avatarInitials"] }],
    order: [["createdAt", "ASC"]]
  });
};
const createComment = async (projectId, termId, content, parentId, authorId, branchName) => {
  const newComment = await import_models.Comment.create({
    id: `comment-${Date.now()}`,
    content,
    termId,
    projectId,
    parentId,
    authorId,
    branchName
  });
  const mentionRegex = /@([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/g;
  const mentionedEmails = new Set(Array.from(content.matchAll(mentionRegex), (m) => m[1]));
  if (mentionedEmails.size > 0) {
    const usersToNotify = await import_models.User.findAll({ where: { email: Array.from(mentionedEmails) } });
    for (const user of usersToNotify) {
      if (user.id === authorId) continue;
      const notification = await import_models.Notification.create({
        id: `notif-${Date.now()}-${user.id}`,
        recipientId: user.id,
        commentId: newComment.id,
        type: "mention"
      });
      (0, import_WebSocketServer.sendToUser)(user.id, { type: "new_notification", payload: notification });
      if (user.settings?.mentionNotifications) {
        const author = await import_models.User.findByPk(authorId);
        const project = await import_models.Project.findByPk(projectId);
        const subject = `${import_mailer.escapeHtml(author.name)} mentioned you in ${import_mailer.escapeHtml(project.name)}`;
        const html = `
                    <p>Hi ${import_mailer.escapeHtml(user.name)},</p>
                    <p>${import_mailer.escapeHtml(author.name)} mentioned you in a comment on the term "<strong>${import_mailer.escapeHtml(termId)}</strong>" in the project "<strong>${import_mailer.escapeHtml(project.name)}</strong>".</p>
                    <blockquote>${import_mailer.escapeHtml(content).replace(/\n/g, "<br>")}</blockquote>
                    <p><a href="${process.env.FRONTEND_URL || "http://localhost:5173"}">Click here to view the comment.</a></p>
                    <hr>
                    <p><small>You are receiving this because you have mention notifications enabled.</small></p>`;
        (0, import_mailer.sendEmail)(user.email, subject, html);
      }
    }
  }
  (0, import_WebSocketServer.broadcastCommentUpdate)(projectId, branchName, termId, authorId);
  return await import_models.Comment.findByPk(newComment.id, {
    include: [{ model: import_models.User, as: "author", attributes: ["id", "name", "avatarInitials"] }]
  });
};
const generateId = (code) => {
  const hash = import_crypto.default.createHash("sha1").update(code).digest("hex");
  return `${hash.substr(0, 8)}-${hash.substr(8, 4)}-${hash.substr(12, 4)}-${hash.substr(16, 4)}-${hash.substr(20, 12)}`;
};
const getLocalesForProject = async (projectId) => {
  const project = await import_models.Project.findByPk(projectId);
  if (!project) return null;
  let languages = [];
  if (typeof project.languages === "string") {
    try {
      languages = JSON.parse(project.languages);
    } catch (e) {
      languages = [];
    }
  } else {
    languages = project.languages;
  }
  if (!Array.isArray(languages)) return [];
  const now = project.createdAt;
  return languages.map((lang) => ({
    id: generateId(lang.code + projectId),
    // Make ID unique per project-locale combo
    name: `${lang.name}_V1`,
    localeId: generateId(lang.code),
    projectSeedId: projectId,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    language: lang.name.toLowerCase(),
    code: lang.code,
    region: null
  }));
};
const getApiKeysForProject = async (projectId) => {
  return await import_models.ApiKey.findAll({
    where: { projectId },
    attributes: { exclude: ["secretHash"] },
    order: [["createdAt", "DESC"]]
  });
};
const createApiKey = async (projectId, { name, permissions }, createdById) => {
  // permissions deve essere uno dei valori ENUM: SQLite non valida gli ENUM e salverebbe
  // "[object Object]" se dal client arriva un oggetto.
  if (!Object.values(import_constants.ApiKeyPermissions).includes(permissions)) {
    throw new ValidationError(`permissions must be one of: ${Object.values(import_constants.ApiKeyPermissions).join(", ")}`, 400);
  }
  const prefix = `tnt_key_${import_crypto.default.randomBytes(12).toString("hex")}`;
  const secret = `tnt_sec_${import_crypto.default.randomBytes(24).toString("hex")}`;
  const secretHash = await import_bcrypt.default.hash(secret, 10);
  const newKey = await import_models.ApiKey.create({
    id: `key-${Date.now()}`,
    name,
    permissions,
    projectId,
    keyPrefix: prefix,
    secretHash,
    createdById
  });
  const plainKey = newKey.get({ plain: true });
  delete plainKey.secretHash;
  plainKey.secret = secret;
  return plainKey;
};
const deleteApiKey = async (projectId, keyId) => {
  await import_models.ApiKey.destroy({ where: { projectId, id: keyId } });
};
const validateAndGetApiKey = async (prefix, secret) => {
  const apiKey = await import_models.ApiKey.findOne({ where: { keyPrefix: prefix }, include: [{ model: import_models.User, as: "createdBy" }] });
  if (!apiKey) return null;
  const isValid = await import_bcrypt.default.compare(secret, apiKey.secretHash);
  if (!isValid) return null;
  apiKey.update({ lastUsedAt: /* @__PURE__ */ new Date() }).catch((err) => console.error("Failed to update API key lastUsedAt:", err));
  const user = apiKey.createdBy.get({ plain: true });
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpires;
  return { apiKey: apiKey.get({ plain: true }), user };
};
const validateAndGetUserFromApiKey = async (prefix, secret) => {
  const result = await validateAndGetApiKey(prefix, secret);
  return result ? result.user : null;
};
const findLastModifiedTranslation = async (projectId, langCode, branchName = "main") => {
  const project = await import_models.Project.findByPk(projectId, {
    include: [{ model: import_models.Branch, as: "branches", where: { name: branchName }, include: [{ model: import_models.Commit, as: "commits" }] }]
  });
  if (!project || !project.branches || project.branches.length === 0) return null;
  const branch = project.branches[0];
  if (!branch.commits || branch.commits.length === 0) return null;
  branch.commits.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  for (let i = 0; i < branch.commits.length; i++) {
    const currentCommit = branch.commits[i];
    const parentCommit = i + 1 < branch.commits.length ? branch.commits[i + 1] : null;
    const currentTerms = parseTerms(currentCommit.terms);
    const parentTerms = parentCommit ? parseTerms(parentCommit.terms) : [];
    const currentTranslations = new Map(currentTerms.map((t) => [t.id, t.translations?.[langCode]]).filter((t) => t[1] !== void 0));
    const parentTranslations = new Map(parentTerms.map((t) => [t.id, t.translations?.[langCode]]).filter((t) => t[1] !== void 0));
    let changedTermInfo = null;
    for (const [termId, value] of currentTranslations.entries()) {
      if (parentTranslations.get(termId) !== value) {
        changedTermInfo = { termId, value };
        break;
      }
    }
    if (!changedTermInfo) {
      for (const termId of parentTranslations.keys()) {
        if (!currentTranslations.has(termId)) {
          changedTermInfo = { termId, value: void 0 };
          break;
        }
      }
    }
    if (changedTermInfo) {
      return {
        id: `${changedTermInfo.termId}-${langCode}`,
        value: changedTermInfo.value,
        localeId: langCode,
        termId: changedTermInfo.termId,
        createdAt: currentCommit.timestamp,
        updatedAt: currentCommit.timestamp
      };
    }
  }
  return null;
};
const getTermsForLocale = async (projectId, langCode, branchName = "main") => {
  const project = await import_models.Project.findByPk(projectId, {
    include: [{ model: import_models.Branch, as: "branches", where: { name: branchName }, include: [{ model: import_models.Commit, as: "commits" }] }]
  });
  if (!project || !project.branches || project.branches.length === 0) return null;
  const branch = project.branches[0];
  branch.commits.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const latestCommit = branch.commits[0];
  if (!latestCommit) return {};
  const translations = {};
  const terms = parseTerms(latestCommit.terms);
  for (const term of terms) {
    if (term.translations && term.translations[langCode]) {
      translations[term.text] = term.translations[langCode];
    }
  }
  return translations;
};
