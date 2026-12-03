import { createContext, useContext, useEffect, useState } from "react";

export const PORTAL_AREAS = {
  Thiruvananthapuram: ["Attingal", "Balaramapuram", "East", "Nedumangad", "North", "South", "West"],
  Kollam: ["Karunagappally", "Kollam", "Kottarakkara"],
  Pathanamthitta: ["Kozhenchery", "Pandalam", "Pathanamthitta", "Thiruvalla"],
  Alappuzha: ["Ambalapuzha", "Chengannur", "Cherthala", "Karthikapally", "Mavelikkara"],
  Kottayam: ["Pala", "Changanassery", "Erattupetta", "Ettumanoor", "Kanjirappally", "Kottayam", "Vaikom"],
  Idukki: ["Adimali", "Kattappana", "Rajakkad", "Thodupuzha"],
  Ernakulam: [
    "Aluva East",
    "Aluva West",
    "Angamaly",
    "Edappally",
    "Ernakulam",
    "Kochi",
    "Muvattupuzha",
    "Paravur",
    "Pattimattam",
    "Perumbavoor",
    "Thripunithura",
  ],
  Thrissur: ["Chalakudy", "Chavakkad", "Kodungallur", "Thalappilly", "Thrissur"],
  Palakkad: ["Alathur", "Chittur", "Mannarkkad", "Ottapalam", "Palakkad", "Pattambi"],
  Malappuram: ["Eranad", "Kondotty", "Nilambur", "Perinthalmanna", "Ponnani", "Tirur", "Tirurangadi"],
  Kozhikode: ["Koyilandi", "Kuttiyadi", "Mukkam", "North", "South", "Vadakara"],
  Wayanad: ["Kalpetta", "Mananthavady", "Sulthan Bathery"],
  Kannur: ["Kannur", "Koothuparambu-Iritty", "Pazhayangadi", "Taliparamba", "Thalassery"],
  Kasaragod: ["Kanhangad", "Kasaragod", "Trikaripur"],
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
  due: { en: "Due (Unpaid)", ml: "കുടിശ്ശിക", ta: "நிலுவை", tone: "amber" },
  expired: { en: "Expired", ml: "കാലഹരണപ്പെട്ടു", ta: "காலாவதி", tone: "red" },
  pl: { en: "Pending Meghala Approval", ml: "മേഖലാ അനുമതി കാത്തിരിക്കുന്നു", ta: "மேகலா ஒப்புதல் நிலுவை", tone: "blue" },
  pd: { en: "Pending District Approval", ml: "ജില്ലാ അനുമതി കാത്തിരിക്കുന്നു", ta: "மாவட்ட ஒப்புதல் நிலுவை", tone: "blue" },
  ps: { en: "Pending State Approval", ml: "സംസ്ഥാന അനുമതി കാത്തിരിക്കുന്നു", ta: "மாநில ஒப்புதல் நிலுவை", tone: "blue" },
  pp: { en: "Approved – Fee Payment Pending", ml: "അംഗീകരിച്ചു – ഫീസ് അടയ്ക്കണം", ta: "ஒப்புதல் – கட்டணம் செலுத்த வேண்டும்", tone: "amber" },
  rej: { en: "Rejected", ml: "നിരസിച്ചു", ta: "நிராகரிக்கப்பட்டது", tone: "red" },
  tdel: { en: "Temporarily Removed", ml: "താൽക്കാലികമായി നീക്കി", ta: "தற்காலிகமாக நீக்கப்பட்டது", tone: "slate" },
  del: { en: "Removed (Permanent)", ml: "സ്ഥിരമായി നീക്കി", ta: "நிரந்தரமாக நீக்கப்பட்டது", tone: "red" },
  p_pending: { en: "Payment pending", ml: "അടയ്ക്കാനുണ്ട്", ta: "செலுத்த வேண்டும்", tone: "amber" },
  p_sub: { en: "Submitted for verification", ml: "പരിശോധനയ്ക്ക് സമർപ്പിച്ചു", ta: "சரிபார்ப்பிற்கு அனுப்பப்பட்டது", tone: "blue" },
  p_ok: { en: "Payment successful", ml: "പേയ്മെന്റ് വിജയകരം", ta: "கட்டணம் வெற்றி", tone: "green" },
};

