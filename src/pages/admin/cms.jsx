import { useState } from "react";
import { api } from "../../data/api";
import { SECTIONS, getDefault, useSiteContent } from "../../data/siteContent";
import { Btn, Card, Err, Field, Modal, Ok, useLoad } from "./ui";

// ------------------------------------------------------------ Media library
export function MediaPicker({ onPick, onClose, canManage = true }) {
  const { data, error, reload } = useLoad("/api/admin/media");
  const [err, setErr] = useState("");
  const upload = async (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    try { await api(`/api/admin/media?name=${encodeURIComponent(f.name)}`, { method: "POST", raw: f, headers: { "content-type": f.type } }); setErr(""); reload(); } catch (er) { setErr(er.message); }
    e.target.value = "";
  };
  const del = async (m) => { if (!confirm("Delete this image? Pages using it will show a broken image.")) return; try { await api(`/api/admin/media/${m.id}`, { method: "DELETE" }); reload(); } catch (e) { setErr(e.message); } };
  return (
    <Modal title={onPick ? "Choose an image" : "Media library"} onClose={onClose} wide>
      <Err>{error || err}</Err>
      {canManage && <label className="ks-btn ks-btn-primary ks-btn-sm" style={{ cursor: "pointer", marginBottom: 12 }}>Upload image (JPG/PNG/WebP, max 8 MB)<input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={upload} /></label>}
      <div className="adm-media">
        {(data?.media || []).map((m) => (
          <div key={m.id}>
            <img src={m.url} alt={m.alt || m.filename || ""} title={m.filename} onClick={() => onPick ? onPick(m.url) : navigator.clipboard?.writeText(location.origin + m.url)} />
            {!onPick && <small style={{ display: "block", wordBreak: "break-all" }}>{m.url}</small>}
            {canManage && <Btn onClick={() => del(m)}>Delete</Btn>}
          </div>
        ))}
      </div>
      {data?.media.length === 0 && <p>No uploaded images yet. Built-in images (like /images/gallery/…) keep working.</p>}
      {!onPick && <p style={{ fontSize: 12.5, color: "#6b7d92" }}>Click an image to copy its web address.</p>}
    </Modal>
  );
}

// ------------------------------------------------------------ Generic editor for any JSON-shaped section
const isImageKey = (k) => /image|photo|img|logo|picture/i.test(k);
const isLangObj = (v) => v && typeof v === "object" && !Array.isArray(v) && Object.keys(v).length > 0 && Object.keys(v).every((k) => ["en", "ml", "ta"].includes(k));
const blankLike = (v) => Array.isArray(v) ? [] : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blankLike(x)])) : typeof v === "number" ? 0 : typeof v === "boolean" ? false : "";
const label = (k) => String(k).replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

