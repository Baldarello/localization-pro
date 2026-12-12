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
var Sequelize_exports = {};
__export(Sequelize_exports, {
  default: () => Sequelize_default
});
module.exports = __toCommonJS(Sequelize_exports);
var import_sequelize = require("sequelize");
var import_path = __toESM(require("path"));
var import_logger = __toESM(require("../helpers/logger.js"));
var import_config = __toESM(require("./config/config.js"));
const env = process.env.NODE_ENV || "development";
const envConfig = import_config.default[env];
if (!envConfig) {
  import_logger.default.error(`Database configuration not found for environment: ${env}`);
  process.exit(1);
}
const sequelizeConfig = JSON.parse(JSON.stringify(envConfig));
if (sequelizeConfig.dialect === "sqlite") {
  sequelizeConfig.storage = import_path.default.join(__dirname, "..", "..", sequelizeConfig.storage);
}
const sequelize = new import_sequelize.Sequelize(sequelizeConfig);
var Sequelize_default = sequelize;
