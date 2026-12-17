import { createContext, useContext, useEffect, useState } from "react";
import {
  DUMMY_PORTRAITS,
  EVENTS_MEETINGS,
  FLAGSHIP_DRIVES,
  HERO_SECTION,
  HOME_ACTIVITIES,
  KERALA_DISTRICTS,
  KSMA_ORG,
  OFFICE_BEARERS,
  REGIONAL_COMMITTEES,
} from "./ksmaData";
import { PORTAL_AREAS } from "./portalStore";
import { distName, pickLang, tx } from "./translations";

const SCOPE_KEY = "ksma_unit_scope_v1";

export const KNOWN_UNIT_LEADERS = {
  "Ernakulam::Perumbavoor": {
    name: "Shabeer Perumbavoor",
    nameMl: "ഷബീർ പെരുമ്പാവൂർ",
    role: {
      en: "State Secretary & Perumbavoor Leader",
      ml: "സംസ്ഥാന സെക്രട്ടറി & പെരുമ്പാവൂർ നേതാവ്",
      ta: "மாநிலச் செயலாளர் & பெரும்பாவூர் தலைவர்",
    },
    phone: "9446964444",
    image: "/images/committee/photo-3.jpg",
  },
  "Palakkad::Pattambi": {
    name: "Moidu Pattambi",
    nameMl: "മൊയ്തു പട്ടാമ്പി",
    role: {
      en: "Working President & Pattambi Leader",
      ml: "വർക്കിംഗ് പ്രസിഡണ്ട് & പട്ടാമ്പി നേതാവ്",
      ta: "செயல் தலைவர் & பட்டாம்பி தலைவர்",
    },
    phone: "9846304141",
    image: "/images/committee/photo-4.jpg",
  },
  "Kannur::Kannur": {
    name: "Arshad Kannur",
    nameMl: "അർഷാദ് കണ്ണൂർ",
    role: {
      en: "Chief Patron & Kannur Leader",
      ml: "ചീഫ് പേട്രൺ & കണ്ണൂർ നേതാവ്",
      ta: "தலைமைப் புரவலர் & கண்ணூர் தலைவர்",
    },
    phone: "",
    image: "/images/committee/photo-5.jpg",
  },
};

function loadInitialScope() {
  try {
    const raw = localStorage.getItem(SCOPE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const dist = KERALA_DISTRICTS.includes(parsed?.district)
        ? parsed.district
        : "Ernakulam";
      const areas = PORTAL_AREAS[dist] || [];
      const meghala = areas.includes(parsed?.meghala) ? parsed.meghala : areas[0] || "Perumbavoor";
      const level = ["state", "district", "meghala"].includes(parsed?.level)
        ? parsed.level
        : "state";
      return { level, district: dist, meghala };
    }
  } catch {
    // ignore storage errors
  }
  return { level: "state", district: "Ernakulam", meghala: "Perumbavoor" };
}

const ScopeContext = createContext(null);

export function ScopeProvider({ children }) {
  const [scope, setScope] = useState(loadInitialScope);
  const [switchBanner, setSwitchBanner] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(SCOPE_KEY, JSON.stringify(scope));
    } catch {
      // ignore storage errors
    }
  }, [scope]);

  const triggerBanner = (nextScope) => {
    setSwitchBanner({ ...nextScope, stamp: Date.now() });
  };

  useEffect(() => {
    if (!switchBanner) return undefined;
    const t = window.setTimeout(() => setSwitchBanner(null), 2600);
    return () => window.clearTimeout(t);
  }, [switchBanner]);

  const setLevel = (level) => {
    setScope((prev) => {
      const areas = PORTAL_AREAS[prev.district] || [];
      const meghala = areas.includes(prev.meghala) ? prev.meghala : areas[0] || "";
      const next = { ...prev, level, meghala };
      triggerBanner(next);
      return next;
    });
  };

  const setDistrict = (district, switchToDistrict = false) => {
    const areas = PORTAL_AREAS[district] || [];
    setScope((prev) => {
      const next = {
        level: switchToDistrict || prev.level === "state" ? "district" : prev.level,
        district,
        meghala: areas[0] || "",
      };
      triggerBanner(next);
      return next;
    });
  };

  const setMeghala = (meghala, districtOverride) => {
    setScope((prev) => {
      const district = districtOverride || prev.district;
      const areas = PORTAL_AREAS[district] || [];
      const validMeghala = areas.includes(meghala) ? meghala : areas[0] || "";
      const next = { level: "meghala", district, meghala: validMeghala };
      triggerBanner(next);
      return next;
    });
  };

  return (
    <ScopeContext.Provider
      value={{
        scope,
        setScope,
        setLevel,
        setDistrict,
        setMeghala,
        switchBanner,
        dismissBanner: () => setSwitchBanner(null),
      }}
    >
      {children}
    </ScopeContext.Provider>
  );
}

