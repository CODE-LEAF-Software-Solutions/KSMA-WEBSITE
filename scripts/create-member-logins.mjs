// Creates login accounts for all active members who do not have one yet.
// Default password formula: first 3 letters/digits of registered name (lowercased) + last 4 digits of phone.
// Usage:
//   node scripts/create-member-logins.mjs --dry-run
//   node scripts/create-member-logins.mjs --local
//   node scripts/create-member-logins.mjs --remote
import { execFileSync } from "node:child_process";
import { pbkdf2 as pbkdf2Cb, randomBytes, randomUUID } from "node:crypto";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { formulaPassword } from "../shared/roster.js";

const pbkdf2 = promisify(pbkdf2Cb);
const isRemote = process.argv.includes("--remote");
const dryRun = process.argv.includes("--dry-run");
const forceChange = process.argv.includes("--force-change") ? 1 : 0;
const targetFlag = isRemote ? "--remote" : "--local";

export { formulaPassword };

async function passwordHash(pw) {
  const salt = randomBytes(16);
  const derived = await pbkdf2(pw, salt, 100000, 32, "sha256");
  return `pbkdf2$100000$${salt.toString("hex")}$${derived.toString("hex")}`;
}

const wranglerBin = join(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

function queryD1(sql) {
  const raw = execFileSync(
    process.execPath,
    [wranglerBin, "d1", "execute", "ksma-members", targetFlag, "--json", "--command", sql],
    { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 }
  );
  const start = raw.indexOf("[");
  const jsonText = start >= 0 ? raw.slice(start) : raw;
  const parsed = JSON.parse(jsonText);
  const first = Array.isArray(parsed) ? parsed[0] : parsed;
  return first?.results || [];
}

const sqlLit = (v) =>
  v == null ? "NULL" : `'${String(v).replaceAll("'", "''").replaceAll("\0", "")}'`;

const members = queryD1(
  "SELECT id, ksma_no, full_name, phone, phone_normalized, district, meghala FROM members WHERE status='active' ORDER BY full_name"
);
const accounts = queryD1("SELECT member_id, login_id FROM accounts");

const phoneCounts = new Map();
for (const m of members) {
  if (m.phone_normalized) {
    phoneCounts.set(m.phone_normalized, (phoneCounts.get(m.phone_normalized) || 0) + 1);
  }
}

const hasAccount = new Set(accounts.map((a) => a.member_id).filter(Boolean));
const takenLogins = new Set(accounts.map((a) => String(a.login_id || "").toUpperCase()));

const toCreate = [];
const skipped = [];

for (const m of members) {
  if (hasAccount.has(m.id)) continue;
  const phone = String(m.phone_normalized || "").replace(/\D/g, "");
  const phoneUnique = phone.length === 10 && phoneCounts.get(phone) === 1;
  const ksma = String(m.ksma_no || "").toUpperCase().replace(/\s+/g, "");

  let loginId = "";
  if (phoneUnique && !takenLogins.has(phone.toUpperCase())) {
    loginId = phone;
  } else if (ksma && !takenLogins.has(ksma)) {
    loginId = ksma;
  } else {
    skipped.push({ id: m.id, name: m.full_name, reason: "No unique phone or KSMA number" });
    continue;
  }

  takenLogins.add(loginId.toUpperCase());
  const pw = formulaPassword(m.full_name, m.phone);
  toCreate.push({ m, loginId, pw });
}

console.log(
  `Active members: ${members.length}; already have logins: ${hasAccount.size}; to create: ${toCreate.length}; skipped: ${skipped.length}`
);
if (toCreate.length) {
  console.log("Sample logins:");
  for (const s of toCreate.slice(0, 5)) {
    console.log(`  ${s.m.full_name} -> loginId: ${s.loginId}, password: ${s.pw}`);
  }
}
if (skipped.length) {
  console.log("Skipped sample:", skipped.slice(0, 5));
}

if (dryRun || !toCreate.length) process.exit(0);

console.log(`Hashing ${toCreate.length} passwords (PBKDF2-SHA256, 100,000 rounds)...`);
const statements = [];
const CONCURRENCY = 24;
for (let i = 0; i < toCreate.length; i += CONCURRENCY) {
  const chunk = toCreate.slice(i, i + CONCURRENCY);
  const hashes = await Promise.all(chunk.map((item) => passwordHash(item.pw)));
  for (let j = 0; j < chunk.length; j++) {
    const { m, loginId } = chunk[j];
    const hash = hashes[j];
    const id = randomUUID();
    statements.push(
      `INSERT OR IGNORE INTO accounts(id,member_id,login_id,password_hash,role,district,meghala,display_name,must_change_password) VALUES(${sqlLit(id)},${sqlLit(m.id)},${sqlLit(loginId)},${sqlLit(hash)},'member',${sqlLit(m.district)},${sqlLit(m.meghala)},${sqlLit(m.full_name)},${forceChange});`
    );
  }
}

const tempDir = await mkdtemp(join(tmpdir(), "ksma-logins-"));
try {
  const BATCH = 400;
  for (let i = 0, b = 1; i < statements.length; i += BATCH, b++) {
    const file = join(tempDir, `logins-${b}.sql`);
    await writeFile(file, statements.slice(i, i + BATCH).join("\n"), "utf8");
    console.log(`Applying login batch ${b}/${Math.ceil(statements.length / BATCH)}`);
    execFileSync(process.execPath, [wranglerBin, "d1", "execute", "ksma-members", "--file", file, targetFlag], {
      stdio: "inherit",
    });
  }
} finally {
  await rm(tempDir, { recursive: true, force: true });
}
console.log(`Done! Created ${toCreate.length} member login accounts.`);
