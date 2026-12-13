// CLI roster import (alternative to the Import screen in the admin console).
//   node scripts/import-vendors.mjs "Vendor Report.csv" --dry-run
//   node scripts/import-vendors.mjs "Vendor Report.csv" --remote [--default-expiry 2028-03-31]
// The CSV is read in place and only temporary SQL files are created outside the project.
import { execFileSync } from "node:child_process";
import { readFile, writeFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildRoster } from "../shared/roster.js";

const input = process.argv[2];
if (!input || input.startsWith("--")) { console.error('Usage: node scripts/import-vendors.mjs "path/to/Vendor Report.csv" [--dry-run] [--remote] [--default-expiry YYYY-MM-DD]'); process.exit(2); }
const flag = (name) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : null; };
const defaultExpiry = flag("--default-expiry");
if (defaultExpiry && !/^\d{4}-\d{2}-\d{2}$/.test(defaultExpiry)) { console.error("--default-expiry must look like 2028-03-31"); process.exit(2); }

const { valid, conflicts, rows, stats } = buildRoster(await readFile(input, "utf8"));
console.log(`Roster review: ${stats.sourceRows} source rows, ${stats.importable} importable, ${stats.quarantined} quarantined (duplicate registration numbers).`);
console.log(`  blank subscription status: ${stats.blankSubscription}; missing expiry: ${stats.missingExpiry}; rows sharing a phone: ${stats.sharedPhoneRows} (${stats.sharedPhones} phones); rows with no KSMA number: ${stats.withoutNumber}`);
console.log(`  districts: ${stats.districts}; Meghalas: ${stats.meghalas}`);
if (process.argv.includes("--dry-run")) process.exit(0);

const sql = (v) => v == null || v === "" ? "NULL" : `'${String(v).replaceAll("'", "''").replaceAll("\0", "")}'`;
const statements = [];
for (const d of new Set(rows.map((r) => r.district))) statements.push(`INSERT OR IGNORE INTO chapters(level,district,name) VALUES('district',${sql(d)},${sql(d)});`);
for (const k of new Set(rows.map((r) => `${r.district}\t${r.meghala}`))) {
  const [d, m] = k.split("\t");
  statements.push(`INSERT OR IGNORE INTO chapters(level,district,name,parent_id) VALUES('meghala',${sql(d)},${sql(m)},(SELECT id FROM chapters WHERE level='district' AND district=${sql(d)} LIMIT 1));`);
}
for (const r of conflicts) statements.push(`INSERT OR IGNORE INTO import_issues(source_row,issue_code,details_json) VALUES(${r.sourceRow},'duplicate_registration_number',${sql(JSON.stringify({ registrationNumber: r.no, name: r.name, district: r.district, meghala: r.meghala }))});`);
for (const r of valid) {
  const expiry = r.expiry || defaultExpiry || null;
  const sub = ["active", "due", "expired"].includes(r.subscription) ? r.subscription : expiry ? "active" : null;
  const id = r.no ? `v-${r.no}` : `v-row-${r.sourceRow}`;
  statements.push(`INSERT OR IGNORE INTO members(id,ksma_no,verify_code,full_name,phone,phone_normalized,email,district,meghala,business_address,registered_at,subscription_status,subscription_expiry,status,source)
    VALUES(${sql(id)},${sql(r.no || null)},lower(hex(randomblob(6))),${sql(r.name)},${sql(r.phone)},${sql(r.phoneNormalized)},${sql(r.email)},${sql(r.district)},${sql(r.meghala)},${sql(r.address)},${sql(r.registered)},${sql(sub)},${sql(expiry)},'active','vendor_csv');`);
}
const tempDir = await mkdtemp(join(tmpdir(), "ksma-import-"));
try {
  for (let i = 0, n = 1; i < statements.length; i += 400, n++) {
    const file = join(tempDir, `batch-${n}.sql`);
    await writeFile(file, statements.slice(i, i + 400).join("\n"), "utf8");
    const args = ["wrangler", "d1", "execute", "ksma-members", "--file", file, process.argv.includes("--remote") ? "--remote" : "--local"];
    console.log(`Applying batch ${n}/${Math.ceil(statements.length / 400)}`);
    execFileSync("npx", args, { stdio: "inherit", shell: process.platform === "win32" });
  }
} finally { await rm(tempDir, { recursive: true, force: true }); }
console.log(`Import complete: ${valid.length} members; ${conflicts.length} conflicting rows quarantined (see Admin console -> Roster issues). Safe to re-run.`);
