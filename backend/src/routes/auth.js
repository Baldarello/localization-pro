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
  default: () => auth_default,
  wsTicketStore: () => wsTicketStore
});
module.exports = __toCommonJS(auth_exports);
var import_express = require("express");
var import_passport = __toESM(require("passport"));
var import_crypto = __toESM(require("crypto"));
var UserDao = __toESM(require("../database/dao/UserDao.js"));
var import_mailer = require("../helpers/mailer.js");
var import_logger = __toESM(require("../helpers/logger.js"));
var import_auth = require("../middleware/auth.js");
const router = (0, import_express.Router)();
const isGoogleAuthEnabled = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
const wsTicketStore = /* @__PURE__ */ new Map();
router.get("/config", (req, res) => {
  const config = {
    googleAuthEnabled: isGoogleAuthEnabled
  };
  if (process.env.ENFORCE_USAGE_LIMITS === "true") {
    config.usageLimits = {
      enforced: true,
      projects: 3,
      terms: 5e3,
      members: 5
    };
  }
  res.json(config);
});
router.post("/ws-ticket", import_auth.authenticate, (req, res) => {
  const ticket = import_crypto.default.randomBytes(24).toString("hex");
  const userId = req.user.id;
  const expires = Date.now() + 3e4;
  wsTicketStore.set(ticket, { userId, expires });
  for (const [t, data] of wsTicketStore.entries()) {
    if (Date.now() > data.expires) {
      wsTicketStore.delete(t);
    }
  }
  res.json({ ticket });
});
router.post("/login", import_auth.rateLimit(20, 60e3), async (req, res, next) => {
  const { email, pass } = req.body;
  try {
    const user = await UserDao.login(email, pass);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    // Login bloccato finche' l'email non e' verificata (gli account pre-esistenti sono verificati dalla migrazione).
    if (!user.emailVerified) {
      return res.status(403).json({ message: "Email not verified. Please click the verification link we sent to your email address.", code: "email_not_verified" });
    }
    // 2FA: se abilitato serve il codice TOTP (o un recovery code) oltre alla password.
    if (user.twoFactorEnabled) {
      const { otp } = req.body || {};
      if (!otp) {
        return res.status(403).json({ message: "Two-factor authentication code required.", code: "otp_required" });
      }
      const ok = await UserDao.verifyLoginTwoFactor(user.id, otp);
      if (!ok) {
        return res.status(401).json({ message: "Invalid two-factor code" });
      }
    }
    req.login(user, (err) => {
      if (err) {
        return next(err);
      }
      req.session.save((saveErr) => {
        if (saveErr) {
          return next(saveErr);
        }
        return res.json(user);
      });
    });
  } catch (error) {
    next(error);
  }
});
router.post("/logout", (req, res, next) => {
  req.logout(function(err) {
    if (err) {
      return next(err);
    }
    req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res.sendStatus(204);
    });
  });
});
router.get("/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json(req.user);
  } else {
    res.status(401).json({ message: "Not authenticated" });
  }
});
router.post("/register", import_auth.rateLimit(5, 60e3), async (req, res, next) => {
  const { name, email, pass } = req.body;
  // ref opzionale: codice referral nel body o nella query (link /register?ref=<code> o /contribute/<id>?ref=<code>)
  const ref = req.body.ref || req.query.ref;
  try {
    const newUser = await UserDao.registerUser(name, email, pass, ref);
    const verification = await UserDao.setupEmailVerification(newUser.id);
    if (verification.required) {
      await import_mailer.sendVerificationEmail({ name: newUser.name, email: newUser.email }, verification.token);
    }
    res.status(201).json({
      user: newUser,
      message: verification.required ? "Registration successful! Please verify your email via the link we sent you." : "Registration successful!",
      emailVerificationRequired: verification.required
    });
  } catch (error) {
    // Messaggio generico: niente account enumeration via messaggio di errore.
    res.status(400).json({ message: "Registration failed: invalid data or email already in use." });
  }
});
router.post("/forgot-password", import_auth.rateLimit(5, 60e3), async (req, res, next) => {
  const { email } = req.body;
  try {
    const token = await UserDao.setResetPasswordToken(email);
    if (token) {
      const user = await UserDao.findUserByEmail(email);
      const resetUrl = `${process.env.FRONTEND_URL}/?view=resetPassword&token=${token}`;
      const subject = "Your Password Reset Request for TnT";
      const html = `<p>Hi ${import_mailer.escapeHtml(user.name)},</p>
                        <p>You are receiving this because you (or someone else) have requested the reset of the password for your account.</p>
                        <p>Please click on the following link, or paste this into your browser to complete the process. This link is valid for one hour:</p>
                        <p><a href="${resetUrl}">${resetUrl}</a></p>
                        <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>`;
      (0, import_mailer.sendEmail)(user.email, subject, html);
    }
    res.json({ message: "If an account with that email exists, password reset instructions have been sent." });
  } catch (error) {
    next(error);
  }
});
router.post("/reset-password", import_auth.rateLimit(10, 60e3), async (req, res, next) => {
  try {
    const { token, password } = req.body;
    await UserDao.resetPasswordByToken(token, password);
    res.json({ message: "Password has been reset successfully. Please log in." });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
router.post("/verify-email", import_auth.rateLimit(10, 60e3), async (req, res, next) => {
  try {
    const { token } = req.body;
    const user = await UserDao.verifyEmailByToken(token);
    if (!user) {
      return res.status(400).json({ message: "Verification link is invalid or has expired." });
    }
    res.json({ message: "Email verified successfully! You can now log in." });
  } catch (error) {
    next(error);
  }
});
router.post("/resend-verification", import_auth.rateLimit(3, 60e3), async (req, res, next) => {
  const { email } = req.body;
  try {
    const user = await UserDao.findUserByEmail(email);
    if (user && !user.emailVerified) {
      const token = await UserDao.createEmailVerificationToken(user.id);
      await import_mailer.sendVerificationEmail(user, token);
    }
    // Messaggio generico: niente account enumeration.
    res.json({ message: "If an unverified account with that email exists, a new verification link has been sent." });
  } catch (error) {
    next(error);
  }
});
if (isGoogleAuthEnabled) {
  router.get("/google", import_passport.default.authenticate("google", { scope: ["profile", "email"] }));
}
if (isGoogleAuthEnabled) {
  router.get(
    "/google/callback",
    import_passport.default.authenticate("google", { failureRedirect: "/login" }),
    (req, res, next) => {
      req.session.save((err) => {
        if (err) {
          return next(err);
        }
        const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
        res.redirect(frontendUrl);
      });
    }
  );
}
var auth_default = router;
