import { createContext, useContext, useEffect, useState } from "react";
import { api, shrinkImage } from "./api";

export const PORTAL_AREAS = {
  "Thiruvananthapuram": [
    "Attingal",
    "Balaramapuram",
    "East",
    "Nedumangad",
    "North",
    "South",
    "West"
  ],
  "Kollam": [
    "Karunagapally",
    "Kollam",
    "Kottarakkara"
  ],
  "Pathanamthitta": [
    "Kozhenchery",
    "Pandalam",
    "Pathanamthitta",
    "Thiruvalla"
  ],
  "Alappuzha": [
    "Ambalapuzha",
    "Chengannur",
    "Cherthala",
    "Karthikapally",
    "Mavelikara"
  ],
  "Kottayam": [
    "Changanashery",
    "Eerattupetta",
    "Ettumanoor",
    "Kanjirappally",
    "Kottayam",
    "Vaikom"
  ],
  "Idukki": [
    "Adimali",
    "Kattappana",
    "Rajakkatt",
    "Thodupuzha"
  ],
  "Ernakulam": [
    "Aliuva East",
    "Aliuva West",
    "Aluva East",
    "Aluva West",
    "Angamaly",
    "Edappalli",
    "Edappally",
    "Ernakulam",
    "Kochi",
    "Muvattupuzha",
    "Paravur",
    "Pattimattam",
    "Perumbavoor",
    "Thripunithura"
  ],
  "Thrissur": [
    "Chalakudy",
    "Chavakkad",
    "Kodungallur",
    "Thalappully",
    "Thrissur"
  ],
  "Palakkad": [
    "Aalathur",
    "Alathur",
    "Chittur",
    "Mannarkkad",
    "Ottapalam",
    "Palakkad",
    "Pattambi"
  ],
  "Malappuram": [
    "Eranadu",
    "Kodotty",
    "Nilambur",
    "Perinthalmanna",
    "Ponnani",
    "Tirur",
    "Tirurangadi"
  ],
  "Kozhikode": [
    "Koyilandi",
    "Kuttiyadi",
    "Mukkam",
    "North",
    "South",
    "Vadakara"
  ],
  "Wayanad": [
    "Kalpetta",
    "Manathavady",
    "S Bathery"
  ],
  "Kannur": [
    "Kannur",
    "Koothuparamb-Iritty",
    "Koothuparambu-Iritty",
    "Pazhayangadi",
    "Thalassery",
    "Thaliparambu"
  ],
  "Kasaragod": [
    "Kanhangad",
    "Kasargode",
    "Trikaripur"
  ]
};

export const BUSINESS_TYPES = [
  { key: "bt1", en: "Metal / iron", ml: "ലോഹം / ഇരുമ്പ്", ta: "உலோகம் / இரும்பு" },
  { key: "bt2", en: "Paper & cardboard", ml: "പേപ്പർ & കാർഡ്ബോർഡ്", ta: "காகிதம் & அட்டை" },
  { key: "bt3", en: "Plastic & polymers", ml: "പ്ലാസ്റ്റിക്", ta: "பிளாஸ்டிக்" },
  { key: "bt4", en: "E-waste & appliances", ml: "ഇ-വേസ്റ്റ്", ta: "மின்-கழிவு" },
  { key: "bt5", en: "Mixed scrap & recycling", ml: "മിക്സഡ് സ്ക്രാപ്പ്", ta: "கலப்பு ஸ்கிராப்" },
];

export const STATUS_LABELS = {
  active: { en: "Membership Active", ml: "സജീവം", ta: "செயலில்", tone: "green" },
  unknown: { en: "Status Unconfirmed", ml: "സ്ഥിതി സ്ഥിരീകരിച്ചിട്ടില്ല", ta: "நிலை உறுதிப்படுத்தப்படவில்லை", tone: "slate" },
  due: { en: "Due (Unpaid)", ml: "കുടിശ്ശിക", ta: "நிலுவை", tone: "amber" },
  expired: { en: "Expired", ml: "കാലഹരണപ്പെട്ടു", ta: "காலாவதி", tone: "red" },
  pl: { en: "Pending Meghala Approval", ml: "മേഖലാ അനുമതി കാത്തിരിക്കുന്നു", ta: "மேகலா ஒப்புதல் நிலுவை", tone: "blue" },
  pd: { en: "Pending District Approval", ml: "ജില്ലാ അനുമതി കാത്തിരിക്കുന്നു", ta: "மாவட்ட ஒப்புதல் நிலுவை", tone: "blue" },
  ps: { en: "Pending State Approval", ml: "സംസ്ഥാന അനുമതി കാത്തിരിക്കുന്നു", ta: "மாநில ஒப்புதல் நிலுவை", tone: "blue" },
  pp: { en: "Approved – Fee Payment Pending", ml: "അംഗീകരിച്ചു – ഫീസ് അടയ്ക്കണം", ta: "ஒப்புதல் – கட்டணம் செலுத்த வேண்டும்", tone: "amber" },
  rej: { en: "Rejected", ml: "നിരസിച്ചു", ta: "நிராகரிக்கப்பட்டது", tone: "red" },
  tdel: { en: "Temporarily Removed", ml: "താൽക്കാലികമായി നീക്കി", ta: "தற்காலிகமாக நீக்கப்பட்டது", tone: "slate" },
  del: { en: "Removed (Permanent)", ml: "സ്ഥിരമായി നീക്കി", ta: "நிரந்தரமாக நீக்கப்பட்டது", tone: "red" },
  corr: { en: "Correction Requested", ml: "തിരുത്തൽ ആവശ്യപ്പെട്ടു", ta: "திருத்தம் கோரப்பட்டது", tone: "amber" },
  expiring: { en: "Active – Renewal Due Soon", ml: "സജീവം – ഉടൻ പുതുക്കണം", ta: "செயலில் – விரைவில் புதுப்பிக்கவும்", tone: "amber" },
  p_pending: { en: "Payment pending", ml: "അടയ്ക്കാനുണ്ട്", ta: "செலுத்த வேண்டும்", tone: "amber" },
  p_sub: { en: "Submitted for verification", ml: "പരിശോധനയ്ക്ക് സമർപ്പിച്ചു", ta: "சரிபார்ப்பிற்கு அனுப்பப்பட்டது", tone: "blue" },
  p_ok: { en: "Payment successful", ml: "പേയ്മെന്റ് വിജയകരം", ta: "கட்டணம் வெற்றி", tone: "green" },
};

