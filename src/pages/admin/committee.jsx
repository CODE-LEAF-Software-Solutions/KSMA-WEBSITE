import { useEffect, useMemo, useState } from "react";
import { api } from "../../data/api";
import { DUMMY_PORTRAITS, EXECUTIVE_MEMBERS, OFFICE_BEARERS, REGIONAL_COMMITTEES, STEERING_MEMBERS } from "../../data/ksmaData";
import { usePortal } from "../../data/portalStore";
import { getDefault, useSiteContent } from "../../data/siteContent";
import { getDistrictRepresentatives, getMeghalaRepresentatives } from "../../data/unitScope";
import { MediaPicker } from "./cms";
import { Btn, Card, Err, Field, Modal, Ok, Pill } from "./ui";

const BUILTIN_PORTRAITS = [
  "/images/committee/photo-1.jpg",
  "/images/committee/photo-2.jpg",
  "/images/committee/photo-3.jpg",
  "/images/committee/photo-4.jpg",
  "/images/committee/photo-5.jpg",
  ...DUMMY_PORTRAITS,
].filter((v, i, a) => a.indexOf(v) === i);

const BLANK_MEMBER = {
  id: "",
  name: "",
  nameMl: "",
  nameTa: "",
  role: "",
  roleMl: "",
  roleTa: "",
  phone: "",
  location: "",
  image: "",
};

function normalizeStateItem(m, scopeKind, idx) {
  const name = String(m.name || "").trim();
  const initials = name.split(/\s+/).filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "KS";
  const base = {
    id: m.id || `${scopeKind}-${Date.now()}-${idx + 1}`,
    name,
    nameMl: String(m.nameMl || "").trim() || name,
    nameTa: String(m.nameTa || "").trim() || name,
    role: String(m.role || "").trim(),
    roleMl: String(m.roleMl || "").trim() || String(m.role || "").trim(),
    roleTa: String(m.roleTa || "").trim() || String(m.role || "").trim(),
    phone: String(m.phone || "").trim(),
    image: String(m.image || "").trim(),
  };
  if (scopeKind === "officeBearers") {
    return { ...base, initials, badge: "State", location: String(m.location || "").trim() || "Kerala", tier: "State office bearers" };
  }
  if (scopeKind === "steeringMembers") {
    return { ...base, initials, photo: Boolean(base.image) };
  }
  return base;
}

