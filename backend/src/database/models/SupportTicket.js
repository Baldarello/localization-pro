const { Model, DataTypes } = require("sequelize");
const sequelize = require("../Sequelize.js").default;

class SupportTicket extends Model {}

SupportTicket.init(
  {
    id: { type: DataTypes.STRING, primaryKey: true },
    userId: { type: DataTypes.STRING, allowNull: false },
    // idReadable YouTrack, es. "LOC-3"
    issueId: { type: DataTypes.STRING, allowNull: false },
    summary: { type: DataTypes.STRING(500), allowNull: false }
  },
  { sequelize, modelName: "SupportTicket" }
);

module.exports = SupportTicket;
