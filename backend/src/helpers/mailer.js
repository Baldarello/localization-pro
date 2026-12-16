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
var mailer_exports = {};
__export(mailer_exports, {
  escapeHtml: () => escapeHtml,
  default: () => mailer_default,
  isEmailEnabled: () => isEmailEnabled,
  sendEmail: () => sendEmail,
  sendVerificationEmail: () => sendVerificationEmail
});
module.exports = __toCommonJS(mailer_exports);
var import_nodemailer = __toESM(require("nodemailer"));
var import_logger = __toESM(require("./logger.js"));
let transporter;
if (process.env.EMAIL_ENABLED === "true") {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    import_logger.default.warn("Email is enabled, but SMTP configuration is incomplete. Emails will not be sent.");
  } else {
    transporter = import_nodemailer.default.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || "587", 10),
      secure: process.env.EMAIL_SECURE === "true",
      // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    transporter.verify((error, success) => {
      if (error) {
        import_logger.default.error("Error with email transporter configuration:", error);
      } else {
        import_logger.default.info("Email transporter is configured and ready to send messages.");
      }
    });
  }
} else {
  import_logger.default.info('Email sending is disabled (EMAIL_ENABLED is not "true").');
}
const escapeHtml = (str) => String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const sendEmail = async (to, subject, html) => {
  if (!transporter) {
    import_logger.default.info(`Email not sent to ${to} (subject: ${subject}) because email sending is disabled or not configured.`);
    return;
  }
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html
  };
  try {
    const info = await transporter.sendMail(mailOptions);
    import_logger.default.info(`Email sent to ${to}: ${info.messageId}`);
  } catch (error) {
    import_logger.default.error(`Failed to send email to ${to}:`, error);
  }
};
const isEmailEnabled = () => !!transporter;
// Mail di verifica indirizzo alla registrazione: link valido 24h. Con mailer disabilitato (dev/staging) non viene mai chiamata.
const sendVerificationEmail = async (user, token) => {
  const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
  const verifyUrl = `${baseUrl}/verify-email?token=${token}`;
  const subject = "Verify your email address for TnT";
  const html = `<p>Hi ${escapeHtml(user.name)},</p>
                <p>Thanks for signing up! Please confirm your email address by clicking the link below. The link is valid for 24 hours:</p>
                <p><a href="${verifyUrl}">${verifyUrl}</a></p>
                <p>If you did not create an account, you can ignore this email.</p>`;
  await sendEmail(user.email, subject, html);
};
var mailer_default = { sendEmail, sendVerificationEmail, isEmailEnabled };
