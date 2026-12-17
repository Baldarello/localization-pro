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
var users_exports = {};
__export(users_exports, {
  default: () => users_default
});
module.exports = __toCommonJS(users_exports);
var import_express = require("express");
var UserDao = __toESM(require("../database/dao/UserDao.js"));
var import_auth = require("../middleware/auth.js");
const router = (0, import_express.Router)();
router.get("/", import_auth.authenticate, async (req, res, next) => {
  try {
    // Solo self + co-membri dei miei progetti: niente elenco utenti globale con email.
    const users = await UserDao.getAllUsersForMember(req.user.id);
    res.json(users);
  } catch (error) {
    next(error);
  }
});
router.get("/me/referrals", import_auth.authenticate, async (req, res, next) => {
  try {
    res.json(await UserDao.getReferralsForUser(req.user.id));
  } catch (error) {
    next(error);
  }
});
router.get("/me/notifications", import_auth.authenticate, async (req, res, next) => {
  try {
    const notifications = await UserDao.getNotificationsForUser(req.user.id);
    res.json(notifications);
  } catch (error) {
    next(error);
  }
});
router.post("/me/notifications/read", import_auth.authenticate, async (req, res, next) => {
  try {
    const { notificationIds } = req.body;
    if (!notificationIds || !Array.isArray(notificationIds)) {
      return res.status(400).json({ message: "notificationIds must be an array." });
    }
    await UserDao.markNotificationsAsRead(req.user.id, notificationIds);
    res.sendStatus(204);
  } catch (error) {
    next(error);
  }
});
// --- 2FA TOTP (self only) ---
router.get("/me/2fa", import_auth.authenticate, (req, res) => {
  res.json({ enabled: Boolean(req.user.twoFactorEnabled) });
});
router.post("/me/2fa/setup", import_auth.authenticate, import_auth.rateLimit(10, 60000), async (req, res, next) => {
  try {
    const result = await UserDao.setupTwoFactor(req.user.id);
    if (!result) return res.status(404).json({ message: "User not found" });
    if (result.alreadyEnabled) return res.status(400).json({ message: "Two-factor authentication is already enabled." });
    // mai restituire il secret in GET: qui sì, serve per il QR (l'utente e' autenticato)
    res.json(result);
  } catch (error) {
    next(error);
  }
});
router.post("/me/2fa/enable", import_auth.authenticate, import_auth.rateLimit(10, 60000), async (req, res, next) => {
  try {
    const { code } = req.body || {};
    const result = await UserDao.enableTwoFactor(req.user.id, code);
    if (result.alreadyEnabled) return res.status(400).json({ message: "Two-factor authentication is already enabled." });
    if (result.error === "setup_required") return res.status(400).json({ message: "Run /me/2fa/setup first." });
    if (result.error === "invalid_code") return res.status(400).json({ message: "Invalid authenticator code." });
    res.json({ enabled: true, recoveryCodes: result.recoveryCodes });
  } catch (error) {
    next(error);
  }
});
router.post("/me/2fa/disable", import_auth.authenticate, import_auth.rateLimit(10, 60000), async (req, res, next) => {
  try {
    const { code } = req.body || {};
    const result = await UserDao.disableTwoFactor(req.user.id, code);
    if (result.error === "not_enabled") return res.status(400).json({ message: "Two-factor authentication is not enabled." });
    if (result.error === "invalid_code") return res.status(400).json({ message: "Invalid code." });
    res.json({ enabled: false });
  } catch (error) {
    next(error);
  }
});
router.put("/:userId/profile", import_auth.authenticate, async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (req.user.id !== userId) {
      return res.status(403).json({ message: "Forbidden: you can only modify your own account." });
    }
    const { name } = req.body;
    const updatedUser = await UserDao.updateUserName(userId, name);
    if (updatedUser) {
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    next(error);
  }
});
router.put("/:userId/settings", import_auth.authenticate, async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (req.user.id !== userId) {
      return res.status(403).json({ message: "Forbidden: you can only modify your own account." });
    }
    const updatedUser = await UserDao.updateUserSettings(userId, req.body);
    if (updatedUser) {
      res.json(updatedUser);
    } else {
      res.status(404).json({ message: "User not found" });
    }
  } catch (error) {
    next(error);
  }
});
router.put("/:userId/password", import_auth.authenticate, async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (req.user.id !== userId) {
      return res.status(403).json({ message: "Forbidden: you can only modify your own account." });
    }
    const { currentPassword, newPassword } = req.body;
    const result = await UserDao.changePassword(userId, currentPassword, newPassword);
    if (result.success) {
      res.json({ message: result.message });
    } else {
      res.status(400).json({ message: result.message });
    }
  } catch (error) {
    next(error);
  }
});
var users_default = router;
