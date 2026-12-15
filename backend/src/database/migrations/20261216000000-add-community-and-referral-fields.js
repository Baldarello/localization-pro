// Aggiunge: visibilita' dei progetti (private/unlisted/public) e campi referral sugli utenti.
// Additiva: i progetti esistenti restano "private", gli utenti esistenti hanno referralCode NULL
// (viene generato al primo login? no: solo in registrazione; i vecchi utenti possono rigenerarlo via DAO se serve).
const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  await queryInterface.addColumn("Projects", "visibility", {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "private"
  });
  await queryInterface.addColumn("Users", "referralCode", {
    type: DataTypes.STRING,
    allowNull: true
  });
  // UNIQUE come indice separato: SQLite non permette addColumn UNIQUE.
  await queryInterface.addIndex("Users", ["referralCode"], { unique: true, name: "users_referral_code_unique" });
  await queryInterface.addColumn("Users", "referredBy", {
    type: DataTypes.STRING,
    allowNull: true
  });
  await queryInterface.addColumn("Users", "referredAt", {
    type: DataTypes.DATE,
    allowNull: true
  });
}

async function down(queryInterface) {
  await queryInterface.removeColumn("Projects", "visibility");
  await queryInterface.removeIndex("Users", "users_referral_code_unique");
  await queryInterface.removeColumn("Users", "referralCode");
  await queryInterface.removeColumn("Users", "referredBy");
  await queryInterface.removeColumn("Users", "referredAt");
}

module.exports = { up, down };
