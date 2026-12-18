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
var app_exports = {};
__export(app_exports, {
  default: () => app_default,
  sessionParser: () => sessionParser
});
module.exports = __toCommonJS(app_exports);
var import_express = __toESM(require("express"));
var import_cors = __toESM(require("cors"));
var import_express_session = __toESM(require("express-session"));
var import_passport = __toESM(require("passport"));
var import_connect_session_sequelize = __toESM(require("connect-session-sequelize"));
var import_Sequelize = __toESM(require("./src/database/Sequelize.js"));
var import_routes = __toESM(require("./src/routes/index.js"));
var import_logger = __toESM(require("./src/helpers/logger.js"));
var import_swagger_ui_express = __toESM(require("swagger-ui-express"));
var import_swagger_jsdoc = __toESM(require("swagger-jsdoc"));
var import_swaggerConfig = __toESM(require("./swaggerConfig.js"));
var import_passport2 = require("./src/config/passport.js");
var import_url = require("url");
const app = (0, import_express.default)();
const swaggerSpec = (0, import_swagger_jsdoc.default)(import_swaggerConfig.default);
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}
const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
// CORS allowlist: solo l'origine del frontend configurato, localhost di sviluppo e i sottodomini *.tnl.one.
// Mai reflect di origini arbitrarie: con credentials:true qualsiasi origine permetterebbe a siti maliziosi di leggere le risposte con la sessione della vittima.
const isAllowedOrigin = (origin) => {
  if (!origin) return true; // richieste same-origin / non-browser (curl, server-to-server)
  try {
    const u = new import_url.URL(origin);
    if (u.origin === frontendUrl) return true;
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1") return true;
    if (u.hostname === "tnl.one" || u.hostname.endsWith(".tnl.one")) return true;
    return false;
  } catch (e) {
    return false;
  }
};
app.use((0, import_cors.default)({
  origin: (origin, callback) => {
    callback(null, isAllowedOrigin(origin));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  // Explicitly allow common methods for pre-flight
  allowedHeaders: [
    // Explicitly allow headers used by the app for pre-flight
    "Content-Type",
    "Authorization",
    "X-User-ID",
    "X-Api-Key-Prefix",
    "access-control-allow-methods",
    "access-control-allow-origin",
    "access-control-allow-headers"
  ]
}));
// CSRF defense-in-depth: le richieste che modificano stato con un header Origin non allowlistato
// vengono rifiutate (il cookie SameSite=lax copre gia' i cross-site, questo blocca anche client furbi).
app.use((req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return next();
  const origin = req.headers.origin;
  if (origin && !isAllowedOrigin(origin)) {
    return res.status(403).json({ message: "Forbidden: origin not allowed" });
  }
  next();
});
app.use(import_express.default.json({ limit: "10mb" }));
app.use(import_express.default.urlencoded({ extended: false, limit: "10mb" }));

// Staging/preview environments must not be indexed by search engines.
if (process.env.NOINDEX === "true") {
  app.use((req, res, next) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    next();
  });
}
let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  if (process.env.NODE_ENV === "production") {
    import_logger.default.error("FATAL ERROR: SESSION_SECRET is not defined in the environment variables. This is required for production.");
    process.exit(1);
  } else {
    sessionSecret = require("crypto").randomBytes(32).toString("hex");
    import_logger.default.warn("**********************************************************************************");
    import_logger.default.warn("WARNING: SESSION_SECRET is not defined. Using a random per-boot secret (sessions reset on restart).");
    import_logger.default.warn("Please set a proper secret in your backend/.env file for production environments.");
    import_logger.default.warn("**********************************************************************************");
  }
}
const getRootDomain = (urlString) => {
  try {
    const hostname = new import_url.URL(urlString).hostname;
    if (hostname === "localhost") {
      return void 0;
    }
    const parts = hostname.split(".");
    if (parts.length >= 2) {
      return "." + parts.slice(-2).join(".");
    }
    return hostname;
  } catch (e) {
    import_logger.default.error(`Could not parse FRONTEND_URL to determine cookie domain: ${urlString}`, e);
    return void 0;
  }
};
const cookieDomain = process.env.NODE_ENV === "production" ? getRootDomain(frontendUrl) : void 0;
if (process.env.NODE_ENV === "production" && cookieDomain) {
  import_logger.default.info(`Session cookies will be scoped to domain: ${cookieDomain}`);
}
const SessionStore = (0, import_connect_session_sequelize.default)(import_express_session.default.Store);
const sessionStore = new SessionStore({
  db: import_Sequelize.default
});
const sessionParser = (0, import_express_session.default)({
  secret: sessionSecret,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  // Don't create session until something stored
  cookie: {
    secure: process.env.NODE_ENV === "production",
    // Use secure cookies in production
    httpOnly: true,
    // Set a maxAge for the cookie to make it persistent.
    // This keeps the user logged in across page reloads and browser sessions.
    maxAge: 7 * 24 * 60 * 60 * 1e3,
    // 7 days in milliseconds
    // SameSite=lax: le richieste same-site (sottodomini tnl.one) continuano a portare il cookie
    // anche via fetch, mentre un sito esterno non puo' farle (CSRF bloccato a livello di cookie).
    sameSite: "lax",
    // Set the domain to allow cookies to be shared across subdomains in production
    domain: cookieDomain
  }
});
sessionStore.sync();
app.use(sessionParser);
app.use(import_passport.default.initialize());
app.use(import_passport.default.session());
app.use((req, res, next) => {
  import_logger.default.info(`Request: ${req.method} ${req.path} - IP: ${req.ip}`);
  next();
});
app.use(require("./src/routes/oauth").router);
app.use("/api-docs", import_swagger_ui_express.default.serve, import_swagger_ui_express.default.setup(swaggerSpec));
app.get("/openapi.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});
app.get("/.well-known/openai-apps-challenge", (req, res) => {
  res.setHeader("Content-Type", "text/plain");
  res.send(process.env.OPENAI_APPS_CHALLENGE || "");
});
app.get("/.well-known/glama.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send({
    $schema: "https://glama.ai/mcp/schemas/connector.json",
    claim: "glama_claim_MhPcav4_kt4wDnuTsW4cHCldNQq_8JI9",
  });
});
app.use("/api/v1", import_routes.default);
app.use((req, res, next) => {
  res.status(404).json({ message: "Not Found" });
});
app.use((err, req, res, next) => {
  if (err.name === "UsageLimitError" || err.name === "ValidationError") {
    import_logger.default.warn(`${err.name} for ${req.user?.id ? `user ${req.user.id}` : `IP ${req.ip}`}: ${err.message}`);
    return res.status(err.status || 400).json({ message: err.message });
  }
  import_logger.default.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  import_logger.default.error(err.stack);
  res.status(500).json({ message: "Internal Server Error" });
});
var app_default = app;
