const router = require("express").Router();
const { randomBytes, createHash } = require("node:crypto");
const { rateLimit } = require("../middleware/auth");
const { escapeHtml } = require("../helpers/mailer");
const UserDao = require("../database/dao/UserDao");

const redirect = "https://chatgpt.com/connector/oauth/8qw1vbkY89-u";
const issuer = process.env.FRONTEND_URL?.includes("staging-localizationpro")
  ? "https://staging-localizationpro-api.tnl.one" : "https://localizationpro-api.tnl.one";
const resource = issuer + "/api/v1/mcp/chatgpt";
const metadata = "/.well-known/oauth-protected-resource/api/v1/mcp/chatgpt";
const random = () => randomBytes(32).toString("base64url");
const hash = value => createHash("sha256").update(value).digest("base64url");

router.get(metadata, (req, res) => res.json({ resource, authorization_servers: [issuer] }));
router.get("/.well-known/oauth-authorization-server", (req, res) => res.json({
  issuer, authorization_endpoint: issuer + "/oauth/authorize", token_endpoint: issuer + "/oauth/token",
  response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"],
  code_challenge_methods_supported: ["S256"], token_endpoint_auth_methods_supported: ["none"]
}));

// Use the session store's expiry cleanup. Separate keys by grant type and fit its 36-character sid.
const sid = (type, token) => type + ":" + hash(token).slice(0, 32);
async function issue(req, type, seconds, data) {
  const token = random();
  await req.sessionStore.set(sid(type, token), { ...data, cookie: { expires: new Date(Date.now() + seconds * 1000) } });
  return token;
}

async function lookup(req, type, token) {
  if (typeof token !== "string" || !/^[\w-]{43}$/.test(token)) return;
  const key = sid(type, token);
  const grant = await req.sessionStore.get(key);
  if (grant && Date.parse(grant.cookie.expires) > Date.now()) return { key, grant };
}

router.use("/oauth", (req, res, next) => {
  res.set({ "Cache-Control": "no-store", "Referrer-Policy": "same-origin",
    "Content-Security-Policy": "default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'" });
  next();
});

router.get("/oauth/login.js", (req, res) => res.type("js").send(`
  document.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    const response = await fetch("/api/v1/auth/login", {
      method: "POST", body: new URLSearchParams(new FormData(event.target))
    });
    if (response.ok) location.reload();
    else document.querySelector("output").textContent = (await response.json()).message || "Sign-in failed";
  };
`));

router.get("/oauth/authorize", rateLimit(60, 60000), (req, res) => {
  const q = req.query;
  if (q.client_id !== "chatgpt" || q.redirect_uri !== redirect || q.response_type !== "code" ||
      q.code_challenge_method !== "S256" || typeof q.code_challenge !== "string" || !/^[\w-]{43}$/.test(q.code_challenge) ||
      typeof q.state !== "string" || !q.state || (q.resource && q.resource !== resource)) {
    return res.status(400).json({ error: "invalid_request" });
  }
  const nonce = random();
  if (req.isAuthenticated()) req.session.chatgpt = {
    nonce, challenge: q.code_challenge, state: q.state, expires: Date.now() + 300000
  };
  res.send(`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Connect LocalizationPro</title><style>body{font:17px/1.5 system-ui;color:#17233c;max-width:26rem;margin:10vh auto;padding:20px}
    input,button{box-sizing:border-box;width:100%;padding:12px;margin:6px 0 16px;font:inherit;border:1px solid #8794ad;border-radius:8px}
    button{cursor:pointer;background:#2546bb;color:white}button:last-child{background:white;color:#243254}output{color:#a12032}</style>
    <strong>TnT · LocalizationPro</strong><h1>Connect to ChatGPT</h1>
    ${req.isAuthenticated() ? `<p>Signed in as <b>${escapeHtml(req.user.email)}</b></p>
      <p>Allow ChatGPT to read projects, team roles, translations and history, edit translations, add terms, create branches and commit changes across your projects within your existing permissions?</p>
      <p>Access renews for up to 30 days. Disconnect in ChatGPT to stop using this connection.</p>
      <form method="post" action="/oauth/authorize"><input type="hidden" name="nonce" value="${nonce}">
      <button name="choice" value="allow">Allow access</button><button name="choice" value="deny">Cancel</button></form>`
    : `<p>Sign in to review permissions.</p><form method="post">
      <label>Email<input type="email" name="email" autocomplete="username" required></label>
      <label>Password<input type="password" name="pass" autocomplete="current-password" required></label>
      <label>Two-factor code (if enabled)<input name="otp" autocomplete="one-time-code"></label>
      <button>Sign in</button><output></output></form><script src="/oauth/login.js"></script>`}`);
});

router.post("/oauth/authorize", async (req, res, next) => {
  const pending = req.session.chatgpt;
  if (!req.isAuthenticated() || !pending || pending.expires <= Date.now() || pending.nonce !== req.body.nonce ||
      req.headers.origin !== issuer) return res.sendStatus(403);
  delete req.session.chatgpt;
  try {
    const url = new URL(redirect);
    url.searchParams.set("state", pending.state);
    if (req.body.choice === "allow") {
      const code = await issue(req, "c", 90, { userId: req.user.id, challenge: pending.challenge });
      url.searchParams.set("code", code);
    } else url.searchParams.set("error", "access_denied");
    res.redirect(303, url.href);
  } catch (err) { next(err); }
});

router.post("/oauth/token", rateLimit(120, 60000), async (req, res, next) => {
  const b = req.body;
  const refresh = b.grant_type === "refresh_token";
  if (b.client_id !== "chatgpt" || (b.resource && b.resource !== resource) ||
      (!refresh && (b.grant_type !== "authorization_code" || b.redirect_uri !== redirect ||
       typeof b.code_verifier !== "string" || !/^[\w.~-]{43,128}$/.test(b.code_verifier)))) {
    return res.status(400).json({ error: "invalid_request" });
  }
  try {
    const entry = await lookup(req, refresh ? "r" : "c", refresh ? b.refresh_token : b.code);
    // Atomic consumption also prevents two concurrent exchanges of the same grant.
    if (!entry || (!refresh && entry.grant.challenge !== hash(b.code_verifier)) ||
        !await req.sessionStore.sessionModel.destroy({ where: { sid: entry.key } })) {
      return res.status(400).json({ error: "invalid_grant" });
    }
    const { userId, until = Date.now() + 30 * 86400000 } = entry.grant;
    const expires_in = Math.min(3600, Math.floor((until - Date.now()) / 1000));
    if (expires_in < 1) return res.status(400).json({ error: "invalid_grant" });
    res.json({ token_type: "Bearer", expires_in,
      access_token: await issue(req, "a", expires_in, { userId }),
      refresh_token: await issue(req, "r", (until - Date.now()) / 1000, { userId, until }) });
  } catch (err) { next(err); }
});

async function bearer(req, res, next) {
  try {
    const entry = await lookup(req, "a", /^Bearer (\S+)$/i.exec(req.headers.authorization)?.[1]);
    const user = entry && await UserDao.getUserById(entry.grant.userId);
    if (!user?.emailVerified) {
      res.set("WWW-Authenticate", `Bearer resource_metadata="${issuer}${metadata}"`);
      return res.status(401).json({ error: "invalid_token" });
    }
    req.user = user;
    next();
  } catch (err) { next(err); }
}

module.exports = { router, bearer };