const INITIAL_USERS = [
  { id: 1, name: "Abdul Rahman", mobile: "9000000001", biz: "Rahman Scrap Traders", area: "Pala", dist: "Kottayam", st: "active", no: "001001", issue: "2026-04-01", valid: "2028-03-31", role: "member", btype: "bt1", h: ["Approved"] },
  { id: 15, name: "Shabeer", mobile: "9446964444", biz: "ECO PEACE RECYCLERS", baddr: "Mudickal PO, Perumbavoor", area: "Perumbavoor", dist: "Ernakulam", st: "active", no: "001454", issue: "2026-01-01", valid: "2028-12-31", photo: "/images/committee/photo-3.jpg", role: "member", btype: "bt5", h: ["Approved"] },
  { id: 2, name: "Suresh Kumar", mobile: "9000000002", biz: "SK Metals", area: "Pala", dist: "Kottayam", st: "active", no: "AKD-1002", issue: "2025-04-01", valid: "2026-11-05", role: "member", btype: "bt2", h: ["Approved"] },
  { id: 3, name: "Mohammed Ali", mobile: "9000000003", biz: "Ali Recyclers", area: "Pala", dist: "Kottayam", st: "due", no: "AKD-1003", issue: "2024-05-01", valid: "2026-04-30", role: "member", btype: "bt3", h: ["Approved"] },
  { id: 4, name: "Joseph Thomas", mobile: "9000000004", biz: "JT Paper & Scrap", area: "Pala", dist: "Kottayam", st: "pl", no: "", valid: "", role: "member", btype: "bt2", h: ["Submitted"] },
  { id: 5, name: "Biju P", mobile: "9000000005", biz: "Biju Iron Mart", area: "Ettumanoor", dist: "Kottayam", st: "pd", no: "", valid: "", role: "member", btype: "bt1", h: ["Submitted", "Meghala approved"] },
  { id: 6, name: "Anil Nair", mobile: "9000000006", biz: "Nair Traders", area: "Vaikom", dist: "Kottayam", st: "ps", no: "", valid: "", role: "member", btype: "bt4", h: ["Submitted", "Meghala approved", "District approved"] },
  { id: 7, name: "Mary Joseph", mobile: "9000000007", biz: "MJ Recyclers", area: "Pala", dist: "Kottayam", st: "pp", no: "", valid: "", role: "member", btype: "bt5", h: ["Submitted", "Meghala approved", "District approved", "State approved"] },
  { id: 8, name: "Rajan K", mobile: "9000000008", biz: "RK Scrap", area: "Pala", dist: "Kottayam", st: "tdel", no: "AKD-1008", valid: "2027-01-31", role: "member", btype: "bt1", h: ["Approved", "Temp removed"] },
  { id: 10, link: 12, name: "Meghala Committee – Pala, Kottayam", mobile: "9000000010", dist: "Kottayam", area: "Pala", role: "local" },
  { id: 12, link: 10, name: "Meghala Admin – Pala (member)", mobile: "9000000010", biz: "Pala Scrap Traders", area: "Pala", dist: "Kottayam", st: "active", no: "AKD-1012", issue: "2025-04-01", valid: "2027-03-31", role: "member", btype: "bt5", h: ["Approved", "Active"] },
  { id: 20, link: 13, name: "District Committee – Kottayam", mobile: "9000000020", dist: "Kottayam", role: "district" },
  { id: 13, link: 20, name: "District Admin – Kottayam (member)", mobile: "9000000020", biz: "Kottayam Metals", area: "Pala", dist: "Kottayam", st: "active", no: "AKD-1013", issue: "2025-04-01", valid: "2027-03-31", role: "member", btype: "bt1", h: ["Approved", "Active"] },
  { id: 30, link: 14, name: "State Committee", mobile: "9000000030", role: "state" },
  { id: 14, link: 30, name: "State Admin (member)", mobile: "9000000030", biz: "Kerala Recyclers", area: "Pala", dist: "Kottayam", st: "active", no: "AKD-1014", issue: "2025-04-01", valid: "2027-03-31", role: "member", btype: "bt5", h: ["Approved", "Active"] },
  { id: 40, name: "System Admin", mobile: "9000000040", role: "admin" },
];

const INITIAL_PAYS = [
  { id: 1, mid: 1, st: "p_ok", ref: "SIM-0001", amt: 1000 },
  { id: 2, mid: 2, st: "p_pending", ref: "", amt: 1000 },
  { id: 3, mid: 3, st: "p_pending", ref: "", amt: 1000 },
  { id: 4, mid: 7, st: "p_pending", ref: "", amt: 1000 },
];

const INITIAL_ALERTS = [
  { id: 1, mid: 1, text: "Your membership is approved.", read: false },
  { id: 2, mid: 2, text: "Renewal reminder: please pay before 2026-12-31.", read: false },
  { id: 3, mid: 3, text: "Membership fee is due. Pay online to restore your card.", read: false },
  { id: 4, mid: 7, text: "Application approved by State Committee. Fee payment pending.", read: false },
];

const PortalContext = createContext(null);

