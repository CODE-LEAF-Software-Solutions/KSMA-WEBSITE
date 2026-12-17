// Syncs all member photo objects stored in local R2 (.wrangler/state) to remote Cloudflare R2
// using the Cloudflare R2 REST API (reads CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID from env).
// Usage: node scripts/sync-r2-remote.mjs [--bucket ksma-member-files]
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { getPlatformProxy } from "wrangler";

const token = process.env.CLOUDFLARE_API_TOKEN;
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
if (!token || !accountId) {
  console.error("Set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID in environment.");
  process.exit(2);
}

const bucketIdx = process.argv.indexOf("--bucket");
const bucket = bucketIdx >= 0 && process.argv[bucketIdx + 1] ? process.argv[bucketIdx + 1] : "ksma-member-files";
const wranglerBin = join(process.cwd(), "node_modules", "wrangler", "bin", "wrangler.js");

const raw = execFileSync(
  process.execPath,
  [wranglerBin, "d1", "execute", "ksma-members", "--remote", "--json", "--command", "SELECT photo_key FROM members WHERE photo_key IS NOT NULL"],
  { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 }
);
const start = raw.indexOf("[");
const parsed = JSON.parse(start >= 0 ? raw.slice(start) : raw);
const rows = (Array.isArray(parsed) ? parsed[0] : parsed)?.results || [];
console.log(`Found ${rows.length} member photo keys in remote D1.`);

const proxy = await getPlatformProxy({ persist: true });
try {

  let uploaded = 0;
  let missingLocal = 0;
  const failed = [];
  const CONCURRENCY = 20;

  async function putObject(key, buf, contentType, tries = 3) {
    const encodedKey = key.split("/").map(encodeURIComponent).join("/");
    const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/r2/buckets/${encodeURIComponent(bucket)}/objects/${encodedKey}`;
    for (let attempt = 1; attempt <= tries; attempt++) {
      try {
        const r = await fetch(url, {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": contentType || "image/png",
          },
          body: buf,
          signal: AbortSignal.timeout(20000),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}: ${await r.text()}`);
        return;
      } catch (err) {
        if (attempt === tries) throw err;
        await new Promise((res) => setTimeout(res, 500 * attempt));
      }
    }
  }

  for (let i = 0; i < rows.length; i += CONCURRENCY) {
    const chunk = rows.slice(i, i + CONCURRENCY);
    await Promise.all(
      chunk.map(async ({ photo_key }) => {
        const obj = await proxy.env.MEMBER_FILES.get(photo_key);
        if (!obj) {
          missingLocal++;
          return;
        }
        const buf = Buffer.from(await obj.arrayBuffer());
        const contentType = obj.httpMetadata?.contentType || "image/png";
        try {
          await putObject(photo_key, buf, contentType);
          uploaded++;
        } catch (err) {
          failed.push({ key: photo_key, error: err.message });
        }
      })
    );
    if ((i + CONCURRENCY) % 400 === 0 || i + CONCURRENCY >= rows.length) {
      console.log(`Remote R2 sync: ${uploaded} uploaded, ${missingLocal} missing, ${failed.length} failed (${Math.min(i + CONCURRENCY, rows.length)} / ${rows.length})`);
    }
  }

  if (failed.length) {
    console.error("Failed objects sample:", failed.slice(0, 5));
    process.exitCode = 1;
  } else {
    console.log(`Done! Synced ${uploaded} member photos to remote R2 bucket '${bucket}'.`);
  }
} finally {
  await proxy.dispose();
}
