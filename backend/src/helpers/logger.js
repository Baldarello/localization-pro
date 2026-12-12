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
var logger_exports = {};
__export(logger_exports, {
  default: () => logger_default
});
module.exports = __toCommonJS(logger_exports);
var import_winston = __toESM(require("winston"));
var import_winston_daily_rotate_file = require("winston-daily-rotate-file");
var import_path = __toESM(require("path"));
var import_fs = __toESM(require("fs"));
const logDir = "logs";
if (!import_fs.default.existsSync(logDir)) {
  import_fs.default.mkdirSync(logDir);
}
const dailyRotateFileTransport = new import_winston.default.transports.DailyRotateFile({
  level: "info",
  dirname: logDir,
  filename: "combined-%DATE%.log",
  datePattern: "YYYY-MM-DD",
  zippedArchive: true,
  maxSize: "20m",
  maxFiles: "14d",
  format: import_winston.default.format.combine(
    import_winston.default.format.timestamp(),
    import_winston.default.format.json()
  )
});
const errorTransport = new import_winston.default.transports.DailyRotateFile({
  level: "error",
  dirname: logDir,
  filename: "error-%DATE%.log",
  datePattern: "YYYY-MM-DD",
  zippedArchive: true,
  maxSize: "20m",
  maxFiles: "30d",
  format: import_winston.default.format.combine(
    import_winston.default.format.timestamp(),
    import_winston.default.format.json()
  )
});
const consoleTransport = new import_winston.default.transports.Console({
  level: "debug",
  handleExceptions: true,
  format: import_winston.default.format.combine(
    import_winston.default.format.colorize(),
    import_winston.default.format.simple()
  )
});
const transports = [
  dailyRotateFileTransport,
  errorTransport,
  consoleTransport
];
const logger = import_winston.default.createLogger({
  transports,
  exitOnError: false
  // do not exit on handled exceptions
});
var logger_default = logger;
