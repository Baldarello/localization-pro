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
var ApiKey_exports = {};
__export(ApiKey_exports, {
  default: () => ApiKey_default
});
module.exports = __toCommonJS(ApiKey_exports);
var import_sequelize = require("sequelize");
var import_Sequelize = __toESM(require("../Sequelize.js"));
var import_constants = require("../../constants.js");
class ApiKey extends import_sequelize.Model {
}
ApiKey.init({
  id: {
    type: import_sequelize.DataTypes.STRING,
    primaryKey: true
  },
  name: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false
  },
  permissions: {
    type: import_sequelize.DataTypes.ENUM(...Object.values(import_constants.ApiKeyPermissions)),
    allowNull: false
  },
  keyPrefix: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  secretHash: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false
  },
  lastUsedAt: {
    type: import_sequelize.DataTypes.DATE,
    allowNull: true
  },
  createdById: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false,
    references: { model: "Users", key: "id" },
    onDelete: "CASCADE"
  }
  // projectId is added via associations
}, {
  sequelize: import_Sequelize.default,
  modelName: "ApiKey",
  timestamps: true
  // createdAt, updatedAt
});
var ApiKey_default = ApiKey;
