export function pickLang(lang, copy) {
  if (lang === "ml" && copy.ml) return copy.ml;
  if (lang === "ta" && copy.ta) return copy.ta;
  return copy.en;
}
