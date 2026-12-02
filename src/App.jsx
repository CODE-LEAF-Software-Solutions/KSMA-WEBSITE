import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { PortalProvider } from "./data/portalStore";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MembershipModal from "./components/MembershipModal";
import Home from "./pages/Home";
import WhoWeAre from "./pages/WhoWeAre";
import AboutAakrikada from "./pages/AboutAakrikada";
import Activities from "./pages/Activities";
import Committee from "./pages/Committee";
import Gallery from "./pages/Gallery";
import Notices from "./pages/Notices";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Portal from "./pages/Portal";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function ScrollRevealController() {
  const { pathname } = useLocation();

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
    }, 1800);

    return () => {
      window.clearTimeout(fallbackTimer);
      observer.disconnect();
    };
  }, [pathname]);

  return null;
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

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("ksma_lang", lang);
    } catch {
      // ignore
    }
  }, [lang]);

  return (
    <PortalProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ScrollRevealController />
        <Navbar
          lang={lang}
          setLang={setLang}
          onOpenMembership={() => setMembershipOpen(true)}
        />
        <main>
          <Routes>
            <Route
              path="/"
              element={<Home lang={lang} onOpenMembership={() => setMembershipOpen(true)} />}
            />
            <Route
              path="/who-we-are"
              element={<WhoWeAre lang={lang} onOpenMembership={() => setMembershipOpen(true)} />}
            />
            <Route
              path="/about-aakrikada"
              element={<AboutAakrikada lang={lang} onOpenMembership={() => setMembershipOpen(true)} />}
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
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer lang={lang} />
        <MembershipModal
          lang={lang}
          open={membershipOpen}
          onClose={() => setMembershipOpen(false)}
        />
      </BrowserRouter>
    </PortalProvider>
  );
}
