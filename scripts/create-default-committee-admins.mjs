// Creates default safety committee admin logins for Kerala State, all Districts, and all active Meghalas.
// Each account gets a unique strong random password stored hashed in `accounts` and recorded in
// `default_committee_accounts` (visible ONLY to System Admin and State Admin in the Console).
// Usage:
//   node scripts/create-default-committee-admins.mjs --dry-run [--remote|--local]
//   node scripts/create-default-committee-admins.mjs --remote
//   node scripts/create-default-committee-admins.mjs --local
import { execFileSync } from "node:child_process";
import { pbkdf2 as pbkdf2Cb, randomBytes, randomUUID } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const pbkdf2 = promisify(pbkdf2Cb);
const isRemote = process.argv.includes("--remote");
const dryRun = process.argv.includes("--dry-run");
const targetFlag = isRemote ? "--remote" : "--local";
const wranglerBin = join(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

const DIST_CODE = {
  Thiruvananthapuram: "TVM",
  Kollam: "KLM",
  Pathanamthitta: "PTA",
  Alappuzha: "ALP",
  Kottayam: "KTM",
  Idukki: "IDK",
  Ernakulam: "EKM",
  Thrissur: "TSR",
  Palakkad: "PKD",
  Malappuram: "MLP",
  Kozhikode: "KKD",
  Wayanad: "WYD",
  Kannur: "KNR",
  Kasaragod: "KSD",
};

function queryD1(sql) {
  const raw = execFileSync(
    process.execPath,
    [wranglerBin, "d1", "execute", "ksma-members", targetFlag, "--json", "--command", sql],
    { encoding: "utf8", maxBuffer: 25 * 1024 * 1024 }
  );
  const start = raw.indexOf("[");
  const parsed = JSON.parse(start >= 0 ? raw.slice(start) : raw);
  const first = Array.isArray(parsed) ? parsed[0] : parsed;
  return first?.results || [];
}

function genPassword(length = 12) {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghjkmnpqrstuvwxyz";
  const digits = "23456789";
  const all = upper + lower + digits;
  const pick = (pool) => pool[randomBytes(1)[0] % pool.length];
  const chars = [pick(upper), pick(lower), pick(digits)];
  while (chars.length < length) chars.push(pick(all));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomBytes(1)[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

async function passwordHash(pw) {
  const salt = randomBytes(16);
  const derived = await pbkdf2(pw, salt, 100000, 32, "sha256");
  return `pbkdf2$100000$${salt.toString("hex")}$${derived.toString("hex")}`;
}

const slug = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 16);
const sqlLit = (v) => (v == null ? "NULL" : `'${String(v).replaceAll("'", "''").replaceAll("\0", "")}'`);
const csvCell = (v) => {
  const s = v == null ? "" : String(v);
  return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const chapters = queryD1(
  "SELECT level, district, name FROM chapters WHERE is_active=1 AND level IN ('state','district','meghala') ORDER BY CASE level WHEN 'state' THEN 0 WHEN 'district' THEN 1 ELSE 2 END, district, name"
);
const existingAccounts = new Set(
  queryD1("SELECT login_id FROM accounts").map((r) => String(r.login_id || "").toUpperCase())
);
const existingDefaults = new Set(
  queryD1("SELECT role, COALESCE(district,'') AS district, COALESCE(meghala,'') AS meghala FROM default_committee_accounts")
    .map((r) => `${r.role}|${r.district}|${r.meghala}`)
);

const plan = [];
for (const c of chapters) {
  const district = c.level === "state" ? null : c.district;
  const meghala = c.level === "meghala" ? c.name : null;
  const key = `${c.level}|${district || ""}|${meghala || ""}`;
  if (existingDefaults.has(key)) continue;

  let baseId = "";
  let displayName = "";
  if (c.level === "state") {
    baseId = "STATE-KSMA";
    displayName = "KSMA State Default Admin";
  } else if (c.level === "district") {
    baseId = `DIST-${slug(c.district)}`;
    displayName = `${c.district} District Default Admin`;
  } else {
    const dc = DIST_CODE[c.district] || slug(c.district).slice(0, 3);
    baseId = `MEGH-${dc}-${slug(c.name)}`;
    displayName = `${c.name} (${c.district}) Default Admin`;
  }

  let loginId = baseId;
  let suffix = 2;
  while (existingAccounts.has(loginId)) {
    loginId = `${baseId}-${suffix++}`;
  }
  existingAccounts.add(loginId);

  plan.push({
    id: randomUUID(),
    role: c.level,
    district,
    meghala,
    displayName,
    loginId,
    password: genPassword(12),
  });
}

console.log(`Active chapters found: ${chapters.length}; already seeded: ${existingDefaults.size}; to create: ${plan.length}`);
if (dryRun) {
  console.log("Sample planned entries:", plan.slice(0, 6).map((p) => ({ role: p.role, district: p.district, meghala: p.meghala, loginId: p.loginId })));
  process.exit(0);
}

if (plan.length > 0) {
  const tmpDir = mkdtempSync(join(tmpdir(), "ksma-defaults-"));
  try {
    const statements = [];
    for (const item of plan) {
      const hash = await passwordHash(item.password);
      statements.push(
        `INSERT INTO accounts(id,member_id,login_id,password_hash,role,district,meghala,display_name,must_change_password,is_active) VALUES(${sqlLit(item.id)},NULL,${sqlLit(item.loginId)},${sqlLit(hash)},${sqlLit(item.role)},${sqlLit(item.district)},${sqlLit(item.meghala)},${sqlLit(item.displayName)},0,1);`
      );
      statements.push(
        `INSERT INTO default_committee_accounts(account_id,role,district,meghala,login_id,initial_password) VALUES(${sqlLit(item.id)},${sqlLit(item.role)},${sqlLit(item.district)},${sqlLit(item.meghala)},${sqlLit(item.loginId)},${sqlLit(item.password)});`
      );
    }
    const sqlPath = join(tmpDir, "seed-defaults.sql");
    writeFileSync(sqlPath, statements.join("\n"), "utf8");
    execFileSync(
      process.execPath,
      [wranglerBin, "d1", "execute", "ksma-members", targetFlag, "--file", sqlPath],
      { stdio: "inherit" }
    );
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

const allDefaults = queryD1(
  "SELECT d.role, COALESCE(d.district,'All Kerala') AS district, COALESCE(d.meghala,'') AS meghala, a.display_name, d.login_id, COALESCE(d.initial_password,'(changed by user)') AS password FROM default_committee_accounts d JOIN accounts a ON a.id=d.account_id ORDER BY CASE d.role WHEN 'state' THEN 0 WHEN 'district' THEN 1 ELSE 2 END, d.district, d.meghala"
);
mkdirSync("backups", { recursive: true });
const csvHeader = ["Level", "District", "Meghala", "Display Name", "Username (Login ID)", "Password"];
const csvLines = [
  csvHeader.map(csvCell).join(","),
  ...allDefaults.map((r) => [r.role, r.district, r.meghala, r.display_name, r.login_id, r.password].map(csvCell).join(",")),
];
writeFileSync("backups/KSMA-Default-Safety-Admin-Logins.csv", "\uFEFF" + csvLines.join("\r\n"), "utf8");
console.log(`Saved ${allDefaults.length} default safety admin credentials to backups/KSMA-Default-Safety-Admin-Logins.csv`);