const STORAGE_KEY = "ksma_portal_state_v3";

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function PortalProvider({ children }) {
  const saved = loadSavedState();
  const [users, setUsers] = useState(saved?.users || INITIAL_USERS);
  const [pays, setPays] = useState(saved?.pays || INITIAL_PAYS);
  const [alerts, setAlerts] = useState(saved?.alerts || INITIAL_ALERTS);
  const [customNotices, setCustomNotices] = useState(saved?.customNotices || []);
  const [fee, setFee] = useState(saved?.fee || 1000);
  const [currentUserId, setCurrentUserId] = useState(saved?.currentUserId || null);
  const [logs, setLogs] = useState(saved?.logs || ["System initialised (demo)"]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ users, pays, alerts, customNotices, fee, currentUserId, logs })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [users, pays, alerts, customNotices, fee, currentUserId, logs]);

  const resetDemoData = () => {
    setUsers(INITIAL_USERS);
    setPays(INITIAL_PAYS);
    setAlerts(INITIAL_ALERTS);
    setCustomNotices([]);
    setFee(1000);
    setLogs(["Demo data reset"]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const updateMemberProfile = (memberId, updates) => {
    setUsers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, ...updates } : m))
    );
    setLogs((prev) => [...prev, `Profile updated for member #${memberId}`]);
  };

  const currentUser = users.find((u) => u.id === currentUserId) || null;

  const login = (mobile, password, lang = "en") => {
    const mob = mobile.trim();
    const candidates = users.filter((m) => m.mobile === mob && m.st !== "del");
    const match = candidates.sort((a, b) => (a.role === "member" ? 1 : 0) - (b.role === "member" ? 1 : 0))[0];
    if (!match || password !== (match.pw || "demo123")) {
      const msg =
        lang === "ml"
          ? "മൊബൈൽ നമ്പറോ പാസ്‌വേഡോ തെറ്റാണ്."
          : lang === "ta"
          ? "மொபைல் எண் அல்லது கடவுச்சொல் தவறானது."
          : "Mobile number or password is incorrect.";
      return { ok: false, error: msg };
    }
    if (match.st === "tdel") {
      const msg =
        lang === "ml"
          ? "നിങ്ങളുടെ അംഗത്വം താൽക്കാലികമായി നീക്കിയിരിക്കുകയാണ്. മേഖലാ കമ്മിറ്റിയുമായി ബന്ധപ്പെടുക."
          : lang === "ta"
          ? "உங்கள் உறுப்பினர் தற்காலிகமாக நீக்கப்பட்டுள்ளது. மேகலா குழுவைத் தொடர்பு கொள்ளவும்."
          : "Your membership is temporarily removed. Contact your Meghala Committee.";
      return { ok: false, error: msg };
    }
    setCurrentUserId(match.id);
    return { ok: true, user: match };
  };

  const logout = () => setCurrentUserId(null);

  const switchLinkedAccount = () => {
    if (!currentUser?.link) return;
    setCurrentUserId(currentUser.link);
    setLogs((prev) => [...prev, `${currentUser.name} switched account`]);
  };

  const registerMember = (form, lang = "en") => {
    const mob = form.mobile.trim();
    if (users.some((u) => u.mobile === mob && u.st !== "del")) {
      const msg =
        lang === "ml"
          ? "ഈ മൊബൈൽ നമ്പർ ഇതിനകം രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്."
          : lang === "ta"
          ? "இந்த மொபைல் எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது."
          : "This mobile number is already registered.";
      return { ok: false, error: msg };
    }
    const id = (Date.now() % 100000) + 100;
    const newMember = {
      id,
      name: form.name.trim(),
      mobile: mob,
      dob: form.dob || "",
      addr: form.addr.trim(),
      baddr: form.baddr.trim(),
      biz: form.biz.trim(),
      btype: form.btype || "bt5",
      dist: form.dist,
      area: form.area,
      photo: form.photo || "",
      pw: form.password,
      st: "pl",
      no: "",
      valid: "",
      role: "member",
      h: ["Submitted"],
    };
    setUsers((prev) => [...prev, newMember]);
    setLogs((prev) => [...prev, `New application AKD-APP-${id}: ${newMember.name}`]);
    return { ok: true, ref: `AKD-APP-${id}`, member: newMember };
  };

  const approveMember = (memberId, approved) => {
    setUsers((prev) =>
      prev.map((m) => {
        if (m.id !== memberId) return m;
        if (!approved) {
          return { ...m, st: "rej", h: [...(m.h || []), "Rejected"] };
        }
        if (m.st === "pl") return { ...m, st: "pd", h: [...(m.h || []), "Meghala approved"] };
        if (m.st === "pd") return { ...m, st: "ps", h: [...(m.h || []), "District approved"] };
        return { ...m, st: "pp", h: [...(m.h || []), "State approved"] };
      })
    );
    const target = users.find((m) => m.id === memberId);
    if (approved && target?.st === "ps") {
      setPays((prev) => [
        ...prev,
        { id: (Date.now() % 100000) + 10, mid: memberId, st: "p_pending", ref: "", amt: fee },
      ]);
      setAlerts((prev) => [
        ...prev,
        { id: Date.now(), mid: memberId, text: "State approved. Please pay membership fee.", read: false },
      ]);
    }
    setLogs((prev) => [
      ...prev,
      `${currentUser?.role || "committee"}: ${approved ? "approved" : "rejected"} ${target?.name || memberId}`,
    ]);
  };

  const computeCycleDates = () => {
    const now = new Date();
    const issue = now.toISOString().slice(0, 10);
    const exp = new Date(now);
    exp.setFullYear(exp.getFullYear() + 2);
    exp.setDate(exp.getDate() - 1);
    return { issue, valid: exp.toISOString().slice(0, 10) };
  };

  const activateMemberCertificate = (memberId, note = "Payment completed — Certificate renewed") => {
    const { issue, valid } = computeCycleDates();
    setUsers((prev) =>
      prev.map((m) =>
        m.id === memberId
          ? {
              ...m,
              st: "active",
              no: m.no || String(1000 + m.id).padStart(6, "0"),
              issue,
              valid,
              h: [...(m.h || []), note],
            }
          : m
      )
    );
  };

  const submitPayment = (payId) => {
    const pay = pays.find((p) => p.id === payId);
    const targetMid = pay?.mid || currentUserId;
    const txRef = `RZP-${Date.now().toString().slice(-6)}`;
    if (pay) {
      setPays((prev) =>
        prev.map((p) => (p.id === payId ? { ...p, st: "p_ok", ref: txRef } : p))
      );
    } else if (targetMid) {
      setPays((prev) => [
        ...prev,
        { id: (Date.now() % 100000) + 10, mid: targetMid, st: "p_ok", ref: txRef, amt: fee },
      ]);
    }
    if (targetMid) {
      activateMemberCertificate(targetMid, `Online payment ${txRef} — Certificate renewed`);
      setAlerts((prev) => [
        ...prev,
        {
          id: Date.now(),
          mid: targetMid,
          text: `Payment successful (${txRef}). Membership renewed and certificate updated.`,
          read: false,
        },
      ]);
      setLogs((prev) => [...prev, `Online payment ${txRef} captured for member #${targetMid} — Certificate reset`]);
    }
    return txRef;
  };

  const renewCurrentMembership = (memberId) => {
    const existingPending = pays.find(
      (p) => p.mid === memberId && (p.st === "p_pending" || p.st === "p_sub")
    );
    return submitPayment(existingPending?.id);
  };

  const verifyPayment = (payId) => {
    const pay = pays.find((p) => p.id === payId);
    if (!pay) return;
    const txRef = `SIM-${1000 + payId}`;
    setPays((prev) =>
      prev.map((p) =>
        p.id === payId ? { ...p, st: "p_ok", ref: txRef } : p
      )
    );
    activateMemberCertificate(pay.mid, "Payment verified — Certificate issued");
    setAlerts((prev) => [
      ...prev,
      { id: Date.now(), mid: pay.mid, text: "Payment verified. Digital membership card issued.", read: false },
    ]);
    setLogs((prev) => [...prev, `Payment verified for member #${pay.mid}`]);
  };

  const publishNotice = (notice) => {
    const rawLevel = notice.level || "state";
    const level = rawLevel === "local" ? "meghala" : rawLevel;
    const dist = level !== "state" ? notice.dist || "" : "";
    const meghala = level === "meghala" ? notice.meghala || "" : "";
    const today = new Date().toISOString().slice(0, 10);
    const metaParts = [dist, meghala, today].filter(Boolean);
    const item = {
      id: `not-custom-${Date.now()}`,
      level,
      dist,
      meghala,
      category: notice.category || "General",
      tags: [notice.category || "General", "Official", level],
      title: notice.title,
      summary: notice.summary,
      metaLeft: metaParts.join(" • "),
      action: "View",
      accent: notice.important ? "amber" : level === "meghala" ? "green" : "blue",
      fullText: notice.summary,
    };
    setCustomNotices((prev) => [item, ...prev]);
    setLogs((prev) => [...prev, `Notice published (${level}): ${notice.title}`]);
  };

  const markAlertRead = (id) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  return (
    <PortalContext.Provider
      value={{
        users,
        pays,
        alerts,
        customNotices,
        fee,
        setFee,
        currentUser,
        logs,
        login,
        logout,
        switchLinkedAccount,
        registerMember,
        approveMember,
        submitPayment,
        renewCurrentMembership,
        verifyPayment,
        publishNotice,
        markAlertRead,
        updateMemberProfile,
        resetDemoData,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  return useContext(PortalContext);
}
