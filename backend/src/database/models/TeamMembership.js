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
var TeamMembership_exports = {};
__export(TeamMembership_exports, {
  default: () => TeamMembership_default
});
module.exports = __toCommonJS(TeamMembership_exports);
var import_sequelize = require("sequelize");
var import_Sequelize = __toESM(require("../Sequelize.js"));
var import_constants = require("../../constants.js");
class TeamMembership extends import_sequelize.Model {
}
TeamMembership.init({
  // id is auto-generated
  // Audit: createdAt esplicito (timestamps false); createdById aggiunto via associations.
  createdAt: {
    type: import_sequelize.DataTypes.DATE,
    allowNull: false,
    defaultValue: import_sequelize.DataTypes.NOW
  },
  role: {
    type: import_sequelize.DataTypes.ENUM(...Object.values(import_constants.UserRole)),
    allowNull: false
  },
  languages: {
    type: import_sequelize.DataTypes.JSON,
    // Array of lang codes
    allowNull: false,
    defaultValue: []
  },
  // Nome del branch personale di contribuzione (translator su progetti pubblici): contrib-<nome>-<id>
  contribBranch: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true
  }
  // projectId and userId are added via associations
}, {
  sequelize: import_Sequelize.default,
  modelName: "TeamMembership",
  timestamps: false
});
var TeamMembership_default = TeamMembership;
