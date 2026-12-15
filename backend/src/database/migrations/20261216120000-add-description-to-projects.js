// Aggiunge una descrizione pubblica opzionale ai progetti (visibile in /explore e /contribute/:id).
const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  await queryInterface.addColumn("Projects", "description", {
    type: DataTypes.TEXT,
    allowNull: true
  });
}

async function down(queryInterface) {
  await queryInterface.removeColumn("Projects", "description");
}

module.exports = { up, down };