export function useScope() {
  return useContext(ScopeContext);
}

export function getUnitDisplayName(scope, lang = "en") {
  if (scope.level === "district") {
    const d = distName(lang, scope.district);
    return tx(lang, `${d} District`, `${d} ജില്ല`, `${d} மாவட்டம்`);
  }
  if (scope.level === "meghala") {
    const d = distName(lang, scope.district);
    return tx(
      lang,
      `${scope.meghala} Meghala (${d})`,
      `${scope.meghala} മേഖല (${d})`,
      `${scope.meghala} மேகலா (${d})`
    );
  }
  return tx(lang, "Kerala State", "കേരള സംസ്ഥാനം", "கேரள மாநிலம்");
}

function hashSeed(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

const DISTRICT_ROLE_SLOTS = [
  { key: "dp", en: "District President", ml: "ജില്ലാ പ്രസിഡണ്ട്", ta: "மாவட்டத் தலைவர்" },
  { key: "ds", en: "District Secretary", ml: "ജില്ലാ സെക്രട്ടറി", ta: "மாவட்டச் செயலாளர்" },
  { key: "dt", en: "District Treasurer", ml: "ജില്ലാ ട്രഷറർ", ta: "மாவட்டப் பொருளாளர்" },
  { key: "dvp", en: "District Vice President", ml: "ജില്ലാ വൈസ് പ്രസിഡണ്ട്", ta: "மாவட்ட துணைத் தலைவர்" },
  { key: "djs", en: "District Joint Secretary", ml: "ജില്ലാ ജോയിന്റ് സെക്രട്ടറി", ta: "மாவட்ட இணைச் செயலாளர்" },
];

const MEGHALA_ROLE_SLOTS = [
  { key: "mp", en: "Meghala President", ml: "മേഖലാ പ്രസിഡണ്ട്", ta: "மேகலா தலைவர்" },
  { key: "ms", en: "Meghala Secretary", ml: "മേഖലാ സെക്രട്ടറി", ta: "மேகலா செயலாளர்" },
  { key: "mt", en: "Meghala Treasurer", ml: "മേഖലാ ട്രഷറർ", ta: "மேகலா பொருளாளர்" },
  { key: "mvp", en: "Meghala Vice President", ml: "മേഖലാ വൈസ് പ്രസിഡണ്ട്", ta: "மேகலா துணைத் தலைவர்" },
  { key: "mc", en: "Meghala Coordinator", ml: "മേഖലാ കോഓർഡിനേറ്റർ", ta: "மேகலா ஒருங்கிணைப்பாளர்" },
];

function normalizeCustomRep(item, idx, fallbackPrefix, badge, defaultLocation, tierLabel, seed) {
  const name = String(item?.name || "").trim() || `${badge} Representative ${idx + 1}`;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "KS";
  return {
    id: item?.id || `${fallbackPrefix}-custom-${idx + 1}`,
    name,
    nameMl: String(item?.nameMl || "").trim() || name,
    nameTa: String(item?.nameTa || "").trim() || name,
    initials,
    role: String(item?.role || "").trim() || "Representative",
    roleMl: String(item?.roleMl || "").trim() || String(item?.role || "").trim() || "പ്രതിനിധി",
    roleTa: String(item?.roleTa || "").trim() || String(item?.role || "").trim() || "பிரதிநிதி",
    badge,
    location: String(item?.location || "").trim() || defaultLocation,
    phone: String(item?.phone || "").trim(),
    image: item?.image || DUMMY_PORTRAITS[(seed + idx) % DUMMY_PORTRAITS.length],
    tier: tierLabel,
    isCustom: true,
  };
}

export function getDistrictRepresentatives(district, lang = "en") {
  const distLabel = distName(lang, district);
  const seed = hashSeed(district || "Kerala");
  const customList = REGIONAL_COMMITTEES?.districts?.[district];
  const tierLabel = tx(lang, "District Representative", "ജില്ലാ പ്രതിനിധി", "மாவட்டப் பிரதிநிதி");
  if (Array.isArray(customList) && customList.length > 0) {
    return customList.map((item, idx) =>
      normalizeCustomRep(item, idx, `dist-${district}`, distLabel, distLabel, tierLabel, seed)
    );
  }
  const knownEntry = Object.entries(KNOWN_UNIT_LEADERS).find(([k]) => k.startsWith(`${district}::`));
  const known = knownEntry?.[1] || null;
  const knownUnit = knownEntry?.[0]?.split("::")[1] || district;

  return DISTRICT_ROLE_SLOTS.map((slot, idx) => {
    if (idx === 0 && known) {
      return {
        id: `dist-${district}-rep-${slot.key}`,
        name: known.name,
        nameMl: known.nameMl || known.name,
        initials: known.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
        role: known.role.en,
        roleMl: known.role.ml,
        roleTa: known.role.ta,
        badge: distLabel,
        location: `${knownUnit}, ${distLabel}`,
        phone: known.phone || KSMA_ORG.helpline,
        image: known.image || DUMMY_PORTRAITS[(seed + idx) % DUMMY_PORTRAITS.length],
        tier: tierLabel,
        isKnown: true,
      };
    }
    return {
      id: `dist-${district}-rep-${slot.key}`,
      name: tx(
        lang,
        `${district} ${slot.en}`,
        `${distLabel} ${slot.ml}`,
        `${distLabel} ${slot.ta}`
      ),
      nameMl: `${distLabel} ${slot.ml}`,
      initials: district.slice(0, 2).toUpperCase(),
      role: slot.en,
      roleMl: slot.ml,
      roleTa: slot.ta,
      badge: distLabel,
      location: distLabel,
      phone: KSMA_ORG.helpline,
      image: DUMMY_PORTRAITS[(seed + idx) % DUMMY_PORTRAITS.length],
      tier: tierLabel,
    };
  });
}

export function getMeghalaRepresentatives(district, meghala, lang = "en") {
  const distLabel = distName(lang, district);
  const seed = hashSeed(`${district}::${meghala}`);
  const customList = REGIONAL_COMMITTEES?.meghalas?.[`${district}::${meghala}`];
  const tierLabel = tx(lang, "Meghala Representative", "മേഖലാ പ്രതിനിധി", "மேகலா பிரதிநிதி");
  if (Array.isArray(customList) && customList.length > 0) {
    return customList.map((item, idx) =>
      normalizeCustomRep(item, idx, `meg-${district}-${meghala}`, meghala, `${meghala}, ${distLabel}`, tierLabel, seed + 1)
    );
  }
  const known = KNOWN_UNIT_LEADERS[`${district}::${meghala}`] || null;

  return MEGHALA_ROLE_SLOTS.map((slot, idx) => {
    if (idx === 0 && known) {
      return {
        id: `meg-${district}-${meghala}-rep-${slot.key}`,
        name: known.name,
        nameMl: known.nameMl || known.name,
        initials: known.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
        role: known.role.en,
        roleMl: known.role.ml,
        roleTa: known.role.ta,
        badge: meghala,
        location: `${meghala}, ${distLabel}`,
        phone: known.phone || KSMA_ORG.helpline,
        image: known.image || DUMMY_PORTRAITS[(seed + idx) % DUMMY_PORTRAITS.length],
        tier: tierLabel,
        isKnown: true,
      };
    }
    return {
      id: `meg-${district}-${meghala}-rep-${slot.key}`,
      name: tx(
        lang,
        `${meghala} ${slot.en}`,
        `${meghala} ${slot.ml}`,
        `${meghala} ${slot.ta}`
      ),
      nameMl: `${meghala} ${slot.ml}`,
      initials: meghala.slice(0, 2).toUpperCase(),
      role: slot.en,
      roleMl: slot.ml,
      roleTa: slot.ta,
      badge: meghala,
      location: `${meghala}, ${distLabel}`,
      phone: KSMA_ORG.helpline,
      image: DUMMY_PORTRAITS[(seed + idx + 1) % DUMMY_PORTRAITS.length],
      tier: tierLabel,
    };
  });
}

export function buildUnitShowcase(scope, lang = "en", portalUsers = []) {
  const district = scope.district;
  const districtLabel = distName(lang, district);
  const regionName = scope.level === "meghala" ? scope.meghala : districtLabel;
  const meghalasInDist = (PORTAL_AREAS[district] || []).length;
  const totalMeghalas = Object.values(PORTAL_AREAS).reduce((sum, l) => sum + l.length, 0);
  const members = portalUsers.filter(
    (m) => m.role === "member" && m.dist === district && (scope.level !== "meghala" || m.area === scope.meghala)
  );
  const levelLabel =
    scope.level === "state"
      ? tx(lang, "Kerala State", "കേരള സംസ്ഥാനം", "கேரள மாநிலம்")
      : scope.level === "district"
      ? tx(lang, `${districtLabel} District`, `${districtLabel} ജില്ല`, `${districtLabel} மாவட்டம்`)
      : tx(lang, `${scope.meghala} Meghala`, `${scope.meghala} മേഖല`, `${scope.meghala} மேகலா`);
  const regional = scope.level !== "state";

  const districtReps = getDistrictRepresentatives(district, lang);
  const meghalaReps = scope.level === "meghala" ? getMeghalaRepresentatives(district, scope.meghala, lang) : [];
  const bearers =
    scope.level === "state"
      ? OFFICE_BEARERS
      : scope.level === "district"
      ? districtReps
      : meghalaReps;

  const unitActivities = [
    {
      id: `uact-${district}-${scope.meghala}-1`,
      day: "14",
      month: { en: "MAR", ml: "മാർച്ച്", ta: "மார்" },
      badge: { en: levelLabel, ml: levelLabel, ta: levelLabel },
      title: {
        en: `${regionName} Safe Yard & Licensing Clinic`,
        ml: `${regionName} സുരക്ഷിത യാർഡ് & ലൈസൻസിംഗ് ക്യാമ്പ്`,
        ta: `${regionName} பாதுகாப்பான கிடங்கு & உரிமம் முகாம்`,
      },
      dateText: {
        en: `${levelLabel} • Member Desk`,
        ml: `${levelLabel} • അംഗത്വ ഡെസ്ക്`,
        ta: `${levelLabel} • உறுப்பினர் மையம்`,
      },
      location: {
        en: `${regionName}, ${districtLabel}`,
        ml: `${regionName}, ${districtLabel}`,
        ta: `${regionName}, ${districtLabel}`,
      },
      tag: { en: "Unit Drive", ml: "യൂണിറ്റ് പരിപാടി", ta: "பிரிவு இயக்கம்" },
      image: "/images/event-ppe.jpg",
      category: "Workshops & Safety Training",
    },
    {
      id: `uact-${district}-${scope.meghala}-2`,
      day: "24",
      month: { en: "MAR", ml: "മാർച്ച്", ta: "மார்" },
      badge: { en: levelLabel, ml: levelLabel, ta: levelLabel },
      title: {
        en: `${regionName} Merchant Review & Coordination Meet`,
        ml: `${regionName} വ്യാപാരി അവലോകന & ഏകോപന യോഗം`,
        ta: `${regionName} வணிகர்கள் ஆய்வு & ஒருங்கிணைப்புக் கூட்டம்`,
      },
      dateText: {
        en: `${levelLabel} • Monthly Session`,
        ml: `${levelLabel} • പ്രതിമാസ യോഗം`,
        ta: `${levelLabel} • மாதாந்திர அமர்வு`,
      },
      location: {
        en: `${regionName}, ${districtLabel}`,
        ml: `${regionName}, ${districtLabel}`,
        ta: `${regionName}, ${districtLabel}`,
      },
      tag: { en: "Committee Meet", ml: "കമ്മിറ്റി യോഗം", ta: "குழு கூட்டம்" },
      image: "/images/event-conference.jpg",
      category: "Executive & Delegate Meetings",
    },
    {
      id: `uact-${district}-${scope.meghala}-3`,
      day: "05",
      month: { en: "APR", ml: "ഏപ്രിൽ", ta: "ஏப்" },
      badge: { en: levelLabel, ml: levelLabel, ta: levelLabel },
      title: {
        en: `${regionName} Clean Scrap & Recycling Awareness Drive`,
        ml: `${regionName} ശുചിത്വ സ്ക്രാപ്പ് ബോധവൽക്കരണ ക്യാമ്പെയ്ൻ`,
        ta: `${regionName} தூய்மை ஸ்கிராப் & மறுசுழற்சி விழிப்புணர்வு`,
      },
      dateText: {
        en: `${levelLabel} • Public Drive`,
        ml: `${levelLabel} • പൊതു ക്യാമ്പെയ്ൻ`,
        ta: `${levelLabel} • பொது இயக்கம்`,
      },
      location: {
        en: `${regionName}, ${districtLabel}`,
        ml: `${regionName}, ${districtLabel}`,
        ta: `${regionName}, ${districtLabel}`,
      },
      tag: { en: "Awareness", ml: "ബോധവൽക്കരണം", ta: "விழிப்புணர்வு" },
      image: "/images/event-cleanup.jpg",
      category: "Awareness Campaigns",
    },
  ];

  const unitFlagship = [
    {
      id: `uflag-${district}-${scope.meghala}-1`,
      category: "Awareness Campaigns",
      badge: { en: `${regionName.toUpperCase()} DRIVE`, ml: `${regionName} ക്യാമ്പെയ്ൻ`, ta: `${regionName} இயக்கம்` },
      subBadge: { en: `${districtLabel} KSMA Coordination`, ml: `${districtLabel} KSMA ഏകോപനം`, ta: `${districtLabel} KSMA ஒருங்கிணைப்பு` },
      title: {
        en: `${regionName} Responsible Recycling & Fair Trade Drive`,
        ml: `${regionName} ഉത്തരവാദിത്തമുള്ള റീസൈക്ലിംഗ് ക്യാമ്പെയ്ൻ`,
        ta: `${regionName} பொறுப்பான மறுசுழற்சி & நியாய வர்த்தக இயக்கம்`,
      },
      dateText: { en: `${levelLabel} • Ongoing`, ml: `${levelLabel} • പുരോഗമിക്കുന്നു`, ta: `${levelLabel} • தொடர்ந்து` },
      summary: {
        en: `Coordinated by KSMA ${levelLabel} representatives to guide scrap merchants on fair pricing, clean segregation, and digital membership verification.`,
        ml: `ന്യായവില, ശരിയായ വേർതിരിക്കൽ, ഡിജിറ്റൽ അംഗത്വ പരിശോധന എന്നിവയ്ക്കായി KSMA ${levelLabel} പ്രതിനിധികളുടെ നേതൃത്വത്തിൽ നടത്തുന്ന പ്രവർത്തനങ്ങൾ.`,
        ta: `நியாயமான விலை, சரியான பிரிப்பு மற்றும் டிஜிட்டல் உறுப்பினர் சரிபார்ப்புக்காக KSMA ${levelLabel} பிரதிநிதிகள் நடத்தும் இயக்கம்.`,
      },
      image: "/images/event-cleanup.jpg",
      metrics: [
        { value: scope.level === "district" ? String(meghalasInDist) : "1", label: { en: "Active Units", ml: "യൂണിറ്റുകൾ", ta: "பிரிவுகள்" } },
        { value: { en: regionName, ml: regionName, ta: regionName }, label: { en: "Showcase Region", ml: "മേഖല", ta: "பகுதி" } },
        { value: { en: "Active", ml: "സജീവം", ta: "செயலில்" }, label: { en: "Programme Status", ml: "നില", ta: "நிலை" } },
      ],
      ctaLabel: { en: "View Details", ml: "വിശദാംശങ്ങൾ", ta: "விவரங்கள்" },
    },
    {
      id: `uflag-${district}-${scope.meghala}-2`,
      category: "Workshops & Safety Training",
      badge: { en: `${regionName.toUpperCase()} WORKSHOP`, ml: `${regionName} ശില്പശാല`, ta: `${regionName} பயிற்சி` },
      subBadge: { en: "Yard Safety & KSPCB Compliance", ml: "യാർഡ് സുരക്ഷ & KSPCB", ta: "கிடங்கு பாதுகாப்பு & KSPCB" },
      title: {
        en: `${regionName} Yard Safety & Compliance Orientation`,
        ml: `${regionName} യാർഡ് സുരക്ഷാ & ലൈസൻസിംഗ് ശില്പശാല`,
        ta: `${regionName} கிடங்கு பாதுகாப்பு & உரிமப் பயிற்சி`,
      },
      dateText: { en: `${levelLabel} • Chapter Desk`, ml: `${levelLabel} • യൂണിറ്റ് ഡെസ്ക്`, ta: `${levelLabel} • பிரிவு மையம்` },
      summary: {
        en: `Safety, weighing accuracy, fire preparedness, and statutory compliance workshop conducted for KSMA ${levelLabel} yard owners and workers.`,
        ml: `KSMA ${levelLabel} വ്യാപാരികൾക്കും തൊഴിലാളികൾക്കുമായുള്ള സുരക്ഷാ, ത്രാസ് പരിശോധനാ, ലൈസൻസിംഗ് ബോധവൽക്കരണ പരിപാടി.`,
        ta: `KSMA ${levelLabel} வியாபாரிகள் மற்றும் தொழிலாளர்களுக்கான பாதுகாப்பு, எடைமேடை மற்றும் உரிம விழிப்புணர்வு முகாம்.`,
      },
      image: "/images/event-ppe.jpg",
      metrics: [
        { value: "Safety", label: { en: "Core Focus", ml: "പ്രധാന വിഷയം", ta: "முக்கிய நோக்கம்" } },
        { value: { en: distLabelText(lang, district), ml: distLabelText(lang, district), ta: distLabelText(lang, district) }, label: { en: "District", ml: "ജില്ല", ta: "மாவட்டம்" } },
        { value: { en: "Open", ml: "ലഭ്യമാണ്", ta: "திறந்தது" }, label: { en: "Member Support", ml: "അംഗ സഹായം", ta: "உறுப்பினர் உதவி" } },
      ],
      ctaLabel: { en: "Enroll Now", ml: "പങ്കെടുക്കുക", ta: "சேரவும்" },
    },
  ];

  const unitEvents = [
    {
      id: `uevt-${district}-${scope.meghala}-1`,
      badge: { en: levelLabel, ml: levelLabel, ta: levelLabel },
      dateText: { en: `${levelLabel} • Monthly Meet`, ml: `${levelLabel} • പ്രതിമാസ യോഗം`, ta: `${levelLabel} • மாதாந்திர கூட்டம்` },
      title: {
        en: `${regionName} Members & Representatives Review`,
        ml: `${regionName} അംഗങ്ങളുടെയും പ്രതിനിധികളുടെയും സംഗമം`,
        ta: `${regionName} உறுப்பினர்கள் & பிரதிநிதிகள் சந்திப்பு`,
      },
      venue: { en: `${regionName}, ${districtLabel}`, ml: `${regionName}, ${districtLabel}`, ta: `${regionName}, ${districtLabel}` },
      desc: {
        en: `Regional coordination meeting covering membership renewals, digital certificate verification, and local merchant welfare across ${regionName}.`,
        ml: `${regionName} മേഖലയിലെ അംഗത്വ പുതുക്കൽ, സർട്ടിഫിക്കറ്റ് പരിശോധന, വ്യാപാരി ക്ഷേമ കാര്യങ്ങൾ എന്നിവ വിലയിരുത്തുന്ന യോഗം.`,
        ta: `${regionName} பகுதி உறுப்பினர் புதுப்பிப்பு, டிஜிட்டல் சான்றிதழ் சரிபார்ப்பு மற்றும் வணிகர் நலன் குறித்த ஒருங்கிணைப்புக் கூட்டம்.`,
      },
      chip: { en: regionName, ml: regionName, ta: regionName },
      cta: { en: "View Details", ml: "വിശദാംശങ്ങൾ", ta: "விவரங்கள்" },
      category: "District Meets",
      image: "/images/gallery/camp-address.jpg",
    },
    {
      id: `uevt-${district}-${scope.meghala}-2`,
      badge: { en: "Awareness Campaigns", ml: "ബോധവൽക്കരണം", ta: "விழிப்புணர்வு" },
      dateText: { en: `${levelLabel} • Clean Drive`, ml: `${levelLabel} • ശുചീകരണ ദിനം`, ta: `${levelLabel} • தூய்மை இயக்கம்` },
      title: {
        en: `${regionName} Clean Scrap Handling Campaign`,
        ml: `${regionName} ശുചിത്വ സ്ക്രാപ്പ് ശേഖരണ ക്യാമ്പെയ്ൻ`,
        ta: `${regionName} தூய்மை ஸ்கிராப் சேகரிப்பு இயக்கம்`,
      },
      venue: { en: `${regionName} Chapter Area`, ml: `${regionName} യൂണിറ്റ് പരിധി`, ta: `${regionName} பிரிவு பகுதி` },
      desc: {
        en: `Community outreach and safe scrap collection awareness organised by KSMA ${levelLabel} committee.`,
        ml: `KSMA ${levelLabel} കമ്മിറ്റി സംഘടിപ്പിക്കുന്ന സുരക്ഷിത സ്ക്രാപ്പ് ശേഖരണ ബോധവൽക്കരണ പരിപാടി.`,
        ta: `KSMA ${levelLabel} குழு சார்பில் நடத்தப்படும் பாதுகாப்பான ஸ்கிராப் சேகரிப்பு விழிப்புணர்வு நிகழ்ச்சி.`,
      },
      chip: { en: districtLabel, ml: districtLabel, ta: districtLabel },
      cta: { en: "Explore", ml: "കാണുക", ta: "பார்க்க" },
      category: "Awareness Campaigns",
      image: "/images/event-cleanup.jpg",
    },
    {
      id: `uevt-${district}-${scope.meghala}-3`,
      badge: { en: "Delegate Conventions", ml: "പ്രതിനിധി സമ്മേളനം", ta: "பிரதிநிதி மாநாடு" },
      dateText: { en: `${districtLabel} • Zonal Meet`, ml: `${districtLabel} • മേഖലാ സംഗമം`, ta: `${districtLabel} • மண்டல சந்திப்பு` },
      title: {
        en: `${districtLabel} Chapter Delegates Convention`,
        ml: `${districtLabel} ജില്ലാ പ്രതിനിധി സമ്മേളനം`,
        ta: `${districtLabel} மாவட்ட பிரதிநிதிகள் மாநாடு`,
      },
      venue: { en: `${districtLabel} District Centre`, ml: `${districtLabel} ജില്ലാ കേന്ദ്രം`, ta: `${districtLabel} மாவட்ட மையம்` },
      desc: {
        en: `Delegates from every Meghala in ${districtLabel} convene to plan welfare initiatives and licensing support.`,
        ml: `${districtLabel} ജില്ലയിലെ എല്ലാ മേഖലകളിലെയും പ്രതിനിധികൾ പങ്കെടുക്കുന്ന വാർഷിക ഏകോപന സമ്മേളനം.`,
        ta: `${districtLabel} மாவட்டத்தின் அனைத்து மேகலா பிரதிநிதிகளும் பங்கேற்கும் ஒருங்கிணைப்பு மாநாடு.`,
      },
      chip: { en: districtLabel, ml: districtLabel, ta: districtLabel },
      cta: { en: "View", ml: "കാണുക", ta: "பார்க்க" },
      category: "Delegate Conventions",
      image: "/images/about-warehouse.png",
    },
  ];

  const generatedNotice = regional
    ? {
        id: `unit-notice-${scope.level}-${district}-${scope.meghala || "all"}`,
        level: scope.level,
        dist: district,
        meghala: scope.level === "meghala" ? scope.meghala : "",
        category: "Meetings",
        tags: ["Meetings", scope.level],
        title: `${levelLabel}: Monthly Committee & Membership Verification Desk`,
        titleMl: `${levelLabel}: പ്രതിമാസ കമ്മിറ്റിയും അംഗത്വ പരിശോധനയും`,
        titleTa: `${levelLabel}: மாதாந்திர குழு & உறுப்பினர் சரிபார்ப்பு முகாம்`,
        summary: `Members under ${getUnitDisplayName(scope, "en")} can contact ${bearers[0]?.name || `${regionName} Representative`} (${bearers[0]?.phone || KSMA_ORG.helpline}) for renewals and certificate updates.`,
        summaryMl: `${getUnitDisplayName(scope, "ml")}-ലെ അംഗങ്ങൾക്ക് അംഗത്വ പുതുക്കലിനും സർട്ടിഫിക്കറ്റ് വിവരങ്ങൾക്കുമായി ${bearers[0]?.nameMl || bearers[0]?.name} (${bearers[0]?.phone || KSMA_ORG.helpline})-നെ ബന്ധപ്പെടാം.`,
        summaryTa: `${getUnitDisplayName(scope, "ta")} உறுப்பினர்கள் புதுப்பிப்பு மற்றும் சான்றிதழ் தகவல்களுக்கு ${bearers[0]?.name} (${bearers[0]?.phone || KSMA_ORG.helpline}) அவர்களைத் தொடர்பு கொள்ளலாம்.`,
        metaLeft: `${scope.level === "meghala" ? `${scope.meghala}, ` : ""}${district} • Active Showcase`,
        action: "View",
        accent: scope.level === "meghala" ? "green" : "blue",
        fullText: `Official showcase update for ${getUnitDisplayName(scope, "en")}. Primary coordinator: ${bearers[0]?.name} (${bearers[0]?.role}), Helpline: ${bearers[0]?.phone || KSMA_ORG.helpline}.`,
        fullTextMl: `${getUnitDisplayName(scope, "ml")} ഔദ്യോഗിക യൂണിറ്റ് അറിയിപ്പ്. പ്രധാന പ്രതിനിധി: ${bearers[0]?.nameMl || bearers[0]?.name} (${bearers[0]?.roleMl}), ഫോൺ: ${bearers[0]?.phone || KSMA_ORG.helpline}.`,
        fullTextTa: `${getUnitDisplayName(scope, "ta")} அதிகாரப்பூர்வ பிரிவு அறிவிப்பு. முதன்மைப் பிரதிநிதி: ${bearers[0]?.name} (${bearers[0]?.roleTa}), தொடர்பு எண்: ${bearers[0]?.phone || KSMA_ORG.helpline}.`,
      }
    : null;

  return {
    level: scope.level,
    unitTitle: regional ? levelLabel : tx(lang, "KSMA Kerala State Committee", "KSMA കേരള സംസ്ഥാന കമ്മിറ്റി", "KSMA கேரளா மாநில குழு"),
    unitBadge: regional ? levelLabel : tx(lang, "KERALA STATE COMMITTEE", "കേരള സംസ്ഥാന കമ്മിറ്റി", "கேரளா மாநில குழு"),
    heroImage: HERO_SECTION.heroImage || "/images/hero-realistic.jpg",
    heroEyebrow: regional ? levelLabel : pickLang(lang, HERO_SECTION.eyebrow),
    heroHeading: regional ? tx(lang, `${regionName} KSMA Updates`, `${regionName} KSMA വിവരങ്ങൾ`, `${regionName} KSMA தகவல்கள்`) : pickLang(lang, HERO_SECTION.heading),
    heroSubline: regional ? tx(lang, `Regional leadership, activities, and notices for ${getUnitDisplayName(scope, "en")}.`, `${getUnitDisplayName(scope, "ml")} തലത്തിലെ ഭാരവാഹികളും പ്രവർത്തനങ്ങളും അറിയിപ്പുകളും.`, `${getUnitDisplayName(scope, "ta")} பிரிவின் நிர்வாகிகள், செயல்பாடுகள் மற்றும் அறிவிப்புகள்.`) : pickLang(lang, HERO_SECTION.subline),
    stats: [
      {
        value: scope.level === "state" ? "14" : scope.level === "district" ? String(meghalasInDist || 1) : "1",
        label: scope.level === "state"
          ? tx(lang, "Kerala Districts", "കേരളത്തിലെ ജില്ലകൾ", "கேரள மாவட்டங்கள்")
          : scope.level === "district"
          ? tx(lang, "Meghala Units", "മേഖലാ യൂണിറ്റുകൾ", "மேகலா பிரிவுகள்")
          : tx(lang, "Active Meghala Unit", "സജീവ മേഖലാ യൂണിറ്റ്", "செயலில் உள்ள மேகலா"),
      },
      {
        value: scope.level === "state" ? String(totalMeghalas) : members.length ? String(members.length) : scope.level === "district" ? "180+" : "35+",
        label: scope.level === "state"
          ? tx(lang, "Meghala Chapters", "മേഖലാ ഘടകങ്ങൾ", "மேகலா பிரிவுகள்")
          : tx(lang, "Active Unit Members", "സജീവ അംഗങ്ങൾ", "செயலில் உள்ள உறுப்பினர்கள்"),
      },
      {
        value: scope.level === "state" ? "340+" : scope.level === "district" ? "24+" : "8+",
        label: tx(lang, "Active Programmes", "സജീവ പരിപാടികൾ", "செயலில் உள்ள திட்டங்கள்"),
      },
      {
        value: regionName,
        label: regional ? tx(lang, "Selected Unit", "തിരഞ്ഞെടുത്ത യൂണിറ്റ്", "தேர்ந்தெடுக்கப்பட்ட பிரிவு") : tx(lang, "Association", "സംഘടന", "சங்கம்"),
      },
    ],
    bearers,
    districtReps,
    meghalaReps,
    primaryLeader: bearers[0] || OFFICE_BEARERS[0],
    activities: scope.level === "state" ? HOME_ACTIVITIES : unitActivities,
    flagship: scope.level === "state" ? FLAGSHIP_DRIVES : unitFlagship,
    events: scope.level === "state" ? EVENTS_MEETINGS : unitEvents,
    generatedNotice,
    officeTitle: scope.level === "state" ? tx(lang, "KSMA State Committee Office", "KSMA സംസ്ഥാന കമ്മിറ്റി ഓഫീസ്", "KSMA மாநில குழு அலுவலகம்") : tx(lang, `${regionName} KSMA Unit Office`, `${regionName} KSMA യൂണിറ്റ് ഓഫീസ്`, `${regionName} KSMA பிரிவு அலுவலகம்`),
    officeAddress: scope.level === "state" ? tx(lang, KSMA_ORG.officeAddress, KSMA_ORG.officeAddressMl, KSMA_ORG.officeAddressTa) : tx(lang, `Coordinated via ${regionName} Representative Desk & State HQ, Aluva.`, `${regionName} പ്രതിനിധി ഡെസ്ക് & സംസ്ഥാന ഓഫീസ്, ആലുവ.`, `${regionName} பிரதிநிதி மையம் & மாநில அலுவலகம், ஆலுவா.`),
    aboutLead: regional ? tx(lang, `Showcasing representatives, member activities, and official circulars for ${getUnitDisplayName(scope, "en")}.`, `${getUnitDisplayName(scope, "ml")} യൂണിറ്റിലെ ഭാരവാഹികളെയും പ്രവർത്തനങ്ങളെയും അറിയിപ്പുകളെയും ഇവിടെ കാണാം.`, `${getUnitDisplayName(scope, "ta")} பிரிவின் பிரதிநிதிகள், செயல்பாடுகள் மற்றும் அறிவிப்புகள் இங்கே காட்டப்படுகின்றன.`) : null,
  };
}

function distLabelText(lang, district) {
  return distName(lang, district);
}
