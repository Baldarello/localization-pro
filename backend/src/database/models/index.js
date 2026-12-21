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
var models_exports = {};
__export(models_exports, {
  ApiKey: () => import_ApiKey.default,
  Branch: () => import_Branch.default,
  Comment: () => import_Comment.default,
  Commit: () => import_Commit.default,
  Invitation: () => import_Invitation.default,
  Notification: () => import_Notification.default,
  Project: () => import_Project.default,
  SupportTicket: () => import_SupportTicket.default,
  TeamMembership: () => import_TeamMembership.default,
  User: () => import_User.default
});
module.exports = __toCommonJS(models_exports);
var import_User = __toESM(require("./User.js"));
var import_Project = __toESM(require("./Project.js"));
var import_Branch = __toESM(require("./Branch.js"));
var import_Commit = __toESM(require("./Commit.js"));
var import_TeamMembership = __toESM(require("./TeamMembership.js"));
var import_Comment = __toESM(require("./Comment.js"));
var import_Notification = __toESM(require("./Notification.js"));
var import_Invitation = __toESM(require("./Invitation.js"));
var import_ApiKey = __toESM(require("./ApiKey.js"));
var import_SupportTicket = __toESM(require("./SupportTicket.js"));
import_Project.default.hasMany(import_Branch.default, { as: "branches", foreignKey: "projectId", onDelete: "CASCADE" });
import_Branch.default.belongsTo(import_Project.default, { as: "project", foreignKey: "projectId" });
import_Branch.default.hasMany(import_Commit.default, { as: "commits", foreignKey: "branchId", onDelete: "CASCADE" });
import_Commit.default.belongsTo(import_Branch.default, { as: "branch", foreignKey: "branchId" });
import_User.default.hasMany(import_Commit.default, { foreignKey: "authorId" });
import_Commit.default.belongsTo(import_User.default, { as: "author", foreignKey: "authorId" });
import_User.default.belongsToMany(import_Project.default, { through: import_TeamMembership.default, as: "projects", foreignKey: "userId" });
import_Project.default.belongsToMany(import_User.default, { through: import_TeamMembership.default, as: "users", foreignKey: "projectId" });
import_Comment.default.belongsTo(import_User.default, { as: "author", foreignKey: "authorId" });
import_User.default.hasMany(import_Comment.default, { foreignKey: "authorId" });
import_Comment.default.belongsTo(import_Project.default, { foreignKey: "projectId", onDelete: "CASCADE" });
import_Project.default.hasMany(import_Comment.default, { foreignKey: "projectId" });
import_Comment.default.hasMany(import_Comment.default, { as: "replies", foreignKey: "parentId" });
import_Comment.default.belongsTo(import_Comment.default, { as: "parent", foreignKey: "parentId" });
import_Notification.default.belongsTo(import_User.default, { as: "recipient", foreignKey: "recipientId", onDelete: "CASCADE" });
import_User.default.hasMany(import_Notification.default, { as: "notifications", foreignKey: "recipientId" });
import_Notification.default.belongsTo(import_Comment.default, { foreignKey: "commentId", onDelete: "CASCADE" });
import_Comment.default.hasOne(import_Notification.default, { foreignKey: "commentId" });
import_Project.default.hasMany(import_Invitation.default, { as: "invitations", foreignKey: "projectId", onDelete: "CASCADE" });
import_Invitation.default.belongsTo(import_Project.default, { foreignKey: "projectId" });
import_Invitation.default.belongsTo(import_User.default, { as: "inviter", foreignKey: "invitedById", onDelete: "SET NULL" });
import_User.default.hasMany(import_Invitation.default, { as: "sentInvitations", foreignKey: "invitedById" });
import_Project.default.hasMany(import_ApiKey.default, { as: "apiKeys", foreignKey: "projectId", onDelete: "CASCADE" });
import_ApiKey.default.belongsTo(import_Project.default, { as: "project", foreignKey: "projectId" });
import_User.default.hasMany(import_ApiKey.default, { foreignKey: "createdById" });
import_ApiKey.default.belongsTo(import_User.default, { as: "createdBy", foreignKey: "createdById" });
// Audit createdBy: chi ha creato progetto/branch/membership (FK nullable, onDelete SET NULL).
import_Project.default.belongsTo(import_User.default, { as: "createdBy", foreignKey: "createdById" });
import_Branch.default.belongsTo(import_User.default, { as: "createdBy", foreignKey: "createdById" });
import_TeamMembership.default.belongsTo(import_User.default, { as: "createdBy", foreignKey: "createdById" });
import_SupportTicket.default.belongsTo(import_User.default, { as: "user", foreignKey: "userId" });
import_User.default.hasMany(import_SupportTicket.default, { foreignKey: "userId" });
