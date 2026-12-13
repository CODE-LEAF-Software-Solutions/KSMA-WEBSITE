// Resolves quarantined real members from the vendor CSV (skipping test rows),
// assigns clean sequential 6-digit KSMA registration numbers (000001..00NNNN) to all members,
// keeps shared-phone accounts.login_id in sync, creates logins for newly added members,
// updates settings.ksma_seq, and exports a full old->new lookup CSV to backups/ksma-renumber-map.csv.
// Usage:
//   node scripts/resolve-and-renumber.mjs --dry-run [--csv "path/to/Vendor Report.csv"]
//   node scripts/resolve-and-renumber.mjs --local   [--csv "path/to/Vendor Report.csv"]
//   node scripts/resolve-and-renumber.mjs --remote  [--csv "path/to/Vendor Report.csv"]
import { execFileSync } from "node:child_process";
import { pbkdf2 as pbkdf2Cb, randomBytes, randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { buildRoster, formulaPassword } from "../shared/roster.js";

const pbkdf2 = promisify(pbkdf2Cb);
const args = process.argv.slice(2);
const hasFlag = (f) => args.includes(f);
const argVal = (f, def) => {
  const i = args.indexOf(f);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const isRemote = hasFlag("--remote");
const dryRun = hasFlag("--dry-run");
const targetFlag = isRemote ? "--remote" : "--local";
const csvPath = resolve(argVal("--csv", "C:/Users/ACER/Downloads/Vendor Report-20261202121928.csv"));
const wranglerBin = join(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

const sqlLit = (v) => (v == null || v === "" ? "NULL" : `'${String(v).replaceAll("'", "''").replaceAll("\0", "")}'`);
const csvCell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;

function queryD1(sql) {
  const raw = execFileSync(
    process.execPath,
    [wranglerBin, "d1", "execute", "ksma-members", targetFlag, "--json", "--command", sql],
    { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 }
  );
  const start = raw.indexOf("[");
  const parsed = JSON.parse(start >= 0 ? raw.slice(start) : raw);
  return (Array.isArray(parsed) ? parsed[0] : parsed)?.results || [];
}

async function passwordHash(pw) {
  const salt = randomBytes(16);
  const derived = await pbkdf2(pw, salt, 100000, 32, "sha256");
  return `pbkdf2$100000$${salt.toString("hex")}$${derived.toString("hex")}`;
}

function numericRank(no) {
  const digits = String(no || "").replace(/\D/g, "");
  return digits ? Number(digits) : 99999999;
}

const isTestRow = (r) => r.name.trim().toLowerCase() === "test" && String(r.no || "") === "111111";

// 1. Inspect CSV conflicts and existing members
const { conflicts } = buildRoster(await readFile(csvPath, "utf8"));
const realConflicts = conflicts.filter((r) => !isTestRow(r));
const skippedTests = conflicts.filter(isTestRow);

const existingMembers = queryD1(
  "SELECT id, ksma_no, full_name, phone, phone_normalized, district, meghala, registered_at, status FROM members"
);
const existingAccounts = queryD1(
  "SELECT id, member_id, login_id, role FROM accounts WHERE role='member'"
);

const normName = (v) => String(v || "").trim().toLowerCase().replace(/\s+/g, " ");
const existingSignature = new Set(
  existingMembers.map((m) => `${normName(m.full_name)}|${m.phone_normalized || ""}|${normName(m.district)}`)
);

const toInsert = realConflicts.filter(
  (r) => !existingSignature.has(`${normName(r.name)}|${r.phoneNormalized || ""}|${normName(r.district)}`)
);

// Combine existing + newly inserted members to compute deterministic 000001..00NNNN numbers
const allMembers = [
  ...existingMembers.map((m) => ({
    id: m.id,
    oldNo: m.ksma_no || "",
    name: m.full_name,
    phone: m.phone || "",
    phoneNormalized: m.phone_normalized || "",
    district: m.district,
    meghala: m.meghala,
    registeredAt: m.registered_at || "",
    status: m.status,
    isNew: false,
  })),
  ...toInsert.map((r) => ({
    id: `v-row-${r.sourceRow}`,
    oldNo: r.no || "",
    name: r.name,
    phone: r.phone || "",
    phoneNormalized: r.phoneNormalized || "",
    district: r.district,
    meghala: r.meghala,
    registeredAt: r.registered || "",
    status: "active",
    isNew: true,
    csvRow: r,
  })),
];

allMembers.sort((a, b) => {
  const da = a.registeredAt || "9999-99-99";
  const db = b.registeredAt || "9999-99-99";
  if (da !== db) return da < db ? -1 : 1;
  const na = numericRank(a.oldNo);
  const nb = numericRank(b.oldNo);
  if (na !== nb) return na - nb;
  const cmp = a.name.localeCompare(b.name, "en", { sensitivity: "base" });
  if (cmp !== 0) return cmp;
  return a.id.localeCompare(b.id);
});

const width = Math.max(6, String(allMembers.length).length);
for (let i = 0; i < allMembers.length; i++) {
  allMembers[i].newNo = String(i + 1).padStart(width, "0");
}

// Track phone counts & logins so shared-phone accounts stay in sync with the new KSMA numbers
const phoneCounts = new Map();
for (const m of allMembers) {
  if (m.phoneNormalized) phoneCounts.set(m.phoneNormalized, (phoneCounts.get(m.phoneNormalized) || 0) + 1);
}

const accountByMemberId = new Map(existingAccounts.map((a) => [a.member_id, a]));
const takenPhoneLogins = new Set();
for (const a of existingAccounts) {
  if (/^\d{10}$/.test(String(a.login_id || ""))) takenPhoneLogins.add(a.login_id);
}

const accountUpdates = [];
const accountsToCreate = [];

for (const m of allMembers) {
  const acc = accountByMemberId.get(m.id);
  if (acc) {
    const isPhoneLogin = /^\d{10}$/.test(acc.login_id) && acc.login_id === m.phoneNormalized;
    if (isPhoneLogin) {
      m.loginId = acc.login_id;
    } else {
      m.loginId = m.newNo;
      if (acc.login_id !== m.newNo) {
        accountUpdates.push({ accountId: acc.id, oldLogin: acc.login_id, newLogin: m.newNo, memberName: m.name });
      }
    }
  } else if (m.status === "active") {
    const phoneUnique = m.phoneNormalized.length === 10 && phoneCounts.get(m.phoneNormalized) === 1;
    let loginId = "";
    if (phoneUnique && !takenPhoneLogins.has(m.phoneNormalized)) {
      loginId = m.phoneNormalized;
      takenPhoneLogins.add(loginId);
    } else {
      loginId = m.newNo;
    }
    m.loginId = loginId;
    accountsToCreate.push({ member: m, loginId, password: formulaPassword(m.name, m.phone) });
  }
}

console.log(`Total members after resolving conflicts: ${allMembers.length}`);
console.log(`  Newly added quarantined real members: ${toInsert.length} (${toInsert.map((r) => `${r.name} [old:${r.no}]`).join(", ")})`);
console.log(`  Skipped test entries: ${skippedTests.length} (${skippedTests.map((r) => r.name).join(", ")})`);
console.log(`  Account login_ids updated (old ksma_no -> new ksma_no): ${accountUpdates.length}`);
console.log(`  New member login accounts to create: ${accountsToCreate.length}`);
console.log("Sample renumbering (first 5 & resolved conflicts):");
for (const m of [...allMembers.slice(0, 5), ...allMembers.filter((x) => x.isNew || ["oo2754", "03394", "0505403"].includes(x.oldNo))]) {
  console.log(`  ${m.oldNo || "(none)"} -> ${m.newNo} | ${m.name} (${m.district}) | login: ${m.loginId}`);
}

if (dryRun) process.exit(0);

const stmts = [];

// Insert newly resolved members
for (const m of allMembers.filter((x) => x.isNew)) {
  const r = m.csvRow;
  const sub = ["active", "due", "expired"].includes(r.subscription) ? r.subscription : r.expiry ? "active" : null;
  stmts.push(
    `INSERT OR IGNORE INTO chapters(level,district,name) VALUES('district',${sqlLit(r.district)},${sqlLit(r.district)});`
  );
  stmts.push(
    `INSERT OR IGNORE INTO chapters(level,district,name,parent_id) VALUES('meghala',${sqlLit(r.district)},${sqlLit(r.meghala)},(SELECT id FROM chapters WHERE level='district' AND district=${sqlLit(r.district)} LIMIT 1));`
  );
  stmts.push(
    `INSERT OR IGNORE INTO members(id,ksma_no,verify_code,full_name,phone,phone_normalized,email,district,meghala,business_address,registered_at,subscription_status,subscription_expiry,status,source) ` +
    `VALUES(${sqlLit(m.id)},NULL,lower(hex(randomblob(6))),${sqlLit(r.name)},${sqlLit(r.phone)},${sqlLit(r.phoneNormalized)},${sqlLit(r.email)},${sqlLit(r.district)},${sqlLit(r.meghala)},${sqlLit(r.address)},${sqlLit(r.registered)},${sqlLit(sub)},${sqlLit(r.expiry)},'active','vendor_csv');`
  );
}

// Mark import_issues resolved
stmts.push("UPDATE import_issues SET resolved=1 WHERE resolved=0;");

// Two-phase update for members.ksma_no so UNIQUE index never collides
for (let i = 0; i < allMembers.length; i++) {
  stmts.push(`UPDATE members SET ksma_no=${sqlLit(`TMP-K-${i + 1}`)} WHERE id=${sqlLit(allMembers[i].id)};`);
}
for (const m of allMembers) {
  stmts.push(`UPDATE members SET ksma_no=${sqlLit(m.newNo)}, updated_at=datetime('now') WHERE id=${sqlLit(m.id)};`);
}

// Two-phase update for shared-phone accounts.login_id
for (let i = 0; i < accountUpdates.length; i++) {
  stmts.push(`UPDATE accounts SET login_id=${sqlLit(`TMP-L-${i + 1}`)} WHERE id=${sqlLit(accountUpdates[i].accountId)};`);
}
for (const u of accountUpdates) {
  stmts.push(`UPDATE accounts SET login_id=${sqlLit(u.newLogin)} WHERE id=${sqlLit(u.accountId)};`);
}

// Create login accounts for newly inserted members
for (const item of accountsToCreate) {
  const hash = await passwordHash(item.password);
  const aid = randomUUID();
  stmts.push(
    `INSERT OR IGNORE INTO accounts(id,member_id,login_id,password_hash,role,district,meghala,display_name,must_change_password) ` +
    `VALUES(${sqlLit(aid)},${sqlLit(item.member.id)},${sqlLit(item.loginId)},${sqlLit(hash)},'member',${sqlLit(item.member.district)},${sqlLit(item.member.meghala)},${sqlLit(item.member.name)},0);`
  );
}

// Advance ksma_seq counter and record audit log
stmts.push(
  `INSERT INTO settings(key,value) VALUES('ksma_seq',${sqlLit(String(allMembers.length))}) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=datetime('now');`
);
stmts.push(
  `INSERT INTO audit_log(actor_account_id,action,object_type,object_id,details_json) VALUES(NULL,'ksma_numbers_standardized','member',NULL,${sqlLit(JSON.stringify({ total: allMembers.length, resolvedAdded: toInsert.length, accountLoginsUpdated: accountUpdates.length }))});`
);

const tempDir = await mkdtemp(join(tmpdir(), "ksma-renumber-"));
try {
  const BATCH = 400;
  for (let i = 0, b = 1; i < stmts.length; i += BATCH, b++) {
    const file = join(tempDir, `renum-${b}.sql`);
    await writeFile(file, stmts.slice(i, i + BATCH).join("\n"), "utf8");
    console.log(`Applying SQL batch ${b}/${Math.ceil(stmts.length / BATCH)}`);
    execFileSync(process.execPath, [wranglerBin, "d1", "execute", "ksma-members", "--file", file, targetFlag], {
      stdio: "inherit",
    });
  }
} finally {
  await rm(tempDir, { recursive: true, force: true });
}

await mkdir("backups", { recursive: true });
const mapCsv = [
  ["New KSMA No", "Old KSMA No", "Member ID", "Full Name", "Phone", "District", "Meghala", "Login ID"].map(csvCell).join(","),
  ...allMembers.map((m) =>
    [m.newNo, m.oldNo, m.id, m.name, m.phone, m.district, m.meghala, m.loginId || ""].map(csvCell).join(",")
  ),
].join("\n");
await writeFile("backups/ksma-renumber-map.csv", mapCsv, "utf8");

console.log(`Done! Standardized ${allMembers.length} KSMA numbers (000001..${allMembers[allMembers.length - 1].newNo}).`);
console.log("Old->New mapping saved to C:\\ksma\\backups\\ksma-renumber-map.csv");
