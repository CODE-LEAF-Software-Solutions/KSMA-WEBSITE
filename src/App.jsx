import { Fragment, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { CheckCircle2, X } from "lucide-react";
import { PortalProvider } from "./data/portalStore";
import { ScopeProvider, getUnitDisplayName, useScope } from "./data/unitScope";
import { tx } from "./data/translations";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MembershipModal from "./components/MembershipModal";
import HelpModal from "./components/HelpModal";
import Home from "./pages/Home";
import WhoWeAre from "./pages/WhoWeAre";
import Activities from "./pages/Activities";
import Committee from "./pages/Committee";
import Gallery from "./pages/Gallery";
import Notices from "./pages/Notices";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Portal from "./pages/Portal";
import Verify from "./pages/Verify";
import Admin from "./pages/Admin";
import { SiteContentProvider, useSiteContent } from "./data/siteContent";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ScrollRevealController() {
  const { pathname } = useLocation();
  const { scope } = useScope();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const targets = Array.from(
      document.querySelectorAll(
        "main .ks-section:not(.ks-hero), main .ks-event-card, main .ks-member-card, main .ks-notice-card, main .ks-value-card, main .ks-quote-card, main .ks-flag-card, main .ks-gallery-tile, main .ks-photo-card, main .ks-dark-banner, main .ks-vm-card, main .ks-dir-stat"
      )
    );
    if (!targets.length) return;

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("ks-anim-ready");
    targets.forEach((el, idx) => {
      const rect = el.getBoundingClientRect();
      el.classList.add("ks-reveal");
      el.style.setProperty("--ks-delay", `${Math.min((idx % 6) * 55, 275)}ms`);
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add("is-visible");
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el) => {
      if (!el.classList.contains("is-visible")) {
        observer.observe(el);
      }
    });

    const fallbackTimer = window.setTimeout(() => {
      targets.forEach((el) => el.classList.add("is-visible"));
    }, 1200);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [pathname, scope.level, scope.district, scope.meghala]);

  return null;
}

function ScopeSwitchToast({ lang }) {
  const { switchBanner, dismissBanner } = useScope();
  if (!switchBanner) return null;

  return (
    <div key={switchBanner.stamp} className="ks-scope-toast" role="status" aria-live="polite">
      <CheckCircle2 size={18} color="#4ade80" />
      <div>
        <small>
          {tx(lang, "SHOWCASE UPDATED", "പ്രദർശന തലം മാറ്റി", "காட்சி நிலை மாற்றப்பட்டது")}
        </small>
        <strong>{getUnitDisplayName(switchBanner, lang)}</strong>
      </div>
      <button type="button" onClick={dismissBanner} aria-label={tx(lang, "Dismiss", "അടയ്ക്കുക", "மூடு")}>
        <X size={14} />
      </button>
    </div>
  );
}

// Re-renders the public site when admin-edited content has loaded (content lives in the shared data objects).
function Keyed({ children }) {
  const { version } = useSiteContent();
  return <Fragment key={version}>{children}</Fragment>;
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("ksma_lang") || "en";
    } catch {
      return "en";
    }
  });
  const [membershipOpen, setMembershipOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("ksma_lang", lang);
    } catch {
      // ignore
    }
  }, [lang]);

  return (
    <SiteContentProvider>
    <PortalProvider>
      <ScopeProvider>
        <BrowserRouter>
          <Keyed>
          <ScrollToTop />
          <ScrollRevealController />
          <Navbar
            lang={lang}
            setLang={setLang}
            onOpenMembership={() => setMembershipOpen(true)}
            onOpenHelp={() => setHelpOpen(true)}
          />
          <main>
            <Routes>
              <Route
                path="/"
                element={
                  <Home
                    lang={lang}
                    onOpenMembership={() => setMembershipOpen(true)}
                    onOpenHelp={() => setHelpOpen(true)}
                  />
                }
              />
              <Route
                path="/who-we-are"
                element={<WhoWeAre lang={lang} onOpenMembership={() => setMembershipOpen(true)} />}
              />
              <Route
                path="/activities"
                element={<Activities lang={lang} onOpenMembership={() => setMembershipOpen(true)} />}
              />
              <Route path="/committee" element={<Committee lang={lang} />} />
              <Route path="/gallery" element={<Gallery lang={lang} />} />
              <Route path="/notices" element={<Notices lang={lang} />} />
              <Route path="/contact" element={<Contact lang={lang} />} />
              <Route path="/login" element={<Login lang={lang} />} />
              <Route path="/register" element={<Register lang={lang} />} />
              <Route path="/portal" element={<Portal lang={lang} />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/admin/:section" element={<Admin />} />
              <Route path="/verify" element={<Verify lang={lang} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer lang={lang} onOpenHelp={() => setHelpOpen(true)} />
          <ScopeSwitchToast lang={lang} />
          <HelpModal
            lang={lang}
            open={helpOpen}
            onClose={() => setHelpOpen(false)}
          />
          <MembershipModal
            lang={lang}
            open={membershipOpen}
            onClose={() => setMembershipOpen(false)}
          />
          </Keyed>
        </BrowserRouter>
      </ScopeProvider>
    </PortalProvider>
    </SiteContentProvider>
  );
}
