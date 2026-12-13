export async function api(path, options = {}) {
  const { body, raw, ...rest } = options;
  const headers = { ...(raw ? {} : body !== undefined ? { "content-type": "application/json" } : {}), ...(rest.headers || {}) };
  const response = await fetch(path, { credentials: "same-origin", ...rest, headers, body: raw ? raw : body !== undefined ? JSON.stringify(body) : undefined });
  const text = await response.text();
  let data = {}; try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!response.ok) { const e = new Error(data.error || "The request could not be completed."); e.status = response.status; e.data = data; throw e; }
  return data;
}
export async function downloadCsv(path, filename) {
  const response = await fetch(path, { credentials: "same-origin" });
  if (!response.ok) throw new Error("Export failed.");
  const a = document.createElement("a"); a.href = URL.createObjectURL(await response.blob()); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export function saveTextFile(filename, text, type = "text/csv;charset=utf-8") {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Shrinks a camera/gallery photo in the browser (max 900px, JPEG) so uploads are small and fast on mobile data.
export async function shrinkImage(file, max = 900) {
  if (!/^image\//.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas"); canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    return blob || file;
  } catch { return file; }
}
