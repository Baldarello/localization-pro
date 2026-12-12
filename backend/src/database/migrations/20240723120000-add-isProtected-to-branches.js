var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var add_isProtected_to_branches_exports = {};
__export(add_isProtected_to_branches_exports, {
  down: () => down,
  up: () => up
});
module.exports = __toCommonJS(add_isProtected_to_branches_exports);
var import_sequelize = require("sequelize");
async function up(queryInterface, Sequelize) {
  await queryInterface.addColumn("Branches", "isProtected", {
    type: import_sequelize.DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  });
}
async function down(queryInterface, Sequelize) {
  await queryInterface.removeColumn("Branches", "isProtected");
}
