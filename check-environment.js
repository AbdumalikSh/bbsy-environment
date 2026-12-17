// Checks the Backend Systems hackathon environment from the laptop (not from inside a container):
// Node.js version, PostgreSQL connection and MongoDB connection.
// Usage: npm install && npm run check
// Connection strings can be overridden with DATABASE_URL and MONGODB_URI, for example in a .env file (see .env.example).
import pg from "pg";
import { MongoClient } from "mongodb";

const DATABASE_URL = process.env.DATABASE_URL ?? "postgresql://student:workshop-only@127.0.0.1:55432/workshop";
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://student:workshop-only@127.0.0.1:27028/workshop?authSource=admin";
const TIMEOUT_MS = 5000;

const results = [];
const ok = (name, detail) => results.push({ name, ok: true, detail });
const fail = (name, detail, hint) => results.push({ name, ok: false, detail, hint });

function checkNode() {
  const major = Number(process.versions.node.split(".")[0]);
  if (major === 24) ok("Node.js", `v${process.versions.node}`);
  else if (major > 24) ok("Node.js", `v${process.versions.node} (the hackathon expects v24.x – newer usually works)`);
  else fail("Node.js", `v${process.versions.node}`, "Install Node.js 24 (LTS) from https://nodejs.org and open a new terminal.");
}

async function checkPostgres() {
  const client = new pg.Client({ connectionString: DATABASE_URL, connectionTimeoutMillis: TIMEOUT_MS });
  try {
    await client.connect();
    const { rows } = await client.query("SELECT 1 AS connection_ok, version() AS version");
    ok("PostgreSQL", `connection_ok = ${rows[0].connection_ok}; ${rows[0].version.split(",")[0]}`);
  } catch (error) {
    fail("PostgreSQL", error.message,
      "With Docker: run `docker compose up -d --wait` in this folder and check `docker compose ps`. " +
      "With your own servers: check the connection strings in .env.");
  } finally {
    await client.end().catch(() => {});
  }
}

async function checkMongo() {
  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: TIMEOUT_MS });
  try {
    await client.connect();
    const ping = await client.db("admin").command({ ping: 1 });
    const info = await client.db("admin").command({ buildInfo: 1 });
    ok("MongoDB", `ping ok: ${ping.ok}; MongoDB ${info.version}`);
  } catch (error) {
    fail("MongoDB", error.message,
      "With Docker: run `docker compose up -d --wait` in this folder and check `docker compose ps`. " +
      "With your own servers: check the connection strings in .env.");
  } finally {
    await client.close().catch(() => {});
  }
}

checkNode();
await checkPostgres();
await checkMongo();

for (const r of results) {
  console.log(`${r.ok ? "OK  " : "FAIL"}  ${r.name.padEnd(11)} ${r.detail}`);
  if (!r.ok) console.log(`      -> ${r.hint}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `\n${failed} check(s) failed – fix them before the hackathon.` : "\nEnvironment ready for the hackathon.");
process.exitCode = failed ? 1 : 0;
