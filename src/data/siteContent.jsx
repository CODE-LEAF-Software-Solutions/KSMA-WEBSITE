import { createContext, useContext, useEffect, useState } from "react";
import {
  ABOUT_KSMA_CONTENT, ACTION_GALLERY, CORE_VALUES, EVENTS_MEETINGS, EXECUTIVE_MEMBERS, FLAGSHIP_DRIVES, HERO_PILLARS, HERO_SECTION, HOME_ACTIVITIES,
  KSMA_ORG, NOTICES_LIST, OFFICE_BEARERS, PHOTO_GALLERY, REGIONAL_COMMITTEES, STEERING_MEMBERS,
} from "./ksmaData";
import { api } from "./api";

// Each editable website section maps to one of the built-in data objects. Admin edits are stored in the database and
// overlaid onto these objects in place when the site loads, so every page picks them up without code changes.
export const SECTIONS = {
  heroSection: { target: HERO_SECTION, kind: "object", title: "Home hero image, headline & page banners" },
  org: { target: KSMA_ORG, kind: "object", title: "Organisation details (names, phones, emails, addresses, payment instructions, logos)" },
  aboutKsma: { target: ABOUT_KSMA_CONTENT, kind: "object", title: "About KSMA page text" },
  coreValues: { target: CORE_VALUES, kind: "list", title: "Core values" },
  heroPillars: { target: HERO_PILLARS, kind: "list", title: "Home page pillars" },
  homeActivities: { target: HOME_ACTIVITIES, kind: "list", title: "Home page programmes / activities" },
  flagshipDrives: { target: FLAGSHIP_DRIVES, kind: "list", title: "Flagship drives" },
  eventsMeetings: { target: EVENTS_MEETINGS, kind: "list", title: "Events & meetings" },
  officeBearers: { target: OFFICE_BEARERS, kind: "list", title: "Office bearers (Committee page)" },
  steeringMembers: { target: STEERING_MEMBERS, kind: "list", title: "Steering committee" },
  executiveMembers: { target: EXECUTIVE_MEMBERS, kind: "list", title: "Executive members" },
  regionalCommittees: { target: REGIONAL_COMMITTEES, kind: "object", title: "District & Meghala committee members" },
  photoGallery: { target: PHOTO_GALLERY, kind: "list", title: "Photo gallery" },
  actionGallery: { target: ACTION_GALLERY, kind: "list", title: "Action gallery (home page)" },
  noticesList: { target: NOTICES_LIST, kind: "list", title: "Legacy sample notices (set to an empty list to hide them; use Notices for real ones)" },
};

const clone = (v) => JSON.parse(JSON.stringify(v));
const DEFAULTS = Object.fromEntries(Object.entries(SECTIONS).map(([k, s]) => [k, clone(s.target)]));
export const getDefault = (key) => clone(DEFAULTS[key]);

function apply(key, value) {
  const s = SECTIONS[key]; if (!s || value == null) return;
  if (s.kind === "object" && !Array.isArray(value)) Object.assign(s.target, value);
  else if (s.kind === "list" && Array.isArray(value)) { s.target.length = 0; s.target.push(...value); }
}
function resetAll() {
  for (const [k, s] of Object.entries(SECTIONS)) {
    if (s.kind === "object") { for (const x of Object.keys(s.target)) delete s.target[x]; Object.assign(s.target, clone(DEFAULTS[k])); }
    else { s.target.length = 0; s.target.push(...clone(DEFAULTS[k])); }
  }
}

const Ctx = createContext({ version: 0, reload: async () => {} });
export function SiteContentProvider({ children }) {
  const [version, setVersion] = useState(0);
  const reload = async () => {
    try { const site = await api("/api/site"); resetAll(); for (const [k, v] of Object.entries(site.content || {})) apply(k, v); setVersion((n) => n + 1); }
    catch { /* offline or first deploy: built-in content stays */ }
  };
  useEffect(() => { reload(); }, []);
  return <Ctx.Provider value={{ version, reload }}>{children}</Ctx.Provider>;
}
export const useSiteContent = () => useContext(Ctx);
