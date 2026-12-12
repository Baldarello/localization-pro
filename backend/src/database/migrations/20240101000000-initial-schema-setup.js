var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var initial_schema_setup_exports = {};
__export(initial_schema_setup_exports, {
  down: () => down,
  up: () => up
});
module.exports = __toCommonJS(initial_schema_setup_exports);
var import_sequelize = require("sequelize");
var import_constants = require("../../constants.js");
async function up(queryInterface, Sequelize) {
  await queryInterface.createTable("Users", {
    id: { type: import_sequelize.DataTypes.STRING, primaryKey: true, allowNull: false },
    googleId: { type: import_sequelize.DataTypes.STRING, unique: true, allowNull: true },
    name: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    email: { type: import_sequelize.DataTypes.STRING, allowNull: false, unique: true },
    avatarInitials: { type: import_sequelize.DataTypes.STRING },
    password: { type: import_sequelize.DataTypes.STRING, allowNull: true },
    settings: { type: import_sequelize.DataTypes.JSON, defaultValue: { commitNotifications: true, mentionNotifications: true } },
    resetPasswordToken: { type: import_sequelize.DataTypes.STRING, allowNull: true, unique: true },
    resetPasswordExpires: { type: import_sequelize.DataTypes.DATE, allowNull: true }
  });
  await queryInterface.createTable("Projects", {
    id: { type: import_sequelize.DataTypes.STRING, primaryKey: true, allowNull: false },
    name: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    defaultLanguageCode: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    languages: { type: import_sequelize.DataTypes.JSON, allowNull: false },
    currentBranchName: { type: import_sequelize.DataTypes.STRING, allowNull: false, defaultValue: "main" },
    createdAt: { allowNull: false, type: import_sequelize.DataTypes.DATE },
    updatedAt: { allowNull: false, type: import_sequelize.DataTypes.DATE }
  });
  await queryInterface.createTable("Branches", {
    id: { allowNull: false, autoIncrement: true, primaryKey: true, type: import_sequelize.DataTypes.INTEGER },
    name: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    workingTerms: { type: import_sequelize.DataTypes.JSON, allowNull: false, defaultValue: [] },
    projectId: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Projects", key: "id" }, onDelete: "CASCADE" }
  });
  await queryInterface.addIndex("Branches", ["name", "projectId"], { unique: true, name: "branches_name_project_id" });
  await queryInterface.createTable("Commits", {
    id: { type: import_sequelize.DataTypes.STRING, primaryKey: true, allowNull: false },
    message: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    timestamp: { type: import_sequelize.DataTypes.DATE, allowNull: false },
    terms: { type: import_sequelize.DataTypes.JSON, allowNull: false, defaultValue: [] },
    authorId: { type: import_sequelize.DataTypes.STRING, allowNull: true, references: { model: "Users", key: "id" }, onDelete: "SET NULL" },
    branchId: { type: import_sequelize.DataTypes.INTEGER, allowNull: false, references: { model: "Branches", key: "id" }, onDelete: "CASCADE" }
  });
  await queryInterface.createTable("TeamMemberships", {
    id: { allowNull: false, autoIncrement: true, primaryKey: true, type: import_sequelize.DataTypes.INTEGER },
    role: { type: import_sequelize.DataTypes.ENUM(...Object.values(import_constants.UserRole)), allowNull: false },
    languages: { type: import_sequelize.DataTypes.JSON, allowNull: false, defaultValue: [] },
    userId: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Users", key: "id" }, onDelete: "CASCADE" },
    projectId: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Projects", key: "id" }, onDelete: "CASCADE" }
  });
  await queryInterface.createTable("ApiKeys", {
    id: { type: import_sequelize.DataTypes.STRING, primaryKey: true, allowNull: false },
    name: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    permissions: { type: import_sequelize.DataTypes.ENUM("readonly", "edit", "admin"), allowNull: false },
    keyPrefix: { type: import_sequelize.DataTypes.STRING, allowNull: false, unique: true },
    secretHash: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    lastUsedAt: { type: import_sequelize.DataTypes.DATE, allowNull: true },
    createdAt: { allowNull: false, type: import_sequelize.DataTypes.DATE },
    updatedAt: { allowNull: false, type: import_sequelize.DataTypes.DATE },
    projectId: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Projects", key: "id" }, onDelete: "CASCADE" },
    createdById: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Users", key: "id" }, onDelete: "CASCADE" }
  });
  await queryInterface.createTable("Comments", {
    id: { type: import_sequelize.DataTypes.STRING, primaryKey: true, allowNull: false },
    content: { type: import_sequelize.DataTypes.TEXT, allowNull: false },
    termId: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    branchName: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    parentId: { type: import_sequelize.DataTypes.STRING, allowNull: true, references: { model: "Comments", key: "id" }, onDelete: "SET NULL" },
    authorId: { type: import_sequelize.DataTypes.STRING, allowNull: true, references: { model: "Users", key: "id" }, onDelete: "SET NULL" },
    projectId: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Projects", key: "id" }, onDelete: "CASCADE" },
    createdAt: { allowNull: false, type: import_sequelize.DataTypes.DATE },
    updatedAt: { allowNull: false, type: import_sequelize.DataTypes.DATE }
  });
  await queryInterface.createTable("Invitations", {
    id: { allowNull: false, autoIncrement: true, primaryKey: true, type: import_sequelize.DataTypes.INTEGER },
    email: { type: import_sequelize.DataTypes.STRING, allowNull: false },
    role: { type: import_sequelize.DataTypes.ENUM(...Object.values(import_constants.UserRole)), allowNull: false },
    languages: { type: import_sequelize.DataTypes.JSON, allowNull: false, defaultValue: [] },
    invitedById: { type: import_sequelize.DataTypes.STRING, allowNull: true, references: { model: "Users", key: "id" }, onDelete: "SET NULL" },
    projectId: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Projects", key: "id" }, onDelete: "CASCADE" },
    createdAt: { allowNull: false, type: import_sequelize.DataTypes.DATE },
    updatedAt: { allowNull: false, type: import_sequelize.DataTypes.DATE }
  });
  await queryInterface.addIndex("Invitations", ["email", "projectId"], { unique: true, name: "invitations_email_project_id" });
  await queryInterface.createTable("Notifications", {
    id: { type: import_sequelize.DataTypes.STRING, primaryKey: true, allowNull: false },
    read: { type: import_sequelize.DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    type: { type: import_sequelize.DataTypes.STRING, allowNull: false, defaultValue: "mention" },
    recipientId: { type: import_sequelize.DataTypes.STRING, allowNull: false, references: { model: "Users", key: "id" }, onDelete: "CASCADE" },
    commentId: { type: import_sequelize.DataTypes.STRING, allowNull: true, references: { model: "Comments", key: "id" }, onDelete: "CASCADE" },
    createdAt: { allowNull: false, type: import_sequelize.DataTypes.DATE },
    updatedAt: { allowNull: false, type: import_sequelize.DataTypes.DATE }
  });
}
async function down(queryInterface, Sequelize) {
  await queryInterface.dropTable("Notifications");
  await queryInterface.removeIndex("Invitations", "invitations_email_project_id");
  await queryInterface.dropTable("Invitations");
  await queryInterface.dropTable("Comments");
  await queryInterface.dropTable("ApiKeys");
  await queryInterface.dropTable("TeamMemberships");
  await queryInterface.dropTable("Commits");
  await queryInterface.removeIndex("Branches", "branches_name_project_id");
  await queryInterface.dropTable("Branches");
  await queryInterface.dropTable("Projects");
  await queryInterface.dropTable("Users");
}
