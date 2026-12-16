#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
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
var import_config = require("dotenv/config");
var import_app = __toESM(require("../app.js"));
var import_http = __toESM(require("http"));
var import_logger = __toESM(require("../src/helpers/logger.js"));
var import_WebSocketServer = require("../src/config/WebSocketServer.js");
var import_models = require("../src/database/models/index.js");
function normalizePort(val) {
  const port2 = parseInt(val, 10);
  if (isNaN(port2)) {
    return val;
  }
  if (port2 >= 0) {
    return port2;
  }
  return false;
}
const port = normalizePort(process.env.PORT || "3001");
import_app.default.set("port", port);
const server = import_http.default.createServer(import_app.default);
function onError(error) {
  if (error.syscall !== "listen") {
    throw error;
  }
  const bind = typeof port === "string" ? "Pipe " + port : "Port " + port;
  switch (error.code) {
    case "EACCES":
      import_logger.default.error(bind + " requires elevated privileges");
      process.exit(1);
      break;
    case "EADDRINUSE":
      import_logger.default.error(bind + " is already in use");
      process.exit(1);
      break;
    default:
      throw error;
  }
}
function onListening() {
  const addr = server.address();
  const bind = typeof addr === "string" ? "pipe " + addr : "port " + addr.port;
  import_logger.default.info("Backend server listening on " + bind);
}
function startServer() {
  try {
    (0, import_WebSocketServer.initializeWebSocketServer)(server);
    server.listen(port);
    server.on("error", onError);
    server.on("listening", onListening);
  } catch (error) {
    import_logger.default.error("Failed to start server:", error);
    process.exit(1);
  }
}
// Progetto pubblico "LocalizationPro" (self) creato idempotente all'avvio, dopo le migrazioni.
require("../src/database/ensureSelfProject.js").ensureSelfProject().catch((err) => import_logger.default.error("Failed to ensure self project:", err));
startServer();
