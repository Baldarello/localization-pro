// Ops: collega retroattivamente ticket YouTrack esistenti a un utente (tabella SupportTickets).
// Uso: node scripts/link-support-ticket.js <email> <ISSUE-ID> [<ISSUE-ID>...]
const path = require("path");
const { Sequelize, QueryTypes } = require("sequelize");

const [, , email, ...issueIds] = process.argv;
if (!email || issueIds.length === 0) {
  console.error("usage: node scripts/link-support-ticket.js <email> <ISSUE-ID> [<ISSUE-ID>...]");
  process.exit(1);
}

const storage = path.join(__dirname, "..", process.env.DB_STORAGE || "database.sqlite");
const s = new Sequelize({ dialect: "sqlite", storage, logging: false });

(async () => {
  const users = await s.query("SELECT id FROM Users WHERE email = :e", { replacements: { e: email }, type: QueryTypes.SELECT });
  if (!users.length) {
    console.error("user not found:", email);
    process.exit(1);
  }
  const uid = users[0].id;
  for (const issueId of issueIds) {
    await s.query(
      "INSERT INTO SupportTickets (id,userId,issueId,summary,createdAt,updatedAt) SELECT :id,:uid,:iid,:iid,datetime(),datetime() WHERE NOT EXISTS (SELECT 1 FROM SupportTickets WHERE issueId = :iid)",
      { replacements: { id: `st-${Date.now()}-${issueId.toLowerCase()}`, uid, iid: issueId } }
    );
  }
  const rows = await s.query("SELECT issueId, userId FROM SupportTickets", { type: QueryTypes.SELECT });
  console.log("linked. SupportTickets:", JSON.stringify(rows));
  await s.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
