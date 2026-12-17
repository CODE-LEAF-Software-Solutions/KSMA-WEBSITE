// Downloads vendor photos from aakrikada-vendor-photos.json into backups/vendor-photos/,
// matches them to members in D1 (ksma-members), and uploads them into R2 (MEMBER_FILES) + D1 photo_key.
// Usage:
//   node scripts/import-vendor-photos.mjs --dry-run
//   node scripts/import-vendor-photos.mjs --download-only
//   node scripts/import-vendor-photos.mjs --local
//   node scripts/import-vendor-photos.mjs --remote
// Optional flags: --force (overwrite existing photo_key), --input <path>
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { getPlatformProxy } from "wrangler";
import { parseCsv } from "../shared/roster.js";

const args = process.argv.slice(2);
const hasFlag = (f) => args.includes(f);
const argVal = (f, def) => {
  const i = args.indexOf(f);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const isRemote = hasFlag("--remote");
const dryRun = hasFlag("--dry-run");
const downloadOnly = hasFlag("--download-only");
const force = hasFlag("--force");
const inputPath = resolve(argVal("--input", "aakrikada-vendor-photos.json"));
const outDir = resolve("backups/vendor-photos");
const wranglerBin = join(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

const normKsmaExact = (v) => String(v || "").trim().toUpperCase().replace(/\s+/g, "");
const normKsmaDigits = (v) => String(v || "").replace(/\D/g, "").replace(/^0+/, "");
const normText = (v) => String(v || "").toLowerCase().replace(/[^a-z0-9\u0D00-\u0D7F\u0B80-\u0BFF]+/g, " ").trim();
const sqlLit = (v) => (v == null ? "NULL" : `'${String(v).replaceAll("'", "''").replaceAll("\0", "")}'`);

function detectImageType(buf, url) {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { mime: "image/png", ext: "png" };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return { mime: "image/webp", ext: "webp" };
  }
  const lower = String(url || "").toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return { mime: "image/jpeg", ext: "jpg" };
  if (lower.endsWith(".png")) return { mime: "image/png", ext: "png" };
  return null;
}

function queryD1(sql, targetFlag) {
  const raw = execFileSync(
    process.execPath,
    [wranglerBin, "d1", "execute", "ksma-members", targetFlag, "--json", "--command", sql],
    { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 }
  );
  const start = raw.indexOf("[");
  const parsed = JSON.parse(start >= 0 ? raw.slice(start) : raw);
  return (Array.isArray(parsed) ? parsed[0] : parsed)?.results || [];
}

async function fetchImageWithRetry(url, tries = 3) {
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const info = detectImageType(buf, url);
      if (!info || buf.length < 100 || buf.length > 5 * 1024 * 1024) {
        throw new Error(`Invalid or oversized image (${buf.length} bytes)`);
      }
      return { buf, ...info };
    } catch (err) {
      if (attempt === tries) throw err;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

const vendors = JSON.parse(await readFile(inputPath, "utf8"));
console.log(`Loaded ${vendors.length} vendor entries from ${inputPath}`);

const targetFlag = isRemote ? "--remote" : "--local";
const members = downloadOnly
  ? []
  : queryD1("SELECT id, ksma_no, full_name, district, meghala, photo_key, status FROM members", targetFlag);

// Build unique lookup maps against D1 members.
// If backups/ksma-renumber-map.csv exists, map old KSMA numbers -> member_id directly
// so renumbered current KSMA numbers are never confused with legacy Aakrikada numbers.
const memberById = new Map(members.map((m) => [m.id, m]));
const byOldExactNo = new Map();
const byOldDigitsNo = new Map();
const byExactNo = new Map();
const byDigitsNo = new Map();
const byNameDist = new Map();
const addUnique = (map, k, val) => {
  if (!k) return;
  if (!map.has(k)) map.set(k, val);
  else if (map.get(k)?.id !== val.id) map.set(k, "AMBIGUOUS");
};
let hasRenumberMap = false;
try {
  const mapRows = parseCsv(await readFile(resolve("backups/ksma-renumber-map.csv"), "utf8")).slice(1);
  if (mapRows.length) hasRenumberMap = true;
  for (const r of mapRows) {
    const oldNo = r[1];
    const memberId = r[2];
    const m = memberById.get(memberId);
    if (m && oldNo) {
      addUnique(byOldExactNo, normKsmaExact(oldNo), m);
      addUnique(byOldDigitsNo, normKsmaDigits(oldNo), m);
    }
  }
} catch {
  // no renumber map yet: match directly against current members.ksma_no
}
for (const m of members) {
  if (!hasRenumberMap) {
    addUnique(byExactNo, normKsmaExact(m.ksma_no), m);
    addUnique(byDigitsNo, normKsmaDigits(m.ksma_no), m);
  }
  addUnique(byNameDist, `${normText(m.full_name)}|${normText(m.district)}`, m);
}

const pairs = [];
const unmatchedVendors = [];
const matchedMemberIds = new Set();

for (const v of vendors) {
  if (!v.imageUrl) continue;
  let m = hasRenumberMap
    ? byOldExactNo.get(normKsmaExact(v.ksmaNo))
    : byExactNo.get(normKsmaExact(v.ksmaNo));
  if (!m || m === "AMBIGUOUS") {
    m = hasRenumberMap ? byOldDigitsNo.get(normKsmaDigits(v.ksmaNo)) : byDigitsNo.get(normKsmaDigits(v.ksmaNo));
  }
  if (!m || m === "AMBIGUOUS") m = byNameDist.get(`${normText(v.name)}|${normText(v.district)}`);
  if (!m || m === "AMBIGUOUS") {
    unmatchedVendors.push(v);
    continue;
  }
  if (!force && m.photo_key) continue;
  if (matchedMemberIds.has(m.id)) continue;
  matchedMemberIds.add(m.id);
  pairs.push({ v, m });
}

if (!downloadOnly) {
  console.log(
    `D1 members: ${members.length}; matched for photo update: ${pairs.length}; unmatched vendors: ${unmatchedVendors.length}`
  );
  if (unmatchedVendors.length) {
    console.log("Sample unmatched vendors:", unmatchedVendors.slice(0, 5));
  }
}

if (dryRun) process.exit(0);

await mkdir(outDir, { recursive: true });
const targets = downloadOnly ? vendors.filter((v) => v.imageUrl).map((v) => ({ v, m: null })) : pairs;

console.log(`Ensuring ${targets.length} photos are downloaded into ${outDir}...`);
let downloaded = 0;
let cached = 0;
const failedDownloads = [];
const ready = [];

const DL_CONCURRENCY = 16;
for (let i = 0; i < targets.length; i += DL_CONCURRENCY) {
  const chunk = targets.slice(i, i + DL_CONCURRENCY);
  await Promise.all(
    chunk.map(async ({ v, m }) => {
      const safeNo = (normKsmaExact(v.ksmaNo) || "NOID").replace(/[^A-Z0-9_-]/g, "_");
      const safeVid = String(v.vendorId || randomUUID().slice(0, 8)).replace(/[^a-zA-Z0-9_-]/g, "_");
      const rawExt = (v.imageUrl.split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
      const filePath = join(outDir, `${safeNo}__${safeVid}.${rawExt}`);
      try {
        let buf;
        let info;
        try {
          const st = await stat(filePath);
          if (st.size > 100) {
            buf = await readFile(filePath);
            info = detectImageType(buf, filePath);
          }
        } catch {
          // not cached yet
        }
        if (buf && info) {
          cached++;
        } else {
          const res = await fetchImageWithRetry(v.imageUrl);
          buf = res.buf;
          info = res;
          await writeFile(filePath, buf);
          downloaded++;
        }
        ready.push({ v, m, filePath, ...info, buf: downloadOnly ? null : buf });
      } catch (err) {
        failedDownloads.push({ ksmaNo: v.ksmaNo, name: v.name, imageUrl: v.imageUrl, error: err.message });
      }
    })
  );
  if ((i + DL_CONCURRENCY) % 320 === 0 || i + DL_CONCURRENCY >= targets.length) {
    console.log(
      `Download progress: ${Math.min(i + DL_CONCURRENCY, targets.length)} / ${targets.length} (new: ${downloaded}, cached: ${cached}, failed: ${failedDownloads.length})`
    );
  }
}

if (failedDownloads.length) {
  console.log("Sample failed downloads:", failedDownloads.slice(0, 5));
}

if (downloadOnly || !ready.length) {
  console.log(`Done! Saved locally: ${ready.length} photos in ${outDir}.`);
  process.exit(0);
}

console.log(`Uploading ${ready.length} photos to R2 (${targetFlag}) and updating D1 photo_key...`);
const updates = [];

if (!isRemote) {
  const proxy = await getPlatformProxy({ persist: true });
  try {
    const UPLOAD_CONCURRENCY = 20;
    for (let i = 0; i < ready.length; i += UPLOAD_CONCURRENCY) {
      const chunk = ready.slice(i, i + UPLOAD_CONCURRENCY);
      await Promise.all(
        chunk.map(async (item) => {
          const key = `members/${item.m.id}/avatar-${randomUUID()}.${item.ext}`;
          await proxy.env.MEMBER_FILES.put(key, item.buf, { httpMetadata: { contentType: item.mime } });
          updates.push({ id: item.m.id, key });
        })
      );
      if ((i + UPLOAD_CONCURRENCY) % 400 === 0 || i + UPLOAD_CONCURRENCY >= ready.length) {
        console.log(`Local R2 progress: ${Math.min(i + UPLOAD_CONCURRENCY, ready.length)} / ${ready.length}`);
      }
    }
    const BATCH = 200;
    for (let i = 0; i < updates.length; i += BATCH) {
      const slice = updates.slice(i, i + BATCH);
      await proxy.env.DB.batch(
        slice.map((u) => proxy.env.DB.prepare("UPDATE members SET photo_key=?, updated_at=datetime('now') WHERE id=?").bind(u.key, u.id))
      );
    }
  } finally {
    await proxy.dispose();
  }
} else {
  const UPLOAD_CONCURRENCY = 8;
  for (let i = 0; i < ready.length; i += UPLOAD_CONCURRENCY) {
    const chunk = ready.slice(i, i + UPLOAD_CONCURRENCY);
    await Promise.all(
      chunk.map(async (item) => {
        const key = `members/${item.m.id}/avatar-${randomUUID()}.${item.ext}`;
        await new Promise((resolveRun, rejectRun) => {
          import("node:child_process").then(({ execFile }) => {
            execFile(
              process.execPath,
              [wranglerBin, "r2", "object", "put", `ksma-member-files/${key}`, "--file", item.filePath, "--content-type", item.mime, "--remote"],
              (err) => (err ? rejectRun(err) : resolveRun())
            );
          });
        });
        updates.push({ id: item.m.id, key });
      })
    );
    if ((i + UPLOAD_CONCURRENCY) % 100 === 0 || i + UPLOAD_CONCURRENCY >= ready.length) {
      console.log(`Remote R2 progress: ${Math.min(i + UPLOAD_CONCURRENCY, ready.length)} / ${ready.length}`);
    }
  }
  const tempDir = await mkdtemp(join(tmpdir(), "ksma-photos-"));
  try {
    const BATCH = 400;
    for (let i = 0, b = 1; i < updates.length; i += BATCH, b++) {
      const file = join(tempDir, `photos-${b}.sql`);
      await writeFile(
        file,
        updates.slice(i, i + BATCH).map((u) => `UPDATE members SET photo_key=${sqlLit(u.key)}, updated_at=datetime('now') WHERE id=${sqlLit(u.id)};`).join("\n"),
        "utf8"
      );
      execFileSync(process.execPath, [wranglerBin, "d1", "execute", "ksma-members", "--file", file, "--remote"], { stdio: "inherit" });
    }
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

console.log(`Done! Updated ${updates.length} members with photos in R2 + D1 (${targetFlag}).`);
