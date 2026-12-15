// Associa il branch di contribuzione al suo utente: Branches.contributorId (translator su progetti
// pubblici scrive solo sul branch con contributorId = proprio user id, a prescindere dal nome branch).
const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  await queryInterface.addColumn("Branches", "contributorId", {
    type: DataTypes.STRING,
    allowNull: true
  });
  await queryInterface.addIndex("Branches", ["contributorId"], { name: "branches_contributor_id" });
}

async function down(queryInterface) {
  await queryInterface.removeIndex("Branches", "branches_contributor_id");
  await queryInterface.removeColumn("Branches", "contributorId");
}

module.exports = { up, down };
