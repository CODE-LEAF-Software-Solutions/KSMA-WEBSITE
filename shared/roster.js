// Roster (vendor CSV) parsing and normalisation. Used by the CLI importer AND the admin console import screen.
export const DISTRICTS = ["Alappuzha","Ernakulam","Idukki","Kannur","Kasaragod","Kollam","Kottayam","Kozhikode","Malappuram","Palakkad","Pathanamthitta","Thiruvananthapuram","Thrissur","Wayanad"];

// Known spelling variants in the roster -> canonical Meghala name. Extend if the roster shows more.
export const MEGHALA_ALIASES = {
  "aliuva east": "Aluva East", "aliuva west": "Aluva West", "edappalli": "Edappally",
  "aalathur": "Alathur", "koothuparamb-iritty": "Koothuparambu-Iritty",
};

export function parseCsv(text) {
  const rows = []; let row = []; let value = ""; let quoted = false;
  text = String(text).replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { value += '"'; i++; }
      else if (c === '"') quoted = false;
      else value += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(value); value = ""; }
    else if (c === "\n") { row.push(value.replace(/\r$/, "")); rows.push(row); row = []; value = ""; }
    else value += c;
  }
  if (value || row.length) { row.push(value.replace(/\r$/, "")); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim()));
}

export function normDistrict(v) {
  const clean = String(v || "").trim().replace(/\s+/g, " ");
  const key = clean.toLowerCase();
  if (key === "kasargode" || key === "kasaragod") return "Kasaragod";
  return DISTRICTS.find((x) => x.toLowerCase() === key) || clean;
}

export function normMeghala(v) {
  const titled = String(v || "").trim().replace(/\s+/g, " ").split(/([\s-]+)/)
    .map((p) => /^[\s-]+$/.test(p) ? p : p.charAt(0).toLocaleUpperCase("en-IN") + p.slice(1).toLocaleLowerCase("en-IN")).join("");
  return MEGHALA_ALIASES[titled.toLowerCase()] || titled;
}

const MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
const iso = (y, m, d) => {
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 2100) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1) return null;       // e.g. 31 Feb
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
};
// Date-only parsing with NO timezone arithmetic (the old version used toISOString(), which shifted dates one day back in IST).
export function cleanDate(v) {
  if (!v) return null;
  const s = String(v).trim().replace(/,/g, " ").replace(/\s+/g, " ");
  let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return iso(+m[1], +m[2], +m[3]);
  if ((m = s.match(/^(\d{1,2})(?:st|nd|rd|th)? ([A-Za-z]+) (\d{4})/i))) { const mi = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()); return mi < 0 ? null : iso(+m[3], mi + 1, +m[1]); }
  if ((m = s.match(/^([A-Za-z]+) (\d{1,2})(?:st|nd|rd|th)? (\d{4})/i))) { const mi = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()); return mi < 0 ? null : iso(+m[3], mi + 1, +m[2]); }
  if ((m = s.match(/^(\d{1,2})[\/.\- ](\d{1,2})[\/.\- ](\d{4})/))) return iso(+m[3], +m[2], +m[1]);   // Indian order: dd/mm/yyyy
  return null;
}

export const normPhone = (v) => String(v || "").replace(/\D/g, "").slice(-10);

// Returns { rows, valid, conflicts, issues, stats }. `valid` rows are safe to import.
export function buildRoster(csvText) {
  const [headers, ...records] = parseCsv(csvText);
  if (!headers) throw new Error("The file is empty.");
  const index = new Map(headers.map((h, i) => [h.trim().toLowerCase(), i]));
  const get = (row, key) => (row[index.get(key.toLowerCase())] || "").trim();
  for (const required of ["Name", "KSMA Registration Number", "Phone", "District", "Meghala"]) {
    if (!index.has(required.toLowerCase())) throw new Error(`Required CSV column is missing: ${required}`);
  }
  const rows = records.map((r, i) => ({
    sourceRow: i + 2,
    name: get(r, "Name"),
    no: get(r, "KSMA Registration Number").replace(/\s+/g, ""),
    phone: get(r, "Phone"), phoneNormalized: normPhone(get(r, "Phone")) || null,
    email: get(r, "Email"),
    district: normDistrict(get(r, "District")), meghala: normMeghala(get(r, "Meghala")),
    address: get(r, "Shop Address"),
    registered: cleanDate(get(r, "Regsitered Date") || get(r, "Registered Date")),
    subscription: get(r, "Subscription Status").toLowerCase(),
    expiry: cleanDate(get(r, "Subscription Expiry")),
  })).filter((r) => r.name && r.district && r.meghala);
  const grouped = new Map();
  for (const r of rows) if (r.no) grouped.set(r.no, [...(grouped.get(r.no) || []), r]);
  const conflicts = [...grouped.values()].filter((g) => g.length > 1).flat();
  const conflictSet = new Set(conflicts);
  const valid = rows.filter((r) => !conflictSet.has(r));
  const phoneCounts = new Map();
  for (const r of valid) if (r.phoneNormalized) phoneCounts.set(r.phoneNormalized, (phoneCounts.get(r.phoneNormalized) || 0) + 1);
  const sharedPhoneRows = valid.filter((r) => r.phoneNormalized && phoneCounts.get(r.phoneNormalized) > 1).length;
  return {
    rows, valid, conflicts,
    stats: {
      sourceRows: rows.length, importable: valid.length, quarantined: conflicts.length,
      blankSubscription: valid.filter((r) => !r.subscription).length,
      missingExpiry: valid.filter((r) => !r.expiry).length,
      sharedPhoneRows, sharedPhones: [...phoneCounts.values()].filter((n) => n > 1).length,
      withoutNumber: valid.filter((r) => !r.no).length,
      districts: [...new Set(rows.map((r) => r.district))].length,
      meghalas: new Set(rows.map((r) => `${r.district}::${r.meghala}`)).size,
    },
  };
}

export function formulaPassword(fullName, phone) {
  const letters = String(fullName || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const namePart = (letters || "ksm").slice(0, 3).padEnd(3, "x");
  const digits = String(phone || "").replace(/\D/g, "");
  const phonePart = digits.length >= 4 ? digits.slice(-4) : digits.padStart(4, "0");
  return `${namePart}${phonePart}`;
}
