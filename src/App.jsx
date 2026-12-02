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

export default function App() {
  const [lang, setLang] = useState("en");
  const [membershipOpen, setMembershipOpen] = useState(false);

  return (
    <PortalProvider>
      <BrowserRouter>
        <ScrollToTop />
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