const PortalContext = createContext(null);
const STATUS_TO_UI = { application: "pl", pending_meghala: "pl", pending_district: "pd", pending_state: "ps", correction: "corr", fee_pending: "pp", rejected: "rej", suspended: "tdel", removed: "del" };
const MEMBERSHIP_TO_UI = { active: "active", expiring: "expiring", expired: "expired", unconfirmed: "unknown" };

function toMember(m) {
  const st = m.status === "active" ? (MEMBERSHIP_TO_UI[m.membership_state] || "unknown") : (STATUS_TO_UI[m.status] || "unknown");
  return {
    ...m, id: m.id, name: m.full_name || "", biz: m.business_name || "", btype: m.business_type || "bt5", dob: m.date_of_birth || "",
    baddr: m.business_address || "", addr: m.home_address || "", mobile: m.phone || "", dist: m.district || "", area: m.meghala || "",
    st, no: m.ksma_no || "", valid: m.subscription_expiry || "", issue: m.registered_at || "", verifyCode: m.verify_code || "", statusNote: m.status_note || "",
    photo: m.photo_key ? `/api/files/${m.photo_key}` : "", role: "member",
  };
}
export function toUser(user) {
  if (!user) return null;
  const member = user.member ? toMember(user.member) : null;
  const role = user.role === "meghala" ? "local" : user.role;
  return {
    ...(member || {}), id: member?.id || user.id, accountId: user.id, memberId: user.memberId, mobile: user.loginId, loginId: user.loginId,
    role, apiRole: user.role, dist: user.district || member?.dist || "", area: user.meghala || member?.area || "", district: user.district, meghala: user.meghala,
    name: member?.name || user.displayName || "Committee", st: member?.st || "active", mustChangePassword: user.mustChangePassword, linked: user.linked || [],
  };
}
// Keep the static district/Meghala lookup (used by selectors across the site) in sync with the database.
function syncAreas(chapters) {
  for (const k of Object.keys(PORTAL_AREAS)) delete PORTAL_AREAS[k];
  for (const c of chapters) (PORTAL_AREAS[c.district] ||= []).push(c.meghala);
}

