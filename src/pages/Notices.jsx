import { useEffect, useMemo, useState } from "react";
import { Bell, Building2, Calendar, FileText, MapPin, Search, ShieldCheck, X } from "lucide-react";
import { KERALA_DISTRICTS, KSMA_ORG, NOTICES_LIST } from "../data/ksmaData";
import { PORTAL_AREAS, usePortal } from "../data/portalStore";
import { buildUnitShowcase, getUnitDisplayName, useScope } from "../data/unitScope";
import { NOTICE_CAT_LABELS, distName, noticeTagLabel, pickLang, tx } from "../data/translations";
import "./Pages.css";

const NOTICE_CATS = ["All Notices", "Meetings", "Campaigns", "General"];

const SCOPE_OPTIONS = [
  { key: "all", en: "All Scopes", ml: "എല്ലാ തലങ്ങളും", ta: "அனைத்து நிலைகளும்" },
  { key: "state", en: "State Level", ml: "സംസ്ഥാന തലം", ta: "மாநில நிலை" },
  { key: "district", en: "District-wise", ml: "ജില്ലാതലം", ta: "மாவட்ட வாரியாக" },
  { key: "meghala", en: "Meghala-wise", ml: "മേഖലാ തലം", ta: "மேகலா வாரியாக" },
];

function inferNoticeScope(n) {
  if (n.level) return n.level === "local" ? "meghala" : n.level;
  if (n.tags?.includes("meghala") || n.tags?.includes("local")) return "meghala";
  if (n.tags?.includes("district")) return "district";
  return "state";
}

function NoticeCard({ n, lang, onSelect }) {
  const scope = inferNoticeScope(n);
  const titleText =
    lang === "ml" && n.titleMl ? n.titleMl : lang === "ta" && n.titleTa ? n.titleTa : n.title;
  const summaryText =
    lang === "ml" && n.summaryMl ? n.summaryMl : lang === "ta" && n.summaryTa ? n.summaryTa : n.summary;

  const scopeBadgeText =
    scope === "meghala"
      ? `${n.meghala ? `${n.meghala}, ` : ""}${n.dist ? distName(lang, n.dist) : tx(lang, "Meghala Unit", "മേഖലാ യൂണിറ്റ്", "மேகலா பிரிவு")}`
      : scope === "district"
      ? `${n.dist ? distName(lang, n.dist) : tx(lang, "District Unit", "ജില്ലാ യൂണിറ്റ്", "மாவட்ட பிரிவு")}`
      : tx(lang, "Kerala State", "കേരള സംസ്ഥാനം", "கேரள மாநிலம்");

  return (
    <article
      className={`ks-notice-card accent-${n.accent}`}
      style={{ cursor: "pointer" }}
      onClick={() => onSelect(n)}
    >
      <div className="ks-notice-scope-row">
        <span className={`ks-scope-chip ${scope}`}>
          {scope === "state" ? <ShieldCheck size={11} /> : scope === "district" ? <MapPin size={11} /> : <Building2 size={11} />}
          {scopeBadgeText}
        </span>
      </div>

      <div className="ks-notice-tags">
        {n.tags.map((t) => (
          <span
            key={t}
            className={`ks-tag ${t === n.category ? "ks-tag-blue" : "ks-tag-slate"}`}
          >
            {noticeTagLabel(lang, t)}
          </span>
        ))}
      </div>

      <h3>{titleText}</h3>
      <p>{summaryText}</p>

      <div className="ks-notice-foot">
        <span>
          <Calendar size={12} /> {n.metaLeft}
        </span>
        <button
          type="button"
          className="ks-notice-action"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(n);
          }}
        >
          <FileText size={12} /> {tx(lang, "View", "കാണുക", "பார்க்க")}
        </button>
      </div>
    </article>
  );
}

