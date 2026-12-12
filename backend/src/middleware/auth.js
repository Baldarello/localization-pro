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
var auth_exports = {};
__export(auth_exports, {
  authenticate: () => authenticate
});
module.exports = __toCommonJS(auth_exports);
var UserDao = __toESM(require("../database/dao/UserDao.js"));
var ProjectDao = __toESM(require("../database/dao/ProjectDao.js"));
var import_logger = __toESM(require("../helpers/logger.js"));
const authenticate = async (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  const keyPrefix = req.headers["x-api-key-prefix"];
  const authHeader = req.headers["authorization"];
  if (keyPrefix && authHeader && authHeader.startsWith("Bearer ")) {
    const secret = authHeader.substring(7);
    try {
      const user = await ProjectDao.validateAndGetUserFromApiKey(keyPrefix, secret);
      if (user) {
        req.user = user;
        return next();
      }
    } catch (error) {
      import_logger.default.error("API Key Auth Error:", error);
      return res.status(500).json({ message: "Internal Server Error" });
    }
  }
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized: No active session or valid API key found." });
  }
  try {
    const user = await UserDao.getUserById(userId);
    if (!user) {
      return res.status(401).json({ message: "Unauthorized: Invalid user ID." });
    }
    req.user = user;
    next();
  } catch (error) {
    import_logger.default.error("Authentication error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
