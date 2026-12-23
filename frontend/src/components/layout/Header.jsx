import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks as staticNavLinks } from "../../data/navigationData";
import {
  applicationService,
  productService,
} from "../../services/catalogService";
import Container from "../common/Container";
import Button from "../common/Button";

function BrandLogo({ light = false, onLogoClick }) {
  return (
    <Link
      to="/"
      onClick={() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        if (onLogoClick) onLogoClick();
      }}
      className="flex items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16]"
      aria-label="HF Power Technologies Home"
    >
      <img
        src="/demo/hf-power/logo/HFpowerlogo.png"
        alt="HF Power Technologies"
        className={`h-14 w-auto object-contain md:h-16 lg:h-18 ${
          light ? "rounded-[2px] bg-white px-3.5 py-2" : ""
        }`}
      />
    </Link>
  );
}

function Header({ onOpenEnquiry }) {
  const [navLinks, setNavLinks] = useState(staticNavLinks);
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileDropdown, setMobileDropdown] = useState(null);
  const navRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const loadMenu = async () => {
      try {
        const [prodRes, appRes] = await Promise.all([
          productService.listPublic(),
          applicationService.listPublic(),
        ]);
        if (!active) return;

        const prodItems = (prodRes?.items || [])
          .filter((p) => p.showInNavigation !== false)
          .map((p) => ({
            label: p.name,
            href: `/products/${p.slug}`,
          }));

        const appItems = (appRes?.items || [])
          .filter((a) => a.showInNavigation !== false)
          .map((a) => ({
            label: a.name,
            href: `/applications/${a.slug}`,
          }));

        setNavLinks(
          staticNavLinks.map((item) => {
            if (item.label === "Products" && prodItems.length > 0) {
              return { ...item, dropdown: prodItems };
            }
            if (item.label === "Applications" && appItems.length > 0) {
              return { ...item, dropdown: appItems };
            }
            return item;
          })
        );
      } catch {
        // Keep static navLinks if backend is offline
      }
    };
    loadMenu();
    return () => {
      active = false;
    };
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setOpenDropdown(null);
    setMobileOpen(false);

    if (href.startsWith("/#")) {
      const id = href.slice(2);
      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate(href);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full bg-white transition-shadow duration-200 ${
        isScrolled
          ? "border-b border-[#E5E5E5] shadow-[0_4px_16px_rgba(2,27,48,0.08)]"
          : "border-b border-[#E5E5E5]/60"
      }`}
    >
      <Container>
        <div className="flex h-[68px] items-center justify-between md:h-[72px] lg:h-[84px]">
          <BrandLogo
            onLogoClick={() => {
              setMobileOpen(false);
              setOpenDropdown(null);
            }}
          />

          {/* Desktop Navigation */}
          <nav
            ref={navRef}
            className="hidden items-center gap-7 lg:flex xl:gap-9"
            aria-label="Primary Navigation"
          >
            {navLinks.map((item) =>
              item.dropdown ? (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    aria-expanded={openDropdown === item.label}
                    aria-haspopup="true"
                    onClick={() =>
                      setOpenDropdown((prev) =>
                        prev === item.label ? null : item.label
                      )
                    }
                    className={`flex min-h-[44px] items-center gap-1.5 text-[15px] font-medium transition-colors hover:text-[#414854] cursor-pointer ${
                      openDropdown === item.label
                        ? "text-[#414854]"
                        : "text-[#20242A]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        openDropdown === item.label
                          ? "rotate-180 text-[#414854]"
                          : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {openDropdown === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.18 }}
                        className="absolute left-0 top-full z-50 w-72 border border-[#E5E5E5] bg-white py-2 shadow-lg"
                      >
                        {item.dropdown.map((sub) => (
                          <a
                            key={sub.label}
                            href={sub.href}
                            onClick={(e) => handleNavClick(e, sub.href)}
                            className="block border-l-2 border-transparent px-5 py-2.5 text-sm font-medium text-[#20242A] transition-colors hover:border-[#414854] hover:bg-[#F5F6F8]/60 hover:text-[#414854]"
                          >
                            {sub.label}
                          </a>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`relative flex min-h-[44px] items-center text-[15px] font-medium transition-colors hover:text-[#414854] ${
                    location.pathname === item.href
                      ? "text-[#414854]"
                      : "text-[#20242A]"
                  }`}
                >
                  {item.label}
                  {location.pathname === item.href && (
                    <span className="absolute bottom-2 left-0 right-0 h-[2px] bg-[#414854]" />
                  )}
                </a>
              )
            )}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:block">
            <Button variant="primary" onClick={() => navigate("/contact-us")}>
              <span>Request a Quote</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#E5E5E5] text-[#20242A] lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </Container>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#414854]/65"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="fixed inset-y-0 right-0 z-10 flex w-full max-w-sm flex-col bg-white p-6 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
                <BrandLogo
            onLogoClick={() => {
              setMobileOpen(false);
              setOpenDropdown(null);
            }}
          />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#E5E5E5] text-[#20242A] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav
                className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto"
                aria-label="Mobile Navigation"
              >
                {navLinks.map((item) =>
                  item.dropdown ? (
                    <div key={item.label} className="border-b border-[#E5E5E5]/70 py-1">
                      <button
                        type="button"
                        onClick={() =>
                          setMobileDropdown((prev) =>
                            prev === item.label ? null : item.label
                          )
                        }
                        className="flex min-h-[44px] w-full items-center justify-between text-left text-base font-medium text-[#20242A] cursor-pointer"
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            mobileDropdown === item.label
                              ? "rotate-180 text-[#414854]"
                              : ""
                          }`}
                        />
                      </button>
                      {mobileDropdown === item.label && (
                        <div className="mb-2 ml-3 flex flex-col gap-1 border-l-2 border-[#414854] pl-3">
                          {item.dropdown.map((sub) => (
                            <a
                              key={sub.label}
                              href={sub.href}
                              onClick={(e) => handleNavClick(e, sub.href)}
                              className="py-2 text-sm text-[#20242A] hover:text-[#414854]"
                            >
                              {sub.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href)}
                      className="flex min-h-[44px] items-center border-b border-[#E5E5E5]/70 text-base font-medium text-[#20242A] hover:text-[#414854]"
                    >
                      {item.label}
                    </a>
                  )
                )}
              </nav>

              <div className="pt-6">
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/contact-us");
                  }}
                >
                  <span>Request a Quote</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}

export { BrandLogo };
export default Header;