function Node({ k, value, onChange, pick }) {
  if (typeof value === "string") {
    const long = value.length > 70 || value.includes("\n");
    return (
      <Field label={label(k)}>
        {long ? <textarea rows={Math.min(8, Math.ceil(value.length / 70) + 1)} value={value} onChange={(e) => onChange(e.target.value)} /> : <input value={value} onChange={(e) => onChange(e.target.value)} />}
        {isImageKey(k) && <div className="ks-row-gap" style={{ marginTop: 6 }}>{value && <img src={value} alt="" height={46} style={{ borderRadius: 6 }} />}<Btn onClick={() => pick((url) => onChange(url))}>Choose / upload image…</Btn></div>}
      </Field>
    );
  }
  if (typeof value === "number") return <Field label={label(k)}><input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} /></Field>;
  if (typeof value === "boolean") return <label className="ks-check-row"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /><span>{label(k)}</span></label>;
  if (Array.isArray(value)) return <ListEditor k={k} value={value} onChange={onChange} pick={pick} />;
  if (value && typeof value === "object") {
    return (
      <fieldset className="adm-item" style={isLangObj(value) ? { background: "#f6faf6" } : undefined}>
        <legend style={{ fontSize: 13, fontWeight: 700 }}>{label(k)}{isLangObj(value) ? " (English / Malayalam / Tamil)" : ""}</legend>
        {Object.entries(value).map(([kk, vv]) => <Node key={kk} k={kk} value={vv} pick={pick} onChange={(nv) => onChange({ ...value, [kk]: nv })} />)}
      </fieldset>
    );
  }
  return null;
}
function ListEditor({ k, value, onChange, pick }) {
  const move = (i, d) => { const a = [...value]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  const title = (it, i) => (typeof it === "string" ? it : it?.title?.en || it?.name || it?.title || it?.id || `Item ${i + 1}`);
  const [openIdx, setOpen] = useState(null);
  return (
    <div>
      <div className="adm-card-head"><strong>{label(k)} ({value.length})</strong><Btn onClick={() => { const proto = value[0] === undefined ? "" : blankLike(value[0]); onChange([...value, proto && typeof proto === "object" && "id" in proto ? { ...proto, id: `new-${Date.now()}` } : proto]); setOpen(value.length); }}>+ Add item</Btn></div>
      {value.map((it, i) => (
        <div key={i} className="adm-item">
          <div className="adm-item-head">
            <button type="button" style={{ all: "unset", cursor: "pointer", fontWeight: 600 }} onClick={() => setOpen(openIdx === i ? null : i)}>{openIdx === i ? "▾" : "▸"} {typeof title(it, i) === "string" ? title(it, i) : `Item ${i + 1}`}</button>
            <span className="ks-row-gap"><Btn onClick={() => move(i, -1)}>↑</Btn><Btn onClick={() => move(i, 1)}>↓</Btn><Btn onClick={() => confirm("Remove this item?") && onChange(value.filter((_, x) => x !== i))}>Remove</Btn></span>
          </div>
          {openIdx === i && <Node k={`${k} ${i + 1}`} value={it} pick={pick} onChange={(nv) => onChange(value.map((x, xi) => (xi === i ? nv : x)))} />}
        </div>
      ))}
    </div>
  );
}

export function WebsiteContent() {
  const { reload: reloadSite } = useSiteContent();
  const { data, error, reload } = useLoad("/api/admin/content");
  const [key, setKey] = useState(null);
  const [value, setValue] = useState(null);
  const [raw, setRaw] = useState(false); const [rawText, setRawText] = useState("");
  const [msg, setMsg] = useState({ err: "", ok: "" });
  const [pickCb, setPickCb] = useState(null);
  const [library, setLibrary] = useState(false);
  const open = (k) => { setKey(k); setValue(data?.content?.[k]?.value ?? getDefault(k)); setRaw(false); setMsg({ err: "", ok: "" }); };
  const save = async () => {
    try {
      const v = raw ? JSON.parse(rawText) : value;
      await api(`/api/admin/content/${key}`, { method: "PUT", body: { value: v } });
      setValue(v); setMsg({ err: "", ok: "Saved. The public website now shows this." }); reload(); reloadSite();
    } catch (e) { setMsg({ err: e.message, ok: "" }); }
  };
  const reset = async () => {
    if (!confirm("Discard all your edits to this section and go back to the original text?")) return;
    try { await api(`/api/admin/content/${key}`, { method: "DELETE" }); setValue(getDefault(key)); setMsg({ err: "", ok: "Restored to the original." }); reload(); reloadSite(); } catch (e) { setMsg({ err: e.message, ok: "" }); }
  };
  if (!key) {
    return (
      <>
        <Err>{error}</Err>
        <Card title="Website content" actions={<Btn onClick={() => setLibrary(true)}>Media library</Btn>}>
          <p>Choose a section to edit. Changes go live on the public website straight away; you can always restore the original text.</p>
          <div className="adm-table-wrap"><table className="adm-table"><tbody>
            {Object.entries(SECTIONS).map(([k, s]) => (
              <tr key={k}><td><strong>{s.title}</strong></td><td>{data?.content?.[k] ? <span style={{ color: "#15803d" }}>Edited {String(data.content[k].updated_at).slice(0, 10)}</span> : <span style={{ color: "#6b7d92" }}>Original</span>}</td><td><Btn kind="primary" onClick={() => open(k)}>Edit</Btn></td></tr>
            ))}
          </tbody></table></div>
        </Card>
        {library && <MediaPicker onClose={() => setLibrary(false)} />}
      </>
    );
  }
  return (
    <Card title={SECTIONS[key].title} actions={<><Btn onClick={() => setKey(null)}>← All sections</Btn><Btn onClick={() => { setRaw(!raw); setRawText(JSON.stringify(value, null, 2)); }}>{raw ? "Form view" : "Advanced (JSON)"}</Btn><Btn onClick={reset}>Restore original</Btn><Btn kind="primary" onClick={save}>Save & publish</Btn></>}>
      <Err>{msg.err}</Err><Ok>{msg.ok}</Ok>
      {raw ? <textarea className="adm-json" value={rawText} onChange={(e) => setRawText(e.target.value)} /> : (
        Array.isArray(value) ? <ListEditor k="items" value={value} onChange={setValue} pick={setPickCbWrap(setPickCb, setLibrary)} />
          : Object.entries(value).map(([k, v]) => <Node key={k} k={k} value={v} pick={setPickCbWrap(setPickCb, setLibrary)} onChange={(nv) => setValue({ ...value, [k]: nv })} />)
      )}
      {library && <MediaPicker onClose={() => setLibrary(false)} onPick={(url) => { pickCb?.(url); setLibrary(false); }} />}
    </Card>
  );
}
const setPickCbWrap = (setPickCb, setLibrary) => (cb) => { setPickCb(() => cb); setLibrary(true); };
