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
var UserDao_exports = {};
__export(UserDao_exports, {
  changePassword: () => changePassword,
  createEmailVerificationToken: () => createEmailVerificationToken,
  findOrCreateGoogleUser: () => findOrCreateGoogleUser,
  findUserByEmail: () => findUserByEmail,
  findUserByReferralCode: () => findUserByReferralCode,
  getAllUsers: () => getAllUsers,
  getAllUsersForMember: () => getAllUsersForMember,
  getReferralsForUser: () => getReferralsForUser,
  getNotificationsForUser: () => getNotificationsForUser,
  getUserById: () => getUserById,
  login: () => login,
  markNotificationsAsRead: () => markNotificationsAsRead,
  registerUser: () => registerUser,
  resetPasswordByToken: () => resetPasswordByToken,
  setResetPasswordToken: () => setResetPasswordToken,
  setupEmailVerification: () => setupEmailVerification,
  verifyEmailByToken: () => verifyEmailByToken,
  updateUserName: () => updateUserName,
  updateUserSettings: () => updateUserSettings,
  setupTwoFactor: () => setupTwoFactor,
  enableTwoFactor: () => enableTwoFactor,
  disableTwoFactor: () => disableTwoFactor,
  verifyLoginTwoFactor: () => verifyLoginTwoFactor
});
module.exports = __toCommonJS(UserDao_exports);
var import_models = require("../models/index.js");
var import_mailer = require("../../helpers/mailer.js");
var import_bcrypt = __toESM(require("bcrypt"));
var import_sequelize = require("sequelize");
var import_crypto = __toESM(require("crypto"));
const parseUser = (user) => {
  if (!user) return null;
  const plainUser = user.get({ plain: true });
  delete plainUser.password;
  delete plainUser.resetPasswordToken;
  delete plainUser.resetPasswordExpires;
  delete plainUser.emailVerificationToken;
  delete plainUser.emailVerificationExpires;
  delete plainUser.twoFactorSecret;
  delete plainUser.recoveryCodes;
  if (typeof plainUser.settings === "string") {
    try {
      plainUser.settings = JSON.parse(plainUser.settings);
    } catch (e) {
      plainUser.settings = { commitNotifications: true, mentionNotifications: true };
    }
  }
  return plainUser;
};
const login = async (email, pass) => {
  const user = await import_models.User.findOne({ where: { email } });
  if (user && await user.validPassword(pass)) {
    return parseUser(user);
  }
  return null;
};
const findOrCreateGoogleUser = async (profile) => {
  const { id: googleId, displayName, emails } = profile;
  const email = emails[0].value;
  let user = await import_models.User.findOne({ where: { googleId } });
  if (user) {
    return parseUser(user);
  }
  user = await import_models.User.findOne({ where: { email } });
  // Link the Google account to an existing email ONLY when Google verified that email,
  // otherwise anyone could claim another user's account via an unverified OAuth email.
  const emailVerified = profile._json && profile._json.email_verified === true;
  if (user && emailVerified) {
    user.googleId = googleId;
    user.emailVerified = true;
    await user.save();
    return parseUser(user);
  }
  if (user && !emailVerified) {
    throw new Error("This email is already registered. Log in with your password or verify the email on Google first.");
  }
  const nameParts = displayName.split(" ");
  const avatarInitials = nameParts.length > 1 ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase() : displayName.substring(0, 2).toUpperCase();
  const newUser = await import_models.User.create({
    id: `user-${Date.now()}`,
    googleId,
    name: displayName,
    email,
    avatarInitials,
    referralCode: await generateReferralCode(),
    emailVerified: true,
    settings: { commitNotifications: true, mentionNotifications: true }
  });
  return parseUser(newUser);
};
// Gli utenti esistenti prima della feature referral hanno referralCode NULL: lo generiamo al primo accesso.
const ensureReferralCode = async (userInstance) => {
  if (userInstance.referralCode) return userInstance.referralCode;
  const code = await generateReferralCode();
  await import_models.User.update({ referralCode: code }, { where: { id: userInstance.id } });
  return code;
};
const getUserById = async (userId) => {
  const user = await import_models.User.findByPk(userId);
  if (user) await ensureReferralCode(user);
  return parseUser(user);
};
const getAllUsers = async () => {
  const users = await import_models.User.findAll({
    attributes: { exclude: ["password", "resetPasswordToken", "resetPasswordExpires"] }
  });
  return users.map((u) => parseUser(u));
};
// Solo l'utente stesso + gli utenti che condividono almeno un progetto con lui (per la UI team).
// Niente email/googleId/referralCode di estranei.
const getAllUsersForMember = async (requesterId) => {
  const myMemberships = await import_models.TeamMembership.findAll({ where: { userId: requesterId } });
  const projectIds = myMemberships.map((m) => m.projectId);
  const ids = new Set([requesterId]);
  if (projectIds.length) {
    const coMemberships = await import_models.TeamMembership.findAll({ where: { projectId: { [import_sequelize.Op.in]: projectIds } } });
    for (const m of coMemberships) ids.add(m.userId);
  }
  const users = await import_models.User.findAll({
    where: { id: { [import_sequelize.Op.in]: [...ids] } },
    attributes: { exclude: ["password", "resetPasswordToken", "resetPasswordExpires", "googleId", "referralCode"] }
  });
  return users.map((u) => parseUser(u));
};
const findUserByEmail = async (email) => {
  return await import_models.User.findOne({ where: { email } });
};
const generateReferralCode = async () => {
  for (let i = 0; i < 5; i++) {
    const code = `tnt_ref_${import_crypto.default.randomBytes(5).toString("hex")}`;
    if (!(await import_models.User.findOne({ where: { referralCode: code } }))) return code;
  }
  throw new Error("Could not generate a unique referral code.");
};
const findUserByReferralCode = async (code) => {
  if (!code || typeof code !== "string") return null;
  return await import_models.User.findOne({ where: { referralCode: code.trim() } });
};
// Email mascherata per la dashboard referral: m***@domain.tld
const maskEmail = (email) => {
  const [local, domain] = String(email).split("@");
  return `${local[0] || "?"}***@${domain || ""}`;
};
const getReferralsForUser = async (userId) => {
  const me = await import_models.User.findByPk(userId);
  if (!me) return { code: null, count: 0, referrals: [] };
  const referred = await import_models.User.findAll({
    where: { referredBy: userId },
    attributes: ["email", "referredAt"]
  });
  return {
    code: await ensureReferralCode(me),
    count: referred.length,
    referrals: referred.map((u) => ({ email: maskEmail(u.email), referredAt: u.referredAt }))
  };
};
const registerUser = async (name, email, password, refCode) => {
  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }
  const nameParts = name.split(" ");
  const avatarInitials = nameParts.length > 1 ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase() : name.substring(0, 2).toUpperCase();
  const referrer = refCode ? await findUserByReferralCode(refCode) : null;
  const newUser = await import_models.User.create({
    id: `user-${Date.now()}`,
    name,
    email,
    password,
    avatarInitials,
    referralCode: await generateReferralCode(),
    referredBy: referrer ? referrer.id : null,
    referredAt: referrer ? /* @__PURE__ */ new Date() : null,
    // Senza mailer configurato (dev/staging) l'account e' subito verificato; in prod serve il click sul link.
    emailVerified: !import_mailer.isEmailEnabled(),
    settings: { commitNotifications: true, mentionNotifications: true }
  });
  const pendingInvitations = await import_models.Invitation.findAll({ where: { email: newUser.email } });
  if (pendingInvitations.length > 0) {
    for (const invitation of pendingInvitations) {
      await import_models.TeamMembership.create({
        projectId: invitation.projectId,
        userId: newUser.id,
        role: invitation.role,
        languages: invitation.languages
      });
      await invitation.destroy();
    }
  }
  return parseUser(newUser);
};
const updateUserName = async (userId, newName) => {
  const user = await import_models.User.findByPk(userId);
  if (user) {
    user.name = newName;
    const nameParts = newName.split(" ");
    user.avatarInitials = nameParts.length > 1 ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`.toUpperCase() : newName.substring(0, 2).toUpperCase();
    await user.save();
    return parseUser(user);
  }
  return null;
};
// Allowlist delle chiavi settings modificabili via API (niente mass assignment di req.body).
const ALLOWED_SETTINGS = ["commitNotifications", "mentionNotifications"];
const updateUserSettings = async (userId, settings) => {
  const user = await import_models.User.findByPk(userId);
  if (user) {
    const clean = {};
    for (const k of ALLOWED_SETTINGS) {
      if (settings && Object.prototype.hasOwnProperty.call(settings, k)) clean[k] = Boolean(settings[k]);
    }
    user.settings = { ...user.settings, ...clean };
    await user.save();
    return parseUser(user);
  }
  return null;
};
const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await import_models.User.findByPk(userId);
  if (!user) {
    return { success: false, message: "User not found." };
  }
  if (!user.password) {
    return { success: false, message: "Cannot change password for an account created with Google Sign-In." };
  }
  const isMatch = await user.validPassword(currentPassword);
  if (!isMatch) {
    return { success: false, message: "Current password is incorrect." };
  }
  user.password = newPassword;
  await user.save();
  return { success: true, message: "Password updated successfully." };
};
const setResetPasswordToken = async (email) => {
  const user = await import_models.User.findOne({ where: { email } });
  if (!user) {
    return null;
  }
  const token = import_crypto.default.randomBytes(20).toString("hex");
  user.resetPasswordToken = token;
  user.resetPasswordExpires = Date.now() + 36e5;
  await user.save();
  return token;
};
const resetPasswordByToken = async (token, newPassword) => {
  const user = await import_models.User.findOne({
    where: {
      resetPasswordToken: token,
      resetPasswordExpires: { [import_sequelize.Op.gt]: Date.now() }
    }
  });
  if (!user) {
    throw new Error("Password reset token is invalid or has expired.");
  }
  user.password = newPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();
  return parseUser(user);
};
// --- Verifica email ---
const EMAIL_VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

// Chiamata dopo la registrazione: senza mailer (dev/staging) il flag resta true (gia' impostato in registerUser);
// in prod genera il token monouso da mettere nel link della mail.
const setupEmailVerification = async (userId) => {
  if (!import_mailer.isEmailEnabled()) return { required: false, token: null };
  const token = await createEmailVerificationToken(userId);
  return { required: true, token };
};

const createEmailVerificationToken = async (userId) => {
  const token = import_crypto.default.randomBytes(20).toString("hex");
  await import_models.User.update(
    { emailVerificationToken: token, emailVerificationExpires: Date.now() + EMAIL_VERIFICATION_TTL_MS },
    { where: { id: userId } }
  );
  return token;
};

const verifyEmailByToken = async (token) => {
  if (!token || typeof token !== "string") return null;
  const user = await import_models.User.findOne({
    where: {
      emailVerificationToken: token,
      emailVerificationExpires: { [import_sequelize.Op.gt]: Date.now() }
    }
  });
  if (!user) return null;
  user.emailVerified = true;
  user.emailVerificationToken = null;
  user.emailVerificationExpires = null;
  await user.save();
  return parseUser(user);
};

const getNotificationsForUser = async (userId) => {
  const notifications = await import_models.Notification.findAll({
    where: { recipientId: userId },
    include: [{
      model: import_models.Comment,
      include: [{
        model: import_models.User,
        as: "author",
        attributes: ["id", "name", "avatarInitials"]
      }]
    }],
    order: [["createdAt", "DESC"]]
  });
  return notifications.map((n) => {
    const plain = n.get({ plain: true });
    if (plain.Comment) {
      plain.comment = plain.Comment;
      plain.projectId = plain.Comment.projectId;
      plain.termId = plain.Comment.termId;
      plain.branchName = plain.Comment.branchName;
      delete plain.Comment;
    }
    return plain;
  });
};
const markNotificationsAsRead = async (userId, notificationIds) => {
  await import_models.Notification.update(
    { read: true },
    { where: { recipientId: userId, id: { [import_sequelize.Op.in]: notificationIds } } }
  );
};

// --- 2FA TOTP ---
var import_totp = require("../../helpers/totp.js");

// Genera un nuovo secret (fase di setup, enabled resta false) e ritorna secret + URL otpauth:// per il QR.
const setupTwoFactor = async (userId) => {
  const user = await import_models.User.findByPk(userId);
  if (!user) return null;
  if (user.twoFactorEnabled) return { alreadyEnabled: true };
  const secret = import_totp.generateSecret();
  user.twoFactorSecret = secret;
  await user.save();
  return { secret, otpauthUrl: import_totp.otpauthUrl(secret, user.email) };
};

// Abilita il 2FA se il codice TOTP e' valido; genera e ritorna i recovery codes (mostrati una sola volta).
const enableTwoFactor = async (userId, code) => {
  const user = await import_models.User.findByPk(userId);
  if (!user || !user.twoFactorSecret) return { error: "setup_required" };
  if (user.twoFactorEnabled) return { alreadyEnabled: true };
  if (!import_totp.verifyTotp(user.twoFactorSecret, code)) return { error: "invalid_code" };
  const { codes, hashes } = import_totp.generateRecoveryCodes();
  user.twoFactorEnabled = true;
  user.recoveryCodes = JSON.stringify(hashes);
  await user.save();
  return { recoveryCodes: codes };
};

const disableTwoFactor = async (userId, code) => {
  const user = await import_models.User.findByPk(userId);
  if (!user || !user.twoFactorEnabled) return { error: "not_enabled" };
  const res = import_totp.verifyTwoFactor(user, code);
  if (!res) return { error: "invalid_code" };
  user.twoFactorEnabled = false;
  user.twoFactorSecret = null;
  user.recoveryCodes = null;
  await user.save();
  return { ok: true };
};

// Check al login: true = ok, "recovery" = recovery code consumato (salvato), false = codice errato.
const verifyLoginTwoFactor = async (userId, code) => {
  const user = await import_models.User.findByPk(userId);
  const originalRecoveryCodes = user ? user.recoveryCodes : null;
  const res = import_totp.verifyTwoFactor(user, code);
  if (res === "recovery") {
    // Consumo atomico del recovery code: l'UPDATE riesce solo se recoveryCodes e' ancora il valore
    // letto all'inizio (se un'altra richiesta concorrente l'ha gia' usato, la where non matche e falliamo).
    const [affected] = await import_models.User.update(
      { recoveryCodes: user.recoveryCodes },
      { where: { id: userId, recoveryCodes: originalRecoveryCodes } }
    );
    if (affected !== 1) return false;
  }
  return res;
};
