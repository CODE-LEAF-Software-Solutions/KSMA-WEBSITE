import { createContext, useContext, useEffect, useState } from "react";
import {
  EVENTS_MEETINGS,
  FLAGSHIP_DRIVES,
  HERO_SECTION,
  HOME_ACTIVITIES,
  KERALA_DISTRICTS,
  KSMA_ORG,
  OFFICE_BEARERS,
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

export function buildUnitShowcase(scope, lang = "en", portalUsers = []) {
  const district = scope.district;
  const districtLabel = distName(lang, district);
  const regionName = scope.level === "meghala" ? scope.meghala : districtLabel;
  const members = portalUsers.filter((m) => m.role === "member" && m.dist === district && (scope.level !== "meghala" || m.area === scope.meghala));
  const levelLabel = scope.level === "state" ? tx(lang, "Kerala State", "കേരള സംസ്ഥാനം", "கேரள மாநிலம்") : scope.level === "district" ? tx(lang, `${districtLabel} District`, `${districtLabel} ജില്ല`, `${districtLabel} மாவட்டம்`) : tx(lang, `${scope.meghala} Meghala`, `${scope.meghala} മേഖല`, `${scope.meghala} மேகலா`);
  const regional = scope.level !== "state";
  return {
    level: scope.level,
    unitTitle: regional ? levelLabel : tx(lang, "KSMA Kerala State Committee", "KSMA കേരള സംസ്ഥാന കമ്മിറ്റി", "KSMA கேரளா மாநில குழு"),
    unitBadge: regional ? levelLabel : tx(lang, "KERALA STATE COMMITTEE", "കേരള സംസ്ഥാന കമ്മിറ്റി", "கேரளா மாநில குழு"),
    heroImage: HERO_SECTION.heroImage || "/images/hero-scrap-sunset.jpg",
    heroEyebrow: regional ? levelLabel : pickLang(lang, HERO_SECTION.eyebrow),
    heroHeading: regional ? tx(lang, `${regionName} KSMA Updates`, `${regionName} KSMA വിവരങ്ങൾ`, `${regionName} KSMA தகவல்கள்`) : pickLang(lang, HERO_SECTION.heading),
    heroSubline: regional ? tx(lang, "Regional notices and membership information for this area.", "ഈ മേഖലയിലെ അംഗത്വ വിവരങ്ങളും അറിയിപ്പുകളും.", "இந்தப் பகுதியின் உறுப்பினர் விவரங்களும் அறிவிப்புகளும்.") : pickLang(lang, HERO_SECTION.subline),
    stats: [
      { value: "14", label: tx(lang, "Kerala Districts", "കേരളത്തിലെ ജില്ലകൾ", "கேரள மாவட்டங்கள்") },
      { value: regional && members.length ? String(members.length) : "—", label: tx(lang, "Verified members in this view", "ഈ കാഴ്ചയിലെ പരിശോധിച്ച അംഗങ്ങൾ", "இந்தப் பார்வையில் சரிபார்க்கப்பட்ட உறுப்பினர்கள்") },
      { value: "—", label: tx(lang, "Published activities", "പ്രസിദ്ധീകരിച്ച പ്രവർത്തനങ്ങൾ", "வெளியிடப்பட்ட செயல்பாடுகள்") },
      { value: regionName, label: regional ? tx(lang, "Selected unit", "തിരഞ്ഞെടുത്ത യൂണിറ്റ്", "தேர்ந்தெடுக்கப்பட்ட பிரிவு") : tx(lang, "Association", "സംഘടന", "சங்கம்") },
    ],
    bearers: scope.level === "state" ? OFFICE_BEARERS : [],
    activities: scope.level === "state" ? HOME_ACTIVITIES : [],
    flagship: scope.level === "state" ? FLAGSHIP_DRIVES : [],
    events: scope.level === "state" ? EVENTS_MEETINGS : [],
    generatedNotice: null,
    officeTitle: scope.level === "state" ? tx(lang, "KSMA State Committee Office", "KSMA സംസ്ഥാന കമ്മിറ്റി ഓഫീസ്", "KSMA மாநில குழு அலுவலகம்") : tx(lang, `${regionName} KSMA Unit`, `${regionName} KSMA യൂണിറ്റ്`, `${regionName} KSMA பிரிவு`),
    officeAddress: scope.level === "state" ? tx(lang, KSMA_ORG.officeAddress, KSMA_ORG.officeAddressMl, KSMA_ORG.officeAddressTa) : tx(lang, "Contact the State Committee for current unit office details.", "യൂണിറ്റ് ഓഫീസ് വിവരങ്ങൾക്ക് സംസ്ഥാന കമ്മിറ്റിയെ ബന്ധപ്പെടുക.", "பிரிவு அலுவலக விவரங்களுக்கு மாநிலக் குழுவைத் தொடர்பு கொள்ளவும்."),
    aboutLead: regional ? tx(lang, `Current membership and notices for ${regionName} will be shown here from verified KSMA records.`, `${regionName} മേഖലയിലെ അംഗത്വവും അറിയിപ്പുകളും പരിശോധിച്ച KSMA രേഖകളിൽ നിന്ന് ഇവിടെ കാണിക്കും.`, `${regionName} உறுப்பினர் விவரங்களும் அறிவிப்புகளும் சரிபார்க்கப்பட்ட KSMA பதிவுகளிலிருந்து இங்கு காட்டப்படும்.`) : null,
  };
}