export function PortalProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [notices, setNotices] = useState([]);
  const [payments, setPayments] = useState([]);
  const [settings, setSettings] = useState({ fee_paise: 100000, validity_years: 2, registration_open: true, online_payments: false });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const fail = (e) => { setError(e.message); return false; };

  const mapNotice = (n) => ({ ...n, dist: n.district || "", tags: [n.category, "Official", n.level], metaLeft: [n.district, n.meghala, String(n.created_at || "").slice(0, 10)].filter(Boolean).join(" • "), fullText: n.summary, accent: n.is_important ? "amber" : n.level === "meghala" ? "green" : "blue", action: "View" });
  const loadNotices = async () => { const d = await api("/api/notices"); setNotices(d.notices || []); };
  const loadChapters = async () => {
    // Only replace the built-in lists when the backend really answered with chapters (a static preview such as Vercel has no /api).
    const d = await api("/api/chapters");
    const list = Array.isArray(d.chapters) ? d.chapters : [];
    if (list.length) { syncAreas(list); setChapters(list); }
  };
  const loadPayments = async () => { try { const d = await api("/api/payments"); setPayments(d.payments || []); } catch (e) { fail(e); } };
  const refreshUser = async () => { const { user } = await api("/api/auth/me"); const mapped = toUser(user); setCurrentUser(mapped); return mapped; };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [site] = await Promise.all([api("/api/site"), loadChapters(), refreshUser(), loadNotices()]);
        if (alive) setSettings((s) => ({ ...s, ...site.settings }));
      } catch (e) { if (alive) setError(e.message); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  const login = async (mobile, password) => {
    try { const { user } = await api("/api/auth/login", { method: "POST", body: { mobile: mobile.trim(), password } }); const mapped = toUser(user); setCurrentUser(mapped); loadNotices().catch(() => {}); return { ok: true, user: mapped }; }
    catch (e) { return { ok: false, error: e.message }; }
  };
  const logout = async () => { try { await api("/api/auth/logout", { method: "POST", body: {} }); } finally { setCurrentUser(null); setPayments([]); loadNotices().catch(() => {}); } };
  const registerMember = async (form) => {
    try {
      const r = await api("/api/auth/register", { method: "POST", body: { name: form.name, mobile: form.mobile, password: form.password, email: form.email, dateOfBirth: form.dob, homeAddress: form.addr, business: form.biz, businessType: form.btype, businessAddress: form.baddr, district: form.dist, meghala: form.area } });
      if (form.photoFile) { try { await api("/api/profile/photo", { method: "POST", raw: await shrinkImage(form.photoFile), headers: { "content-type": "image/jpeg" } }); } catch { /* photo can be added later from the portal */ } }
      await refreshUser();
      return { ok: true, ref: r.reference };
    } catch (e) { return { ok: false, error: e.message }; }
  };
  const changePassword = async (current, next) => { try { await api("/api/auth/password", { method: "POST", body: { current, next } }); await refreshUser(); return { ok: true }; } catch (e) { return { ok: false, error: e.message }; } };
  const switchAccount = async (accountId) => { try { const { user } = await api("/api/auth/switch", { method: "POST", body: { accountId } }); const mapped = toUser(user); setCurrentUser(mapped); return mapped; } catch (e) { return fail(e); } };
  const submitInquiry = async (inquiry) => { try { const r = await api("/api/inquiries", { method: "POST", body: inquiry }); return { ok: true, reference: r.reference }; } catch (e) { setError(e.message); return { ok: false, error: e.message }; } };
  const updateMemberProfile = async (memberId, u) => {
    setError("");
    const body = {};
    if (u.name !== undefined) body.name = u.name;
    if (u.biz !== undefined) body.business = u.biz;
    if (u.btype !== undefined) body.businessType = u.btype;
    if (u.email !== undefined) body.email = u.email;
    if (u.dob !== undefined) body.dateOfBirth = u.dob;
    if (u.addr !== undefined) body.homeAddress = u.addr;
    if (u.baddr !== undefined) body.businessAddress = u.baddr;
    try { await api(`/api/members/${encodeURIComponent(memberId)}`, { method: "PATCH", body }); await refreshUser(); return true; }
    catch (e) { return fail(e); }
  };
  const uploadMemberPhoto = async (file) => { try { const d = await api("/api/profile/photo", { method: "POST", raw: await shrinkImage(file), headers: { "content-type": "image/jpeg" } }); await refreshUser(); return d.photoUrl; } catch (e) { fail(e); return ""; } };
  const resubmitApplication = async () => { try { await api(`/api/members/${currentUser.memberId}/resubmit`, { method: "POST", body: {} }); await refreshUser(); return true; } catch (e) { return fail(e); } };
  const submitPayment = async ({ mode, reference }) => { try { await api("/api/payments", { method: "POST", body: { mode, reference } }); await loadPayments(); return true; } catch (e) { return fail(e); } };
  const startOnlinePayment = async () => {
    try {
      const order = await api("/api/payments/razorpay/order", { method: "POST", body: {} });
      await new Promise((resolve, reject) => { if (window.Razorpay) return resolve(); const s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = resolve; s.onerror = () => reject(new Error("Could not load the payment window.")); document.head.appendChild(s); });
      return await new Promise((resolve) => {
        const rz = new window.Razorpay({ key: order.keyId, amount: order.amount, currency: "INR", order_id: order.orderId, name: "KSMA", description: "Membership fee",
          handler: async (r) => { try { await api("/api/payments/razorpay/verify", { method: "POST", body: r }); await refreshUser(); await loadPayments(); resolve(true); } catch (e) { fail(e); resolve(false); } },
          modal: { ondismiss: () => resolve(false) } });
        rz.open();
      });
    } catch (e) { return fail(e); }
  };

  const fee = settings.fee_paise / 100;
  return <PortalContext.Provider value={{
    currentUser, chapters, notices, customNotices: notices.filter((n) => n.audience === "public").map(mapNotice), payments, fee, settings, onlinePayments: !!settings.online_payments, users: [],
    loading, error, clearError: () => setError(""), login, logout, registerMember, changePassword, switchAccount, submitInquiry, updateMemberProfile, uploadMemberPhoto,
    resubmitApplication, submitPayment, startOnlinePayment, loadPayments, loadNotices, loadChapters, refreshUser, setSettings,
  }}>{children}</PortalContext.Provider>;
}
export function usePortal() { return useContext(PortalContext); }
