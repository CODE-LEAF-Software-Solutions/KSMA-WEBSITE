export function pickLang(lang, copy) {
  if (lang === "ml" && copy.ml) return copy.ml;
  if (lang === "ta" && copy.ta) return copy.ta;
  return copy.en;
}

export function tx(lang, en, ml, ta) {
  if (lang === "ml" && ml) return ml;
  if (lang === "ta" && ta) return ta;
  return en;
}

export const DISTRICT_NAMES = {
  Thiruvananthapuram: { en: "Thiruvananthapuram", ml: "തിരുവനന്തപുരം", ta: "திருவனந்தபுரம்" },
  Kollam: { en: "Kollam", ml: "കൊല്ലം", ta: "கொல்லம்" },
  Pathanamthitta: { en: "Pathanamthitta", ml: "പത്തനംതിട്ട", ta: "பத்தனம்திட்டா" },
  Alappuzha: { en: "Alappuzha", ml: "ആലപ്പുഴ", ta: "ஆலப்புழா" },
  Kottayam: { en: "Kottayam", ml: "കോട്ടയം", ta: "கோட்டயம்" },
  Idukki: { en: "Idukki", ml: "ഇടുക്കി", ta: "இடுக்கி" },
  Ernakulam: { en: "Ernakulam", ml: "എറണാകുളം", ta: "எர்ணாகுளம்" },
  Thrissur: { en: "Thrissur", ml: "തൃശ്ശൂർ", ta: "திருச்சூர்" },
  Palakkad: { en: "Palakkad", ml: "പാലക്കാട്", ta: "பாலக்காடு" },
  Malappuram: { en: "Malappuram", ml: "മലപ്പുറം", ta: "மலப்புரம்" },
  Kozhikode: { en: "Kozhikode", ml: "കോഴിക്കോട്", ta: "கோழிக்கோடு" },
  Wayanad: { en: "Wayanad", ml: "വയനാട്", ta: "வயநாடு" },
  Kannur: { en: "Kannur", ml: "കണ്ണൂർ", ta: "கண்ணூர்" },
  Kasaragod: { en: "Kasaragod", ml: "കാസർഗോഡ്", ta: "காசர்கோடு" },
};

export function distName(lang, dist) {
  const entry = DISTRICT_NAMES[dist];
  return entry ? pickLang(lang, entry) : dist;
}

export const NOTICE_CAT_LABELS = {
  "All Notices": { en: "All Notices", ml: "എല്ലാ അറിയിപ്പുകളും", ta: "அனைத்து அறிவிப்புகள்" },
  Meetings: { en: "Meetings", ml: "യോഗങ്ങൾ", ta: "கூட்டங்கள்" },
  Campaigns: { en: "Campaigns", ml: "ക്യാമ്പെയ്‌നുകൾ", ta: "பிரச்சாரங்கள்" },
  General: { en: "General", ml: "പൊതുവായത്", ta: "பொதுவானவை" },
};

const NOTICE_TAG_MAP = {
  Meetings: { en: "Meetings", ml: "യോഗങ്ങൾ", ta: "கூட்டங்கள்" },
  Campaigns: { en: "Campaigns", ml: "ക്യാമ്പെയ്‌നുകൾ", ta: "பிரச்சாரங்கள்" },
  General: { en: "General", ml: "പൊതുവായത്", ta: "பொதுவானவை" },
  "DEMO SAMPLE": { en: "OFFICIAL", ml: "ഔദ്യോഗികം", ta: "அதிகாரப்பூர்வம்" },
  Official: { en: "Official", ml: "ഔദ്യോഗികം", ta: "அதிகாரப்பூர்வம்" },
  state: { en: "state", ml: "സംസ്ഥാനം", ta: "மாநிலம்" },
  district: { en: "district", ml: "ജില്ല", ta: "மாவட்டம்" },
  meghala: { en: "meghala", ml: "മേഖല", ta: "மேகலா" },
  local: { en: "meghala", ml: "മേഖല", ta: "மேகலா" },
};

export function noticeTagLabel(lang, tag) {
  return NOTICE_TAG_MAP[tag] ? pickLang(lang, NOTICE_TAG_MAP[tag]) : tag;
}
