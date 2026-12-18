const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const express = require("express");
const session = require("express-session");
const Store = require("connect-session-sequelize")(session.Store);
const db = new (require("sequelize").Sequelize)({dialect:"sqlite",storage:":memory:", logging: false });
const store = new Store({ db });
require("../src/routes/index");
const { router } = require("../src/routes/oauth");
const app = express();
app.use(express.urlencoded({ extended: false }), express.json());
app.use(session({ secret: crypto.randomUUID(), store, saveUninitialized: false, resave: false }));
app.use((req, res, next) => {
  req.isAuthenticated = () => true;
  req.user = { id: "fixture", email: "example@example.org" };
  next();
});
app.use(router);
app.use("/api/v1", require("../src/routes/mcp"));
const server = app.listen(0, "127.0.0.1", async () => {
  try {
    await store.sync();
    const base = "http://127.0.0.1:" + server.address().port;
    const origin = (await (await fetch(base + "/.well-known/oauth-authorization-server")).json()).issuer;
    const code_verifier = crypto.randomBytes(32).toString("base64url");
    const client = { client_id: "chatgpt", redirect_uri: "https://chatgpt.com/connector/oauth/8qw1vbkY89-u" };
    const query = new URLSearchParams({ ...client, state: "test", response_type: "code",
      code_challenge_method: "S256", code_challenge: crypto.createHash("sha256").update(code_verifier).digest("base64url") });
    const path = base + "/oauth/authorize";
    assert.equal((await fetch(path + "?" + query + "&redirect_uri=other")).status, 400);
    const page = await fetch(path + "?" + query);
    assert.equal(page.headers.get("referrer-policy"), "same-origin");
    const cookie = page.headers.get("set-cookie").split(";")[0];
    const nonce = (await page.text()).match(/name="nonce" value="([^"]+)"/)[1];
    const post = (url, params) => fetch(url, { method: "POST", redirect: "manual", headers: { cookie, origin }, body: new URLSearchParams(params) });
    assert.equal((await post(path, { choice: "allow" })).status, 403);
    const callback = new URL((await post(path, { nonce, choice: "allow" })).headers.get("location"));
    assert.equal(callback.searchParams.get("state"), "test");
    const grant = { ...client, code: callback.searchParams.get("code"), grant_type: "authorization_code", code_verifier };
    const exchange = params => post(base + "/oauth/token", params);
    assert.equal((await exchange({ ...grant, code_verifier: "a".repeat(43) })).status, 400);
    const tokens = await (await exchange(grant)).json();
    assert.ok(tokens.access_token);
    assert.equal((await exchange(grant)).status, 400);
    const refresh = { client_id: "chatgpt", grant_type: "refresh_token", refresh_token: tokens.refresh_token };
    assert.deepEqual((await Promise.all([exchange(refresh), exchange(refresh)])).map(r => r.status).sort(), [200, 400]);
    const mcp = token => fetch(base + "/api/v1/mcp/chatgpt", { method: "POST",
      headers: { authorization: "Bearer " + token, accept: "application/json, text/event-stream", "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", method: "tools/list", id: 1 }) });
    assert.equal((await mcp(tokens.refresh_token)).status, 401);
    const entry = await store.sessionModel.findOne({ where: { sid: { [require("sequelize").Op.like]: "a:%" } } });
    assert.equal(JSON.parse(entry.data).userId, "fixture");
    console.log("PKCE, consent, redirect, token isolation and refresh race passed");
  } finally {
    server.close();
    store.stopExpiringSessions();
    await db.close();
  }
});
