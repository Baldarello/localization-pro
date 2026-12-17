// 2FA TOTP: secret base32 (mai exposé via API), flag enabled, recovery codes (hash sha256, monouso).
const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  await queryInterface.addColumn("Users", "twoFactorSecret", { type: DataTypes.STRING, allowNull: true });
  await queryInterface.addColumn("Users", "twoFactorEnabled", {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  });
  await queryInterface.addColumn("Users", "recoveryCodes", { type: DataTypes.TEXT, allowNull: true });
}

async function down(queryInterface) {
  await queryInterface.removeColumn("Users", "recoveryCodes");
  await queryInterface.removeColumn("Users", "twoFactorEnabled");
  await queryInterface.removeColumn("Users", "twoFactorSecret");
}

module.exports = { up, down };
