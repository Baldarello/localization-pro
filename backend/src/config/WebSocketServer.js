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
var WebSocketServer_exports = {};
__export(WebSocketServer_exports, {
  broadcastBranchUpdate: () => broadcastBranchUpdate,
  broadcastCommentUpdate: () => broadcastCommentUpdate,
  initializeWebSocketServer: () => initializeWebSocketServer,
  sendToUser: () => sendToUser
});
module.exports = __toCommonJS(WebSocketServer_exports);
var import_ws = require("ws");
var import_url = require("url");
var import_logger = __toESM(require("../helpers/logger.js"));
var import_auth = require("../routes/auth.js");
const clients = /* @__PURE__ */ new Map();
let wss;
const initializeWebSocketServer = (server) => {
  wss = new import_ws.WebSocketServer({ noServer: true, maxPayload: 1024 * 1024 });
  server.on("upgrade", (request, socket, head) => {
    let ticket = null;
    try {
      ticket = new import_url.URL(request.url, `http://${request.headers.host || "localhost"}`).searchParams.get("ticket");
    } catch (e) {
      import_logger.default.warn("WebSocket upgrade with unparsable URL/Host header. Destroying socket.");
      socket.destroy();
      return;
    }
    if (!ticket) {
      import_logger.default.warn("WebSocket connection attempt without a ticket. Destroying socket.");
      socket.destroy();
      return;
    }
    const ticketData = import_auth.wsTicketStore.get(ticket);
    import_auth.wsTicketStore.delete(ticket);
    if (!ticketData || Date.now() > ticketData.expires) {
      import_logger.default.warn("WebSocket connection attempt with an invalid or expired ticket. Destroying socket.");
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }
    const userId = ticketData.userId;
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request, userId);
    });
  });
  wss.on("connection", (ws, request, userId) => {
    clients.set(userId, { ws, viewing: null });
    import_logger.default.info(`WebSocket client connected: user ${userId}`);
    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message);
        const clientState = clients.get(userId);
        switch (data.type) {
          case "client_viewing_branch":
            if (clientState && data.payload && data.payload.projectId) {
              // Verifica membership prima di permettere la "subscription" agli eventi del progetto
              const ProjectDao = require("../database/dao/ProjectDao.js");
              const project = await ProjectDao.getProjectById(data.payload.projectId).catch(() => null);
              if (!project || !project.team || !project.team[userId]) {
                import_logger.default.warn(`User ${userId} tried to view project ${data.payload.projectId} without membership. Ignored.`);
                break;
              }
              clientState.viewing = data.payload;
              import_logger.default.info(`User ${userId} is now viewing branch: ${data.payload.branchName}`);
            }
            break;
          case "client_stopped_viewing":
            if (clientState) {
              clientState.viewing = null;
            }
            break;
          case "client_typing_start":
          case "client_typing_stop": {
            // Come client_viewing_branch: membership check prima di fare broadcast sul progetto.
            // Payload senza projectId viene ignorato (altrimenti il broadcast raggiungerebbe i client idle).
            const payload = data.payload;
            if (!payload || !payload.projectId) break;
            const ProjectDao = require("../database/dao/ProjectDao.js");
            const project = await ProjectDao.getProjectById(payload.projectId).catch(() => null);
            if (!project || !project.team || !project.team[userId]) {
              import_logger.default.warn(`User ${userId} tried to send typing event for project ${payload.projectId} without membership. Ignored.`);
              break;
            }
            // userName non e' client-controlled: si usa il nome lato server (niente spoofing del display name).
            const sender = await require("../database/dao/UserDao.js").getUserById(userId).catch(() => null);
            broadcastTypingEvent(userId, { ...payload, userName: (sender && sender.name) || "" }, data.type === "client_typing_start");
            break;
          }
        }
      } catch (error) {
        import_logger.default.error(`Error processing WebSocket message from user ${userId}:`, error);
      }
    });
    ws.on("close", () => {
      const clientState = clients.get(userId);
      if (clientState?.viewing) {
        broadcastTypingEvent(userId, {
          ...clientState.viewing,
          termId: null,
          userName: ""
        }, false);
      }
      clients.delete(userId);
      import_logger.default.info(`WebSocket client disconnected: user ${userId}`);
    });
    ws.on("error", (error) => {
      import_logger.default.error(`WebSocket error for user ${userId}:`, error);
    });
  });
};
const broadcastTypingEvent = (typingUserId, payload, isTyping) => {
  const messageType = isTyping ? "server_user_typing_start" : "server_user_typing_stop";
  const message = JSON.stringify({
    type: messageType,
    userId: typingUserId,
    userName: payload.userName,
    termId: payload.termId
  });
  for (const [userId, client] of clients.entries()) {
    if (userId !== typingUserId && client.viewing?.projectId === payload.projectId && client.viewing?.branchName === payload.branchName) {
      if (client.ws.readyState === client.ws.OPEN) {
        client.ws.send(message);
      }
    }
  }
};
const broadcastBranchUpdate = (projectId, branchName, modifiedByUserId) => {
  const message = JSON.stringify({
    type: "server_branch_updated",
    projectId,
    branchName,
    modifiedBy: modifiedByUserId
  });
  for (const [userId, client] of clients.entries()) {
    if (client.viewing?.projectId === projectId && client.viewing?.branchName === branchName) {
      if (client.ws.readyState === client.ws.OPEN) {
        client.ws.send(message);
        import_logger.default.info(`Broadcasting branch update for ${branchName} to user ${userId}`);
      }
    }
  }
};
const broadcastCommentUpdate = (projectId, branchName, termId, authorId) => {
  const message = JSON.stringify({
    type: "server_new_comment",
    projectId,
    branchName,
    termId,
    authorId
  });
  for (const [userId, client] of clients.entries()) {
    if (userId !== authorId && client.viewing?.projectId === projectId && client.viewing?.branchName === branchName) {
      if (client.ws.readyState === client.ws.OPEN) {
        client.ws.send(message);
      }
    }
  }
};
const sendToUser = (userId, data) => {
  const client = clients.get(userId)?.ws;
  if (client && client.readyState === client.OPEN) {
    client.send(JSON.stringify(data));
    import_logger.default.info(`Sent WebSocket message to user ${userId}`);
  } else {
    import_logger.default.warn(`Could not send WebSocket message to user ${userId}: client not found or not open.`);
  }
};