export function CommitteeDirectory() {
  const { currentUser: me, chapters } = usePortal();
  const { version, reload: reloadSite } = useSiteContent();
  const myRole = me.apiRole;
  const isTop = myRole === "admin" || myRole === "state";

  const districts = useMemo(() => [...new Set(chapters.map((c) => c.district))], [chapters]);
  const initialTab = isTop ? "officeBearers" : myRole === "district" ? "district" : "meghala";
  const [tab, setTab] = useState(initialTab);
  const [district, setDistrict] = useState(me.district || districts[0] || "Ernakulam");
  const [meghala, setMeghala] = useState(me.meghala || chapters.find((c) => c.district === (me.district || districts[0]))?.meghala || "");

  const [items, setItems] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ err: "", ok: "" });
  const [editing, setEditing] = useState(null); // { idx: number | -1, data: {...} }
  const [pickerOpen, setPickerOpen] = useState(false);

  const meghalaList = useMemo(
    () => chapters.filter((c) => c.district === district).map((c) => c.meghala),
    [chapters, district]
  );

  useEffect(() => {
    if (!meghalaList.length) return;
    if (!meghalaList.includes(meghala)) setMeghala(meghalaList[0]);
  }, [meghalaList, meghala]);

  const currentIsCustom = useMemo(() => {
    if (tab === "district") return Array.isArray(REGIONAL_COMMITTEES?.districts?.[district]);
    if (tab === "meghala") return Array.isArray(REGIONAL_COMMITTEES?.meghalas?.[`${district}::${meghala}`]);
    return false;
  }, [tab, district, meghala, version]);

  useEffect(() => {
    let source = [];
    if (tab === "officeBearers") source = OFFICE_BEARERS;
    else if (tab === "steeringMembers") source = STEERING_MEMBERS;
    else if (tab === "executiveMembers") source = EXECUTIVE_MEMBERS;
    else if (tab === "district") source = getDistrictRepresentatives(district, "en");
    else if (tab === "meghala") source = getMeghalaRepresentatives(district, meghala, "en");
    setItems(source.map((m, i) => ({
      id: m.id || `cm-${i + 1}`,
      name: m.name || "",
      nameMl: m.nameMl || "",
      nameTa: m.nameTa || "",
      role: m.role || "",
      roleMl: m.roleMl || "",
      roleTa: m.roleTa || "",
      phone: m.phone || "",
      location: m.location || "",
      image: m.image || "",
    })));
    setDirty(false);
  }, [tab, district, meghala, version]);

  const persistList = async (nextItems, successText = "Committee members saved and published.") => {
    setSaving(true);
    setMsg({ err: "", ok: "" });
    try {
      if (["officeBearers", "steeringMembers", "executiveMembers"].includes(tab)) {
        const payload = nextItems.map((m, idx) => normalizeStateItem(m, tab, idx));
        await api(`/api/admin/content/${tab}`, { method: "PUT", body: { value: payload } });
      } else {
        await api("/api/admin/regional-committees", {
          method: "PUT",
          body: {
            level: tab,
            district,
            meghala: tab === "meghala" ? meghala : null,
            members: nextItems,
          },
        });
      }
      await reloadSite();
      setDirty(false);
      setMsg({ err: "", ok: successText });
    } catch (e) {
      setMsg({ err: e.message, ok: "" });
    } finally {
      setSaving(false);
    }
  };

  const resetDefaults = async () => {
    if (!confirm("Restore the default committee member list for this level?")) return;
    setSaving(true);
    setMsg({ err: "", ok: "" });
    try {
      if (["officeBearers", "steeringMembers", "executiveMembers"].includes(tab)) {
        await api(`/api/admin/content/${tab}`, { method: "DELETE" });
        const def = getDefault(tab);
        await reloadSite();
        setItems(def);
      } else {
        await api("/api/admin/regional-committees", {
          method: "PUT",
          body: { level: tab, district, meghala: tab === "meghala" ? meghala : null, reset: true },
        });
        await reloadSite();
      }
      setDirty(false);
      setMsg({ err: "", ok: "Restored to defaults." });
    } catch (e) {
      setMsg({ err: e.message, ok: "" });
    } finally {
      setSaving(false);
    }
  };

  const move = (idx, dir) => {
    const j = idx + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[idx], next[j]] = [next[j], next[idx]];
    setItems(next);
    setDirty(true);
  };

  const removeItem = (idx) => {
    if (items.length <= 1) { setMsg({ err: "Keep at least one member in the list (or use Restore defaults).", ok: "" }); return; }
    if (!confirm(`Remove "${items[idx].name}" from this committee list?`)) return;
    const next = items.filter((_, i) => i !== idx);
    setItems(next);
    persistList(next, "Committee member removed and published.");
  };

  const openEdit = (idx) => {
    const m = items[idx];
    setEditing({ idx, data: { ...BLANK_MEMBER, ...m } });
  };

  const openAdd = () => {
    const defaultLoc = tab === "meghala" ? `${meghala}, ${district}` : tab === "district" ? district : "Kerala";
    setEditing({ idx: -1, data: { ...BLANK_MEMBER, location: defaultLoc, image: BUILTIN_PORTRAITS[0] } });
  };

  const saveModal = async (e) => {
    e.preventDefault();
    const d = editing.data;
    if (!d.name.trim() || !d.role.trim()) {
      setMsg({ err: "Name and Role (English) are required.", ok: "" });
      return;
    }
    const cleanItem = {
      ...d,
      id: d.id || `cm-${Date.now()}`,
      name: d.name.trim(),
      nameMl: d.nameMl.trim() || d.name.trim(),
      nameTa: d.nameTa.trim() || d.name.trim(),
      role: d.role.trim(),
      roleMl: d.roleMl.trim() || d.role.trim(),
      roleTa: d.roleTa.trim() || d.role.trim(),
      phone: d.phone.trim(),
      location: d.location.trim(),
      image: d.image.trim(),
    };
    const next = editing.idx === -1
      ? [...items, cleanItem]
      : items.map((x, i) => (i === editing.idx ? cleanItem : x));
    setItems(next);
    setEditing(null);
    await persistList(next, editing.idx === -1 ? "Committee member added and published." : "Committee member updated and published.");
  };

  const tabs = isTop
    ? [
        ["officeBearers", "State Office Bearers"],
        ["steeringMembers", "State Steering"],
        ["executiveMembers", "State Executive"],
        ["district", "District Committees (14)"],
        ["meghala", "Meghala Committees (75)"],
      ]
    : myRole === "district"
    ? [
        ["district", `${me.district} District Committee`],
        ["meghala", `Meghala Committees (${me.district})`],
      ]
    : [["meghala", `${me.meghala} Meghala Committee`]];

  return (
    <Card
      title="Committee directory (public website)"
      actions={(
        <div className="ks-row-gap">
          <Btn onClick={openAdd}>+ Add member</Btn>
          {dirty && <Btn kind="primary" disabled={saving} onClick={() => persistList(items)}>{saving ? "Saving…" : "Save order"}</Btn>}
          <Btn disabled={saving} onClick={resetDefaults}>Restore defaults</Btn>
        </div>
      )}
    >
      <div className="ks-directory-note" style={{ marginBottom: 12 }}>
        Edit the committee representatives displayed on the public Committee and Home pages (State, District, and Meghala levels). Changes go live immediately.
      </div>

      <div className="ks-row-gap" style={{ flexWrap: "wrap", marginBottom: 14 }}>
        {tabs.map(([id, lbl]) => (
          <Btn key={id} kind={tab === id ? "primary" : "outline"} onClick={() => { setMsg({ err: "", ok: "" }); setTab(id); }}>
            {lbl}
          </Btn>
        ))}
      </div>

      {(tab === "district" || tab === "meghala") && (
        <div className="adm-filters" style={{ marginBottom: 14 }}>
          <select value={district} disabled={myRole !== "admin" && myRole !== "state"} onChange={(e) => { setMsg({ err: "", ok: "" }); setDistrict(e.target.value); }}>
            {districts.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          {tab === "meghala" && (
            <select value={meghala} disabled={myRole === "meghala"} onChange={(e) => { setMsg({ err: "", ok: "" }); setMeghala(e.target.value); }}>
              {meghalaList.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          )}
          <span style={{ alignSelf: "center", fontSize: 12.5 }}>
            {currentIsCustom ? <Pill tone="green">Custom list published</Pill> : <Pill tone="slate">Using default placeholders</Pill>}
          </span>
        </div>
      )}

      <Err>{msg.err}</Err><Ok>{msg.ok}</Ok>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Name</th>
              <th>Role</th>
              <th>Phone / Location</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m, idx) => (
              <tr key={m.id || idx}>
                <td>
                  {m.image
                    ? <img src={m.image} alt={m.name} width={44} height={44} style={{ borderRadius: 8, objectFit: "cover" }} />
                    : <span className="adm-nophoto" style={{ width: 44, height: 44 }}>{(m.name || "?")[0]}</span>}
                </td>
                <td>
                  <strong>{m.name}</strong>
                  {m.nameMl && m.nameMl !== m.name && <><br /><small>{m.nameMl}</small></>}
                </td>
                <td>
                  {m.role}
                  {m.roleMl && m.roleMl !== m.role && <><br /><small>{m.roleMl}</small></>}
                </td>
                <td>
                  {m.phone || "—"}
                  {m.location && <><br /><small>{m.location}</small></>}
                </td>
                <td>
                  <div className="ks-row-gap" style={{ flexWrap: "wrap" }}>
                    <Btn kind="primary" onClick={() => openEdit(idx)}>Edit</Btn>
                    <Btn disabled={idx === 0} onClick={() => move(idx, -1)}>↑</Btn>
                    <Btn disabled={idx === items.length - 1} onClick={() => move(idx, 1)}>↓</Btn>
                    <Btn onClick={() => removeItem(idx)}>Remove</Btn>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={5}>No committee members in this list yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {editing && (
        <Modal title={editing.idx === -1 ? "Add committee member" : `Edit: ${editing.data.name || "Committee member"}`} onClose={() => setEditing(null)} wide>
          <form onSubmit={saveModal}>
            <div className="adm-grid2">
              <Field label="Name (English) *">
                <input required value={editing.data.name} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, name: e.target.value } })} />
              </Field>
              <Field label="Name (Malayalam)">
                <input value={editing.data.nameMl} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, nameMl: e.target.value } })} placeholder="Optional Malayalam spelling" />
              </Field>
              <Field label="Name (Tamil)">
                <input value={editing.data.nameTa} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, nameTa: e.target.value } })} placeholder="Optional Tamil spelling" />
              </Field>
              <Field label="Role / Designation (English) *">
                <input required value={editing.data.role} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, role: e.target.value } })} placeholder="e.g. District President" />
              </Field>
              <Field label="Role (Malayalam)">
                <input value={editing.data.roleMl} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, roleMl: e.target.value } })} placeholder="e.g. ജില്ലാ പ്രസിഡണ്ട്" />
              </Field>
              <Field label="Role (Tamil)">
                <input value={editing.data.roleTa} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, roleTa: e.target.value } })} placeholder="Optional Tamil role" />
              </Field>
              <Field label="Phone">
                <input value={editing.data.phone} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, phone: e.target.value } })} placeholder="e.g. 9847064099" />
              </Field>
              <Field label="Location / Unit">
                <input value={editing.data.location} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, location: e.target.value } })} placeholder="e.g. Perumbavoor, Ernakulam" />
              </Field>
            </div>
            <Field label="Photo URL">
              <div className="ks-row-gap" style={{ alignItems: "center" }}>
                {editing.data.image && <img src={editing.data.image} alt="" height={44} width={44} style={{ borderRadius: 8, objectFit: "cover" }} />}
                <input style={{ flex: 1 }} value={editing.data.image} onChange={(e) => setEditing({ ...editing, data: { ...editing.data, image: e.target.value } })} placeholder="/images/committee/photo-1.jpg or /media/..." />
                <Btn onClick={() => setPickerOpen(true)}>Media library…</Btn>
              </div>
              <div className="ks-row-gap" style={{ marginTop: 8, flexWrap: "wrap" }}>
                <small style={{ color: "#526478", alignSelf: "center" }}>Quick portraits:</small>
                {BUILTIN_PORTRAITS.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setEditing({ ...editing, data: { ...editing.data, image: src } })}
                    style={{
                      padding: 2, borderRadius: 8, cursor: "pointer", background: "#fff",
                      border: editing.data.image === src ? "2px solid #0d3d73" : "1px solid #d5e0ec",
                    }}
                  >
                    <img src={src} alt="" width={34} height={34} style={{ borderRadius: 6, objectFit: "cover", display: "block" }} />
                  </button>
                ))}
              </div>
            </Field>
            <div className="ks-row-gap" style={{ marginTop: 14 }}>
              <Btn kind="primary" small={false} type="submit" disabled={saving}>{saving ? "Saving…" : "Save & publish"}</Btn>
              <Btn onClick={() => setEditing(null)}>Cancel</Btn>
            </div>
          </form>
        </Modal>
      )}

      {pickerOpen && (
        <MediaPicker
          canManage={isTop}
          onClose={() => setPickerOpen(false)}
          onPick={(url) => {
            setEditing((prev) => prev ? { ...prev, data: { ...prev.data, image: url } } : prev);
            setPickerOpen(false);
          }}
        />
      )}
    </Card>
  );
}
