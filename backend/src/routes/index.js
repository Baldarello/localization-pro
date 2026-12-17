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
var routes_exports = {};
__export(routes_exports, {
  default: () => routes_default
});
module.exports = __toCommonJS(routes_exports);
var import_express = require("express");
var import_auth = __toESM(require("./auth.js"));
var import_users = __toESM(require("./users.js"));
var import_projects = __toESM(require("./projects.js"));
var import_public = __toESM(require("./public.js"));
var import_mcp = __toESM(require("./mcp.js"));
var import_ai = __toESM(require("./ai.js"));
var import_support = __toESM(require("./support.js"));
var ProjectDao = __toESM(require("../database/dao/ProjectDao.js"));
var import_auth2 = require("../middleware/auth.js");
var import_constants = require("../constants.js");
var import_crypto = __toESM(require("crypto"));
const router = (0, import_express.Router)();
router.use("/auth", import_auth.default);
router.use("/users", import_users.default);
router.use("/projects", import_projects.default);
router.use("/public", import_public.default);
router.use("/ai", import_ai.default);
router.use("/support", import_support.default);
router.use(import_mcp.default);
router.get("/check-last-edit/:id", import_auth2.authenticate, import_auth2.requireProjectMember, async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const langCode = req.query.locale;
    const branchName = req.query.branch || "main";
    if (!langCode) {
      return res.status(400).json({ message: "The 'locale' query parameter is required." });
    }
    const lastEdit = await ProjectDao.findLastModifiedTranslation(projectId, langCode, branchName);
    if (lastEdit) {
      res.json(lastEdit);
    } else {
      res.status(404).json({ message: `No edits found for locale '${langCode}' in branch '${branchName}' of project '${projectId}'.` });
    }
  } catch (error) {
    next(error);
  }
});
router.get("/read-all/:id", import_auth2.authenticate, import_auth2.requireProjectMember, async (req, res, next) => {
  try {
    const projectId = req.params.id;
    const langCode = req.query.locale;
    const branchName = req.query.branch || "main";
    if (!langCode) {
      return res.status(400).json({ message: "The 'locale' query parameter is required." });
    }
    const terms = await ProjectDao.getTermsForLocale(projectId, langCode, branchName);
    if (terms === null) {
      return res.status(404).json({ message: `Project with ID '${projectId}' or branch '${branchName}' not found.` });
    }
    res.json({
      [langCode]: terms
    });
  } catch (error) {
    next(error);
  }
});
router.get("/locale/read", import_auth2.authenticate, (req, res) => {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const generateId = (code) => {
    const hash = import_crypto.default.createHash("sha1").update(code).digest("hex");
    return `${hash.substr(0, 8)}-${hash.substr(8, 4)}-${hash.substr(12, 4)}-${hash.substr(16, 4)}-${hash.substr(20, 12)}`;
  };
  const formattedLocales = import_constants.AVAILABLE_LANGUAGES.map((lang, index) => ({
    id: generateId(lang.code),
    name: `${lang.name}_V1`,
    localeId: (index + 1).toString(),
    createdAt: now,
    updatedAt: now,
    language: lang.name.toLowerCase(),
    code: lang.code,
    region: null
  }));
  res.json(formattedLocales);
});
var routes_default = router;
