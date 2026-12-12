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
var Comment_exports = {};
__export(Comment_exports, {
  default: () => Comment_default
});
module.exports = __toCommonJS(Comment_exports);
var import_sequelize = require("sequelize");
var import_Sequelize = __toESM(require("../Sequelize.js"));
class Comment extends import_sequelize.Model {
}
Comment.init({
  id: {
    type: import_sequelize.DataTypes.STRING,
    primaryKey: true
  },
  content: {
    type: import_sequelize.DataTypes.TEXT,
    allowNull: false
  },
  termId: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false
  },
  branchName: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: false
  },
  parentId: {
    type: import_sequelize.DataTypes.STRING,
    allowNull: true
  }
  // authorId, projectId are added via associations
}, {
  sequelize: import_Sequelize.default,
  modelName: "Comment",
  timestamps: true
  // createdAt, updatedAt
});
var Comment_default = Comment;
