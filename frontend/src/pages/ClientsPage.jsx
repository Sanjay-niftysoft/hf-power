import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import Container from "../components/common/Container";
import ContactCTA from "../components/home/ContactCTA";
import {
  clientService,
  resolveClientLogoUrl,
} from "../services/clientService";

const DEFAULT_SETTINGS = {
  heroHeading: "Our Clients",
  eyebrow: "OUR CLIENTS",
  heading: "Our",
  highlightedHeading: "Valuable Clients",
  description:
    "We work with businesses across diverse industries, providing induction heating equipment, metal melting and customised manufacturing solutions.",
  showCompanyNames: false,
  isVisible: true,
};

function ClientsPage() {
  const { onOpenEnquiry } = useOutletContext() || {};
  const [clients, setClients] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Clients | HF Power Technologies";
    let active = true;
    const load = async () => {
      try {
        const [listRes, setRes] = await Promise.all([
          clientService.getPublic("page"),
          clientService.getPublicSettings(),
        ]);
        if (active && listRes?.items) setClients(listRes.items);
        if (active && setRes?.settings) {
          setSettings({ ...DEFAULT_SETTINGS, ...setRes.settings });
        }
      } catch {
        // leave empty on error
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Hero Banner matching Industries & Gallery */}
      <section
        className="relative flex h-[150px] w-full items-center overflow-hidden md:h-[180px] lg:h-[200px]"
        style={{
          background:
            "radial-gradient(circle at center, #F5F6F8 0%, #E5E7EB 55%, #D1D5DB 100%)",
        }}
      >
        <Container className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-5xl text-center"
          >
            <h1
              className="font-heading font-bold leading-tight tracking-[-0.02em] text-black"
              style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
            >
              {settings.heroHeading}
            </h1>
            <div className="mx-auto mt-2.5 h-[2px] w-10 bg-[#980E16]" />
          </motion.div>
        </Container>
      </section>

      {/* Clients Logo Showcase */}
      {settings.isVisible && (
        <section className="bg-white py-14 md:py-20">
          <Container>
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <div className="mb-3 flex items-center justify-center gap-3">
                <span className="inline-block h-[2px] w-7 bg-[#980E16]" />
                <span className="text-xs font-semibold tracking-[0.14em] text-[#20242A] uppercase">
                  {settings.eyebrow}
                </span>
                <span className="inline-block h-[2px] w-7 bg-[#980E16]" />
              </div>
              <h2
                className="font-heading font-bold leading-tight tracking-[-0.02em] text-[#20242A]"
                style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
              >
                {settings.heading}{" "}
                <span className="text-[#980E16]">
                  {settings.highlightedHeading}
                </span>
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[#414854] md:text-[17px]">
                {settings.description}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-lg border border-[#E5E7EB] bg-[#F5F6F8]"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {clients.map((client) => {
                  const hasUrl = Boolean(client.websiteUrl);
                  const cardContent = (
                    <>
                      {hasUrl && (
                        <ExternalLink className="absolute top-2.5 right-2.5 h-3.5 w-3.5 text-[#9CA3AF] opacity-0 transition-opacity duration-200 group-hover:text-[#980E16] group-hover:opacity-100" />
                      )}
                      <img
                        src={resolveClientLogoUrl(client.logoUrl)}
                        alt={client.altText || client.companyName}
                        loading="lazy"
                        className="max-h-16 w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-105 md:max-h-20"
                      />
                      {settings.showCompanyNames && (
                        <span className="mt-2 text-center text-xs font-medium text-[#414854]">
                          {client.companyName}
                        </span>
                      )}
                    </>
                  );

                  return hasUrl ? (
                    <a
                      key={client._id}
                      href={client.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${client.companyName} website`}
                      className="group relative flex min-h-[116px] flex-col items-center justify-center rounded-lg border border-[#E5E7EB] bg-white p-5 transition-colors duration-200 hover:border-[#980E16]/50"
                    >
                      {cardContent}
                    </a>
                  ) : (
                    <div
                      key={client._id}
                      className="group relative flex min-h-[116px] flex-col items-center justify-center rounded-lg border border-[#E5E7EB] bg-white p-5"
                    >
                      {cardContent}
                    </div>
                  );
                })}
              </div>
            )}
          </Container>
        </section>
      )}

      <ContactCTA onOpenEnquiry={onOpenEnquiry} />
    </>
  );
}

export default ClientsPage;
