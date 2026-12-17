// Tabella di collegamento tra utenti LocalizationPro e ticket YouTrack (LOC):
// permette di mostrare a ogni utente solo i propri ticket e i relativi commenti.
const { DataTypes } = require("sequelize");

async function up(queryInterface) {
  await queryInterface.createTable("SupportTickets", {
    id: { type: DataTypes.STRING, primaryKey: true },
    userId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: { model: "Users", key: "id" },
      onDelete: "CASCADE"
    },
    // idReadable YouTrack, es. "LOC-3"
    issueId: { type: DataTypes.STRING, allowNull: false },
    summary: { type: DataTypes.STRING(500), allowNull: false },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false }
  });
  await queryInterface.addIndex("SupportTickets", ["userId"], { name: "support_tickets_user_id" });
  await queryInterface.addIndex("SupportTickets", ["issueId"], { unique: true, name: "support_tickets_issue_id_unique" });
}

async function down(queryInterface) {
  await queryInterface.dropTable("SupportTickets");
}

module.exports = { up, down };
