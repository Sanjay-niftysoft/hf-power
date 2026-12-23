import { ArrowUp, ArrowUpRight, Mail, Phone } from "lucide-react";
import { footerLinks } from "../../data/navigationData";
import Container from "../common/Container";
import { BrandLogo } from "./Header";

function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#414854] text-white">
      <Container className="py-8 md:py-10">
        {/* Top 4-column grid */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand */}
          <div>
            <BrandLogo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white">
              Industrial induction heating systems and power converters, made in
              Chennai since 2000.
            </p>
          </div>

          {/* Column 2: Products */}
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-[2px] w-5 bg-white"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold tracking-wide text-white">
                Products
              </h3>
            </div>
            <ul className="mt-3 space-y-1.5">
              {footerLinks.products.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm text-white/90 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-[2px] w-5 bg-white"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold tracking-wide text-white">
                Company
              </h3>
            </div>
            <ul className="mt-3 space-y-1.5">
              {footerLinks.company.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm text-white/90 transition-colors hover:text-white hover:underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Visit Us */}
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-[2px] w-5 bg-white"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold tracking-wide text-white">
                Visit Us
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white">
              {footerLinks.contact.address}
            </p>
            <a
              href="https://maps.google.com/?q=HF+Power+Technologies+Chennai"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:underline"
            >
              <span>Get Directions</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Middle Contact Bar */}
        <div className="mt-6 grid grid-cols-1 divide-y divide-white/15 rounded-[4px] border border-white/15 bg-[#353B45] md:grid-cols-3 md:divide-x md:divide-y-0">
          <a
            href={`mailto:${footerLinks.contact.email}`}
            className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-[#6B7280]/40"
          >
            <Mail className="h-5 w-5 shrink-0 text-white" />
            <div>
              <span className="block text-[11px] font-semibold tracking-[0.12em] text-white/80 uppercase">
                EMAIL US
              </span>
              <span className="text-sm font-semibold text-white">
                {footerLinks.contact.email}
              </span>
            </div>
          </a>

          <a
            href={`tel:${footerLinks.contact.phones[0].replace(/\s+/g, "")}`}
            className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-[#6B7280]/40"
          >
            <Phone className="h-5 w-5 shrink-0 text-white" />
            <div>
              <span className="block text-[11px] font-semibold tracking-[0.12em] text-white/80 uppercase">
                CALL US
              </span>
              <span className="text-sm font-semibold text-white">
                {footerLinks.contact.phones[0]}
              </span>
            </div>
          </a>

          <a
            href={`tel:${footerLinks.contact.phones[1].replace(/\s+/g, "")}`}
            className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-[#6B7280]/40"
          >
            <Phone className="h-5 w-5 shrink-0 text-white" />
            <div>
              <span className="block text-[11px] font-semibold tracking-[0.12em] text-white/80 uppercase">
                ALTERNATE NUMBER
              </span>
              <span className="text-sm font-semibold text-white">
                {footerLinks.contact.phones[1]}
              </span>
            </div>
          </a>
        </div>

        {/* Bottom bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-4 sm:flex-row">
          <p className="text-xs text-white">
            &copy; {new Date().getFullYear()} HF Power Technologies. All rights
            reserved.{" "}
            <a
              href="https://www.niftysoft.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline hover:text-[#F5F6F8]"
            >
              Developed by Niftysoft
            </a>
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex min-h-[44px] items-center gap-3 text-xs font-semibold text-white transition-colors hover:text-[#F5F6F8] cursor-pointer"
          >
            <span>Back to top</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#980E16] text-white transition-colors hover:bg-[#780B12]">
              <ArrowUp className="h-4 w-4" />
            </span>
          </button>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
