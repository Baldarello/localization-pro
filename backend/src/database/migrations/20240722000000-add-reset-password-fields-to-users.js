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
var add_reset_password_fields_to_users_exports = {};
__export(add_reset_password_fields_to_users_exports, {
  down: () => down,
  up: () => up
});
module.exports = __toCommonJS(add_reset_password_fields_to_users_exports);
var import_sequelize = require("sequelize");
async function up(queryInterface, Sequelize) {
  const transaction = await queryInterface.sequelize.transaction();
  try {
    const tableDescription = await queryInterface.describeTable("Users", { transaction });
    if (!tableDescription.resetPasswordToken) {
      await queryInterface.addColumn("Users", "resetPasswordToken", {
        type: import_sequelize.DataTypes.STRING,
        allowNull: true,
        unique: true
      }, { transaction });
    }
    if (!tableDescription.resetPasswordExpires) {
      await queryInterface.addColumn("Users", "resetPasswordExpires", {
        type: import_sequelize.DataTypes.DATE,
        allowNull: true
      }, { transaction });
    }
    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}
async function down(queryInterface, Sequelize) {
  const transaction = await queryInterface.sequelize.transaction();
  try {
    const tableDescription = await queryInterface.describeTable("Users", { transaction });
    if (tableDescription.resetPasswordToken) {
      await queryInterface.removeColumn("Users", "resetPasswordToken", { transaction });
    }
    if (tableDescription.resetPasswordExpires) {
      await queryInterface.removeColumn("Users", "resetPasswordExpires", { transaction });
    }
    await transaction.commit();
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
}
