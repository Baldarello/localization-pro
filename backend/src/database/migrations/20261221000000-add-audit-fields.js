// Campi audit: createdAt su Users/Branches/TeamMemberships (mancava) e createdById (FK Users)
// su Projects/Branches/TeamMemberships. Gia' coperti ailleurs, non duplicati:
// Commits (timestamp + authorId), Comments (authorId), Invitations (invitedById),
// ApiKeys (createdById), SupportTickets (userId). Notifications: di sistema, nessun creatore.
// createdById nullable: per le righe storiche il creatore non e' ricostruibile (nessun backfill).
// createdAt added nullable + backfill; la presenza su nuove righe e' garantita dal defaultValue
// NOW nei modelli. ATTENZIONE al backfill: va scritta una STRINGA formattata per dialect —
// passare un Date a bulkUpdate lo memorizza su SQLite come intero epoch, che il parse
// DATE di Sequelize non sa rileggere (date.includes is not a function).
const { DataTypes } = require("sequelize");

const CREATED_AT = { type: DataTypes.DATE, allowNull: true };
const CREATED_BY = {
  type: DataTypes.STRING,
  allowNull: true,
  references: { model: "Users", key: "id" },
  onDelete: "SET NULL"
};

const pad = (n, w = 2) => String(n).padStart(w, "0");

function nowString(dialect) {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const hms = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
  // SQLite: il parse DATE di Sequelize accetta 'YYYY-MM-DD HH:mm:ss.SSS' (aggiunge il fuso da solo).
  // MySQL DATETIME: 'YYYY-MM-DD HH:mm:ss' (niente millisecondi, la colonna non ha fsp).
  return dialect === "sqlite" ? `${ymd} ${hms}.${pad(d.getUTCMilliseconds(), 3)}` : `${ymd} ${hms}`;
}

async function up(queryInterface) {
  const dialect = queryInterface.sequelize.getDialect();
  for (const table of ["Users", "Branches", "TeamMemberships"]) {
    await queryInterface.addColumn(table, "createdAt", CREATED_AT);
    await queryInterface.bulkUpdate(table, { createdAt: nowString(dialect) }, { createdAt: null });
  }
  for (const table of ["Projects", "Branches", "TeamMemberships"]) {
    await queryInterface.addColumn(table, "createdById", CREATED_BY);
  }
}

async function down(queryInterface) {
  for (const table of ["Projects", "Branches", "TeamMemberships"]) {
    await queryInterface.removeColumn(table, "createdById");
  }
  for (const table of ["Users", "Branches", "TeamMemberships"]) {
    await queryInterface.removeColumn(table, "createdAt");
  }
}

module.exports = { up, down };
