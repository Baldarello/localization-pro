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
var projects_exports = {};
__export(projects_exports, {
  default: () => projects_default
});
module.exports = __toCommonJS(projects_exports);
var import_express = require("express");
var ProjectDao = __toESM(require("../database/dao/ProjectDao.js"));
var import_auth = require("../middleware/auth.js");
var import_models = require("../database/models/index.js");
const router = (0, import_express.Router)();
const isProjectAdmin = async (req) => {
  const projectId = req.params.projectId;
  if (!req.user || !projectId) return false;
  // Con API key vale lo scope della chiave: solo una chiave "admin" puo' fare operazioni admin.
  // (requireProjectMember ha gia' verificato che la chiave appartenga a questo progetto.)
  if (req.apiKey) return req.apiKey.permissions === "admin";
  const membership = await import_models.TeamMembership.findOne({ where: { userId: req.user.id, projectId } });
  return membership && membership.role === "admin";
};
// Branch di default delle écriture REST (le route senza parametro branch usano il branch corrente).
const currentBranch = (req) => req.project.currentBranchName;
router.get("/", import_auth.authenticate, async (req, res, next) => {
  try {
    const projects = await ProjectDao.getAllProjects(req.user.id);
    res.json(projects);
  } catch (error) {
    next(error);
  }
});
router.get("/:projectId", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    const project = await ProjectDao.getProjectById(req.params.projectId);
    if (project) {
      res.json(project);
    } else {
      res.status(404).json({ message: "Project not found" });
    }
  } catch (error) {
    next(error);
  }
});
router.post("/", import_auth.authenticate, async (req, res, next) => {
  try {
    const { name } = req.body;
    const newProject = await ProjectDao.createProject(name, req.user.id);
    res.status(201).json(newProject);
  } catch (error) {
    next(error);
  }
});
router.delete("/:projectId", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can delete projects." });
    }
    const success = await ProjectDao.deleteProject(req.params.projectId);
    if (success) {
      res.sendStatus(204);
    } else {
      res.status(404).json({ message: "Project not found" });
    }
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/languages", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can change project languages." });
    }
    const updatedProject = await ProjectDao.updateProjectLanguages(req.params.projectId, req.body);
    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/defaultLanguage", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can change the default language." });
    }
    await ProjectDao.setDefaultLanguage(req.params.projectId, req.body.langCode);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/currentBranch", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess((req) => req.body.branchName), async (req, res, next) => {
  try {
    await ProjectDao.switchBranch(req.params.projectId, req.body.branchName);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/visibility", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can change visibility." });
    }
    // accetta visibility e/o description (almeno uno dei due)
    const updated = await ProjectDao.updateProjectShare(req.params.projectId, req.body.visibility, req.body.description);
    res.json(updated);
  } catch (error) {
    next(error);
  }
});
router.get("/:projectId/api-keys", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const apiKeys = await ProjectDao.getApiKeysForProject(req.params.projectId);
    res.json(apiKeys);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/api-keys", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const { name, permissions } = req.body;
    const newApiKey = await ProjectDao.createApiKey(req.params.projectId, { name, permissions }, req.user.id);
    res.status(201).json(newApiKey);
  } catch (error) {
    next(error);
  }
});
router.delete("/:projectId/api-keys/:keyId", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await ProjectDao.deleteApiKey(req.params.projectId, req.params.keyId);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/terms", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess(currentBranch), import_auth.requireBranchNotProtected(currentBranch), async (req, res, next) => {
  try {
    const newTerm = await ProjectDao.addTerm(req.params.projectId, req.body.termText, req.user.id);
    res.status(201).json(newTerm);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/terms/bulk", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess(currentBranch), import_auth.requireBranchNotProtected(currentBranch), async (req, res, next) => {
  try {
    await ProjectDao.bulkUpdateTerms(req.params.projectId, req.body, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/terms/:termId", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess(currentBranch), import_auth.requireBranchNotProtected(currentBranch), async (req, res, next) => {
  try {
    await ProjectDao.updateTermText(req.params.projectId, req.params.termId, req.body.text, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.delete("/:projectId/terms/:termId", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess(currentBranch), import_auth.requireBranchNotProtected(currentBranch), async (req, res, next) => {
  try {
    await ProjectDao.deleteTerm(req.params.projectId, req.params.termId, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/terms/:termId/context", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess(currentBranch), import_auth.requireBranchNotProtected(currentBranch), async (req, res, next) => {
  try {
    await ProjectDao.updateTermContext(req.params.projectId, req.params.termId, req.body.context, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/terms/:termId/translations/:langCode", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess(currentBranch, (req) => req.params.langCode), import_auth.requireBranchNotProtected(currentBranch), async (req, res, next) => {
  try {
    await ProjectDao.updateTranslation(req.params.projectId, req.params.termId, req.params.langCode, req.body.value, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/translations/upsert", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess(currentBranch, (req) => req.body.langCode), import_auth.requireBranchNotProtected(currentBranch), async (req, res, next) => {
  try {
    const { termKey, langCode, translation } = req.body;
    const result = await ProjectDao.upsertTranslation(req.params.projectId, termKey, langCode, translation, req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});
router.get("/:projectId/terms/:termId/comments", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    const comments = await ProjectDao.getCommentsForTerm(req.params.projectId, req.params.termId);
    res.json(comments);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/terms/:termId/comments", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    const { content, parentId } = req.body;
    const project = await ProjectDao.getProjectById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });
    const newComment = await ProjectDao.createComment(
      req.params.projectId,
      req.params.termId,
      content,
      parentId,
      req.user.id,
      project.currentBranchName
    );
    res.status(201).json(newComment);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/team", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can add members." });
    }
    const { email, role, languages } = req.body;
    const result = await ProjectDao.addMember(req.params.projectId, email, role, languages, req.user.id);
    res.status(result.success ? 200 : 400).json(result);
  } catch (error) {
    next(error);
  }
});
router.delete("/:projectId/invitations/:invitationId", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const success = await ProjectDao.revokeInvitation(req.params.projectId, req.params.invitationId);
    if (success) {
      res.sendStatus(204);
    } else {
      res.status(404).json({ message: "Invitation not found" });
    }
  } catch (error) {
    next(error);
  }
});
router.delete("/:projectId/team/:userId", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can remove members." });
    }
    await ProjectDao.removeMember(req.params.projectId, req.params.userId);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/team/:userId/role", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can change roles." });
    }
    await ProjectDao.updateMemberRole(req.params.projectId, req.params.userId, req.body.role);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/team/:userId/languages", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can change member languages." });
    }
    await ProjectDao.updateMemberLanguages(req.params.projectId, req.params.userId, req.body);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/branches/from-commit", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess((req) => req.body.newBranchName), async (req, res, next) => {
  try {
    const { commitId, newBranchName } = req.body;
    const newBranch = await ProjectDao.createBranchFromCommit(req.params.projectId, commitId, newBranchName, req.user.id);
    res.status(201).json(newBranch);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/branches/merge", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess((req) => req.body.targetBranchName), import_auth.requireBranchNotProtected((req) => req.body.targetBranchName), async (req, res, next) => {
  try {
    const { sourceBranchName, targetBranchName } = req.body;
    await ProjectDao.mergeBranches(req.params.projectId, sourceBranchName, targetBranchName, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.delete("/:projectId/branches/:branchName/commits/latest", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess((req) => req.params.branchName), import_auth.requireBranchNotProtected((req) => req.params.branchName), async (req, res, next) => {
  try {
    await ProjectDao.deleteLatestCommit(req.params.projectId, req.params.branchName, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/branches/:branchName/commits", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess((req) => req.params.branchName), import_auth.requireBranchNotProtected((req) => req.params.branchName), async (req, res, next) => {
  try {
    const { message } = req.body;
    const newCommit = await ProjectDao.createCommit(req.params.projectId, req.params.branchName, message, req.user.id);
    res.status(201).json(newCommit);
  } catch (error) {
    next(error);
  }
});
router.delete("/:projectId/branches/:branchName", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess((req) => req.params.branchName), import_auth.requireBranchNotProtected((req) => req.params.branchName), async (req, res, next) => {
  try {
    await ProjectDao.deleteBranch(req.params.projectId, req.params.branchName);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.put("/:projectId/branches/:branchName/protection", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    if (!await isProjectAdmin(req)) {
      return res.status(403).json({ message: "Forbidden: Only project admins can change branch protection." });
    }
    const { isProtected } = req.body;
    await ProjectDao.updateBranchProtection(req.params.projectId, req.params.branchName, isProtected, req.user.id);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
router.post("/:projectId/branches", import_auth.authenticate, import_auth.requireProjectMember, import_auth.requireWriteAccess((req) => req.body.newBranchName), async (req, res, next) => {
  try {
    const { newBranchName, sourceBranchName } = req.body;
    const newBranch = await ProjectDao.createBranch(req.params.projectId, newBranchName, sourceBranchName, req.user.id);
    res.status(201).json(newBranch);
  } catch (error) {
    next(error);
  }
});
router.get("/:projectId/locales", import_auth.authenticate, import_auth.requireProjectMember, async (req, res, next) => {
  try {
    const locales = await ProjectDao.getLocalesForProject(req.params.projectId);
    if (locales) {
      res.json(locales);
    } else {
      res.status(404).json({ message: "Project not found" });
    }
  } catch (error) {
    next(error);
  }
});
var projects_default = router;
