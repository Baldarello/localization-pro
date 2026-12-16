// Aggiunge la verifica email: emailVerified + token monouso con scadenza sugli utenti.
// Additiva: gli account esistenti vengono considered verificati (grandfathering).
const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  await queryInterface.addColumn("Users", "emailVerified", {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  });
  await queryInterface.addColumn("Users", "emailVerificationToken", {
    type: DataTypes.STRING,
    allowNull: true
  });
  await queryInterface.addColumn("Users", "emailVerificationExpires", {
    type: DataTypes.DATE,
    allowNull: true
  });
  // UNIQUE come indice separato: SQLite non permette addColumn UNIQUE.
  await queryInterface.addIndex("Users", ["emailVerificationToken"], { unique: true, name: "users_email_verification_token_unique" });
  // Utenti pre-esistenti: email gia' in uso, niente blocco.
  await queryInterface.sequelize.query("UPDATE `Users` SET `emailVerified` = 1");
}

async function down(queryInterface) {
  await queryInterface.removeIndex("Users", "users_email_verification_token_unique");
  await queryInterface.removeColumn("Users", "emailVerificationToken");
  await queryInterface.removeColumn("Users", "emailVerificationExpires");
  await queryInterface.removeColumn("Users", "emailVerified");
}

module.exports = { up, down };