export default function Notices({ lang = "en" }) {
  const { customNotices, users } = usePortal();
  const { scope: unitScope } = useScope();
  const unit = buildUnitShowcase(unitScope, lang, users);

  const [scopeFilter, setScopeFilter] = useState(
    unitScope.level === "state" ? "all" : unitScope.level
  );
  const [districtFilter, setDistrictFilter] = useState(
    unitScope.level === "state" ? "all" : unitScope.district
  );
  const [meghalaFilter, setMeghalaFilter] = useState(
    unitScope.level === "meghala" ? unitScope.meghala : "all"
  );
  const [cat, setCat] = useState("All Notices");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setScopeFilter(unitScope.level === "state" ? "all" : unitScope.level);
    setDistrictFilter(unitScope.level === "state" ? "all" : unitScope.district);
    setMeghalaFilter(unitScope.level === "meghala" ? unitScope.meghala : "all");
  }, [unitScope.level, unitScope.district, unitScope.meghala]);

  const allNotices = useMemo(() => {
    const base = [...customNotices, ...NOTICES_LIST];
    if (unit.generatedNotice && !base.some((n) => n.id === unit.generatedNotice.id)) {
      return [unit.generatedNotice, ...base];
    }
    return base;
  }, [customNotices, unit.generatedNotice]);

  const counts = useMemo(() => {
    const c = { state: 0, district: 0, meghala: 0 };
    allNotices.forEach((n) => {
      const s = inferNoticeScope(n);
      if (s === "district") c.district += 1;
      else if (s === "meghala") c.meghala += 1;
      else c.state += 1;
    });
    return c;
  }, [allNotices]);

  const meghalaOptions =
    districtFilter !== "all" ? PORTAL_AREAS[districtFilter] || [] : [];

  const handleDistrictChange = (d) => {
    setDistrictFilter(d);
    setMeghalaFilter("all");
    if (d !== "all" && scopeFilter === "state") {
      setScopeFilter("all");
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allNotices.filter((n) => {
      const nScope = inferNoticeScope(n);
      if (scopeFilter !== "all" && nScope !== scopeFilter) return false;
      if (cat !== "All Notices" && n.category !== cat) return false;
      if (districtFilter !== "all") {
        if (nScope === "state") return false;
        const textHint = `${n.dist || ""} ${n.metaLeft || ""} ${n.title || ""}`;
        if (!textHint.toLowerCase().includes(districtFilter.toLowerCase())) return false;
      }
      if (meghalaFilter !== "all") {
        if (nScope !== "meghala") return false;
        const unitHint = `${n.meghala || ""} ${n.metaLeft || ""} ${n.title || ""}`;
        if (!unitHint.toLowerCase().includes(meghalaFilter.toLowerCase())) return false;
      }
      if (q) {
        const hay = `${n.title} ${n.titleMl || ""} ${n.titleTa || ""} ${n.summary} ${n.summaryMl || ""} ${n.dist || ""} ${n.meghala || ""} ${n.metaLeft || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allNotices, scopeFilter, cat, districtFilter, meghalaFilter, search]);

  const grouped = useMemo(
    () => ({
      state: filtered.filter((n) => inferNoticeScope(n) === "state"),
      district: filtered.filter((n) => inferNoticeScope(n) === "district"),
      meghala: filtered.filter((n) => inferNoticeScope(n) === "meghala"),
    }),
    [filtered]
  );

  const resetFilters = () => {
    setScopeFilter("all");
    setDistrictFilter("all");
    setMeghalaFilter("all");
    setCat("All Notices");
    setSearch("");
  };

  return (
    <div className="ks-page">
      <section className="ks-section ks-top-compact">
        <div className="ks-container">
          <span className="ks-eyebrow">{unit.unitBadge}</span>
          <h1 className="ks-h1">
            {pickLang(lang, {
              en: "Notices & Official Circulars",
              ml: "അറിയിപ്പുകളും ഔദ്യോഗിക സർക്കുലറുകളും",
              ta: "அறிவிப்புகள் & அதிகாரப்பூர்வ சுற்றறிக்கைகள்",
            })}
          </h1>
          <p className="ks-sub">
            {tx(
              lang,
              `Currently highlighting ${getUnitDisplayName(unitScope, lang)}. Switch filters anytime to inspect State, District, or Meghala circulars.`,
              `നിലവിൽ ${getUnitDisplayName(unitScope, lang)} അറിയിപ്പുകളാണ് കാണിക്കുന്നത്. സംസ്ഥാന, ജില്ലാ, മേഖലാ അറിയിപ്പുകൾ താഴെ തിരഞ്ഞെടുക്കാം.`,
              `தற்போது ${getUnitDisplayName(unitScope, lang)} அறிவிப்புகள் காட்டப்படுகின்றன. மாநில, மாவட்ட, மேகலா சுற்றறிக்கைகளைக் கீழே வடிகட்டலாம்.`
            )}
          </p>

          {/* 3 Clickable Scope Summary Cards */}
          <div className="ks-scope-cards-3">
            <button
              type="button"
              className={`ks-scope-card${scopeFilter === "state" ? " active" : ""}`}
              onClick={() => {
                setScopeFilter(scopeFilter === "state" ? "all" : "state");
                setDistrictFilter("all");
                setMeghalaFilter("all");
              }}
            >
              <span className="ks-scope-icon navy">
                <ShieldCheck size={20} />
              </span>
              <div>
                <strong>{counts.state}</strong>
                <span>{tx(lang, "State Level Circulars", "സംസ്ഥാനതല സർക്കുലറുകൾ", "மாநில சுற்றறிக்கைகள்")}</span>
              </div>
            </button>

            <button
              type="button"
              className={`ks-scope-card${scopeFilter === "district" ? " active" : ""}`}
              onClick={() => setScopeFilter(scopeFilter === "district" ? "all" : "district")}
            >
              <span className="ks-scope-icon blue">
                <MapPin size={20} />
              </span>
              <div>
                <strong>{counts.district}</strong>
                <span>{tx(lang, "District-wise Notices", "ജില്ലാതല അറിയിപ്പുകൾ", "மாவட்ட அறிவிப்புகள்")}</span>
              </div>
            </button>

            <button
              type="button"
              className={`ks-scope-card${scopeFilter === "meghala" ? " active" : ""}`}
              onClick={() => setScopeFilter(scopeFilter === "meghala" ? "all" : "meghala")}
            >
              <span className="ks-scope-icon green">
                <Building2 size={20} />
              </span>
              <div>
                <strong>{counts.meghala}</strong>
                <span>{tx(lang, "Meghala-wise Notices", "മേഖലാതല അറിയിപ്പുകൾ", "மேகலா அறிவிப்புகள்")}</span>
              </div>
            </button>
          </div>

          {/* Filter Panel */}
          <div className="ks-filter-panel">
            <div className="ks-filter-controls">
              <div className="ks-field" style={{ marginBottom: 0 }}>
                <label>{tx(lang, "District Filter", "ജില്ല തിരഞ്ഞെടുക്കുക", "மாவட்டம்")}</label>
                <select
                  value={districtFilter}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                >
                  <option value="all">{tx(lang, "All Districts", "എല്ലാ ജില്ലകളും", "அனைத்து மாவட்டங்கள்")}</option>
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {distName(lang, d)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ks-field" style={{ marginBottom: 0 }}>
                <label>{tx(lang, "Meghala Filter", "മേഖല തിരഞ്ഞെടുക്കുക", "மேகலா பிரிவு")}</label>
                <select
                  value={meghalaFilter}
                  disabled={districtFilter === "all"}
                  onChange={(e) => setMeghalaFilter(e.target.value)}
                >
                  <option value="all">
                    {districtFilter === "all"
                      ? tx(lang, "Select district first", "ആദ്യം ജില്ല തിരഞ്ഞെടുക്കുക", "முதலில் மாவட்டத்தைத் தேர்ந்தெடுக்கவும்")
                      : tx(lang, "All Meghalas", "എല്ലാ മേഖലകളും", "அனைத்து மேகலாக்கள்")}
                  </option>
                  {meghalaOptions.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ks-field" style={{ marginBottom: 0 }}>
                <label>{tx(lang, "Search Notices", "അറിയിപ്പ് തിരയുക", "அறிவிப்பைத் தேடு")}</label>
                <div className="ks-search-box">
                  <Search size={15} />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={tx(
                      lang,
                      "Search title, district, Meghala...",
                      "തലക്കെട്ട്, ജില്ല, മേഖല...",
                      "தலைப்பு, மாவட்டம், மேகலா..."
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="ks-row-between" style={{ marginTop: 14 }}>
              <div className="ks-pills" style={{ margin: 0 }}>
                {SCOPE_OPTIONS.map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    className={`ks-pill${scopeFilter === s.key ? " active" : ""}`}
                    onClick={() => setScopeFilter(s.key)}
                  >
                    {pickLang(lang, s)}
                  </button>
                ))}
              </div>

              <div className="ks-pills" style={{ margin: 0 }}>
                {NOTICE_CATS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`ks-pill${cat === tab ? " active" : ""}`}
                    onClick={() => setCat(tab)}
                  >
                    {pickLang(lang, NOTICE_CAT_LABELS[tab] || { en: tab })}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Structured Grouped Display */}
          {filtered.length === 0 ? (
            <div className="ks-form-card" style={{ textAlign: "center", padding: 34 }}>
              <p style={{ marginBottom: 14 }}>
                {tx(
                  lang,
                  "No notices match the selected district, Meghala, or category filter.",
                  "തിരഞ്ഞെടുത്ത ജില്ലയിലോ മേഖലയിലോ അറിയിപ്പുകളൊന്നും കണ്ടെത്തിയില്ല.",
                  "தேர்ந்தெடுத்த மாவட்டம், மேகலா அல்லது பிரிவுக்கு அறிவிப்புகள் இல்லை."
                )}
              </p>
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={resetFilters}
              >
                {tx(lang, "Show All Circulars", "എല്ലാ അറിയിപ്പുകളും കാണിക്കുക", "அனைத்து அறிவிப்புகளையும் காட்டு")}
              </button>
            </div>
          ) : (
            <div className="ks-notice-groups">
              {grouped.meghala.length > 0 && (
                <div>
                  <div className="ks-notice-group-head">
                    <h2>
                      <Building2 size={18} color="#158049" />{" "}
                      {tx(lang, "Meghala-wise Notices", "മേഖലാതല അറിയിപ്പുകൾ", "மேகலா வாரியான அறிவிப்புகள்")}
                    </h2>
                    <span className="ks-count-badge">{grouped.meghala.length}</span>
                  </div>
                  <div className="ks-cards-3">
                    {grouped.meghala.map((n) => (
                      <NoticeCard key={n.id} n={n} lang={lang} onSelect={setSelected} />
                    ))}
                  </div>
                </div>
              )}

              {grouped.district.length > 0 && (
                <div>
                  <div className="ks-notice-group-head">
                    <h2>
                      <MapPin size={18} color="#0369a1" />{" "}
                      {tx(lang, "District-wise Notices", "ജില്ലാതല അറിയിപ്പുകൾ", "மாவட்ட வாரியான அறிவிப்புகள்")}
                    </h2>
                    <span className="ks-count-badge">{grouped.district.length}</span>
                  </div>
                  <div className="ks-cards-3">
                    {grouped.district.map((n) => (
                      <NoticeCard key={n.id} n={n} lang={lang} onSelect={setSelected} />
                    ))}
                  </div>
                </div>
              )}

              {grouped.state.length > 0 && (
                <div>
                  <div className="ks-notice-group-head">
                    <h2>
                      <ShieldCheck size={18} color="#0d3867" />{" "}
                      {tx(lang, "State Level Circulars", "സംസ്ഥാനതല സർക്കുലറുകൾ", "மாநில அளவிலான சுற்றறிக்கைகள்")}
                    </h2>
                    <span className="ks-count-badge">{grouped.state.length}</span>
                  </div>
                  <div className="ks-cards-3">
                    {grouped.state.map((n) => (
                      <NoticeCard key={n.id} n={n} lang={lang} onSelect={setSelected} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="ks-alert-bar" style={{ marginTop: 32 }}>
            <div className="ks-alert-bar-left">
              <span className="ks-alert-icon">
                <Bell size={17} />
              </span>
              <div>
                <strong>
                  {tx(
                    lang,
                    "Need official circular clarification or statutory gazette copies?",
                    "ഔദ്യോഗിക സർക്കുലറുകളോ രേഖകളോ സംബന്ധിച്ച വ്യക്തത വേണോ?",
                    "அதிகாரப்பூர்வ சுற்றறிக்கை விளக்கம் அல்லது நகல்கள் தேவையா?"
                  )}
                </strong>
                <span>
                  {tx(lang, "Contact Grievance Cell:", "പരാതി പരിഹാര സെൽ:", "குறைதீர்ப்புப் பிரிவு:")}{" "}
                  <strong>{KSMA_ORG.grievancePhone}</strong> /{" "}
                  <a href={`mailto:${KSMA_ORG.noticeEmail}`} style={{ color: "#11477d" }}>
                    {KSMA_ORG.noticeEmail}
                  </a>
                </span>
              </div>
            </div>
            <a
              href={`https://wa.me/${KSMA_ORG.whatsapp}?text=${encodeURIComponent(
                `Hi KSMA Notice Desk, please add my number to ${getUnitDisplayName(unitScope, "en")} alerts.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="ks-btn ks-btn-primary ks-btn-sm"
            >
              {tx(lang, "Subscribe to WhatsApp Alerts", "വാട്സാപ്പ് അറിയിപ്പുകൾ നേടുക", "வாட்ஸ்அப் அறிவிப்புகளில் சேரவும்")}
            </a>
          </div>
        </div>
      </section>

      {selected && (
        <div
          className="ks-modal-backdrop"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="ks-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ks-modal-head">
              <div>
                <span className="ks-eyebrow">
                  {pickLang(lang, NOTICE_CAT_LABELS[selected.category] || { en: selected.category })}
                </span>
                <h3 style={{ fontSize: 19, fontWeight: 800, color: "#0a2542" }}>
                  {lang === "ml" && selected.titleMl
                    ? selected.titleMl
                    : lang === "ta" && selected.titleTa
                    ? selected.titleTa
                    : selected.title}
                </h3>
                <p style={{ fontSize: 12, color: "#6b7d92", marginTop: 2 }}>
                  {tx(lang, "Issued:", "പുറപ്പെടുവിച്ചത്:", "வெளியிடப்பட்டது:")} {selected.metaLeft}
                </p>
              </div>
              <button
                type="button"
                className="ks-modal-close"
                onClick={() => setSelected(null)}
                aria-label={tx(lang, "Close notice", "അടയ്ക്കുക", "மூடு")}
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ fontSize: 14, color: "#334155", lineHeight: 1.7 }}>
              {lang === "ml" && selected.fullTextMl
                ? selected.fullTextMl
                : lang === "ta" && selected.fullTextTa
                ? selected.fullTextTa
                : selected.fullText}
            </p>
            <div style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <button
                type="button"
                className="ks-btn ks-btn-outline ks-btn-sm"
                onClick={() => setSelected(null)}
              >
                {tx(lang, "Close", "അടയ്ക്കുക", "மூடு")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
