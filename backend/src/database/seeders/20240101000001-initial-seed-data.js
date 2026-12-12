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
var initial_seed_data_exports = {};
__export(initial_seed_data_exports, {
  down: () => down,
  up: () => up
});
module.exports = __toCommonJS(initial_seed_data_exports);
var import_bcrypt = __toESM(require("bcrypt"));
var import_constants = require("../../constants.js");
const saltRounds = 10;
const hashPassword = (password) => import_bcrypt.default.hash(password, saltRounds);
async function up(queryInterface, Sequelize) {
  const users = [
    { id: "user-1", name: "Alice (Admin)", email: "alice@example.com", password: await hashPassword("password"), avatarInitials: "A" },
    { id: "user-2", name: "Bob (Editor)", email: "bob@example.com", password: await hashPassword("password"), avatarInitials: "B" },
    { id: "user-3", name: "Charlie (Translator)", email: "charlie@example.com", password: await hashPassword("password"), avatarInitials: "C" },
    { id: "user-4", name: "Diana (Translator)", email: "diana@example.com", password: await hashPassword("password"), avatarInitials: "D" }
  ];
  await queryInterface.bulkInsert("Users", users, {});
  const projects = [
    {
      id: "proj-1",
      name: "E-commerce Website",
      defaultLanguageCode: "en",
      languages: JSON.stringify(import_constants.AVAILABLE_LANGUAGES.slice(0, 4)),
      // en, it, es, de
      currentBranchName: "main",
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    },
    {
      id: "proj-2",
      name: "Mobile Game",
      defaultLanguageCode: "en",
      languages: JSON.stringify(import_constants.AVAILABLE_LANGUAGES.filter((l) => ["en", "ja", "zh"].includes(l.code))),
      currentBranchName: "main",
      createdAt: /* @__PURE__ */ new Date(),
      updatedAt: /* @__PURE__ */ new Date()
    }
  ];
  await queryInterface.bulkInsert("Projects", projects, {});
  const teamMemberships = [
    // Project 1
    { projectId: "proj-1", userId: "user-1", role: import_constants.UserRole.Admin, languages: JSON.stringify(["en", "it", "es", "de"]) },
    { projectId: "proj-1", userId: "user-2", role: import_constants.UserRole.Editor, languages: JSON.stringify(["en", "it"]) },
    { projectId: "proj-1", userId: "user-3", role: import_constants.UserRole.Translator, languages: JSON.stringify(["es"]) },
    { projectId: "proj-1", userId: "user-4", role: import_constants.UserRole.Translator, languages: JSON.stringify(["de"]) },
    // Project 2
    { projectId: "proj-2", userId: "user-1", role: import_constants.UserRole.Admin, languages: JSON.stringify(["en", "ja", "zh"]) },
    { projectId: "proj-2", userId: "user-2", role: import_constants.UserRole.Editor, languages: JSON.stringify(["en"]) },
    { projectId: "proj-2", userId: "user-4", role: import_constants.UserRole.Translator, languages: JSON.stringify(["ja", "zh"]) }
  ];
  await queryInterface.bulkInsert("TeamMemberships", teamMemberships, {});
  const branches = [
    { id: 1, name: "main", projectId: "proj-1", workingTerms: "[]", isProtected: true },
    { id: 2, name: "feature/new-checkout", projectId: "proj-1", workingTerms: "[]", isProtected: false },
    { id: 3, name: "main", projectId: "proj-2", workingTerms: "[]", isProtected: false }
  ];
  await queryInterface.bulkInsert("Branches", branches, {});
  const proj1Terms = [
    { id: "term-1", text: "welcome_message", translations: { en: "Welcome!", es: "\xA1Bienvenido!", de: "Willkommen!" } },
    { id: "term-2", text: "submit_button", translations: { en: "Submit" } },
    { id: "term-3", text: "error.not_found", context: "Page not found error", translations: { en: "The page you were looking for could not be found." } }
  ];
  const proj2Terms = [
    { id: "term-4", text: "play_now", translations: { en: "Play Now!", ja: "\u4ECA\u3059\u3050\u30D7\u30EC\u30A4\uFF01" } },
    { id: "term-5", text: "settings.title", translations: { en: "Settings", ja: "\u8A2D\u5B9A" } }
  ];
  const commits = [
    { id: "commit-1", message: "Initial commit", authorId: "user-1", timestamp: /* @__PURE__ */ new Date(), terms: JSON.stringify(proj1Terms), branchId: 1 },
    { id: "commit-2", message: "Initial commit for mobile game", authorId: "user-1", timestamp: /* @__PURE__ */ new Date(), terms: JSON.stringify(proj2Terms), branchId: 3 }
  ];
  await queryInterface.bulkInsert("Commits", commits, {});
  const mainBranchProj1 = await queryInterface.sequelize.query(`SELECT * FROM Branches WHERE id = 1`, { type: queryInterface.sequelize.QueryTypes.SELECT });
  if (mainBranchProj1.length > 0) {
    await queryInterface.bulkUpdate("Branches", { workingTerms: JSON.stringify(proj1Terms) }, { id: 1 });
  }
  const mainBranchProj2 = await queryInterface.sequelize.query(`SELECT * FROM Branches WHERE id = 3`, { type: queryInterface.sequelize.QueryTypes.SELECT });
  if (mainBranchProj2.length > 0) {
    await queryInterface.bulkUpdate("Branches", { workingTerms: JSON.stringify(proj2Terms) }, { id: 3 });
  }
  const featureBranch = await queryInterface.sequelize.query(`SELECT * FROM Branches WHERE id = 2`, { type: queryInterface.sequelize.QueryTypes.SELECT });
  if (featureBranch.length > 0) {
    await queryInterface.bulkInsert("Commits", [{ id: "commit-3", message: "Branch for new checkout", authorId: "user-2", timestamp: /* @__PURE__ */ new Date(), terms: JSON.stringify(proj1Terms), branchId: 2 }], {});
    await queryInterface.bulkUpdate("Branches", { workingTerms: JSON.stringify(proj1Terms) }, { id: 2 });
  }
}
async function down(queryInterface, Sequelize) {
  await queryInterface.bulkDelete("Commits", null, {});
  await queryInterface.bulkDelete("Branches", null, {});
  await queryInterface.bulkDelete("TeamMemberships", null, {});
  await queryInterface.bulkDelete("Projects", null, {});
  await queryInterface.bulkDelete("Users", null, {});
}
