const crypto = require("crypto");
const models = require("../models/index.js");

const SupportTicket = models.SupportTicket;

const newId = () => `st-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

const createTicket = async (userId, issueId, summary) => {
  return SupportTicket.create({ id: newId(), userId, issueId, summary: summary.slice(0, 500) });
};

const listByUser = async (userId) => {
  return SupportTicket.findAll({ where: { userId }, order: [["createdAt", "DESC"]] });
};

// Ritorna il ticket solo se appartiene all'utente:usato come guard sugli endpoint per-issue.
const findOwned = async (userId, issueId) => {
  return SupportTicket.findOne({ where: { userId, issueId } });
};

module.exports = { createTicket, listByUser, findOwned };
