// Salva il nome del branch personale di contribuzione sul membership, cosi' il guard non dipende
// dal nome utente (che puo' cambiare): contribBranch = "contrib-<nome-al-momento-del-contribute>-<id>".
const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  await queryInterface.addColumn("TeamMemberships", "contribBranch", {
    type: DataTypes.STRING,
    allowNull: true
  });
}

async function down(queryInterface) {
  await queryInterface.removeColumn("TeamMemberships", "contribBranch");
}

module.exports = { up, down };
