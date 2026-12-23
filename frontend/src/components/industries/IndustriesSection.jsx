import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { industriesPageData } from "../../data/industriesPageData";
import {
  industryService,
  resolveIndustryImageUrl,
} from "../../services/industryService";
import Container from "../common/Container";
import IndustryPanel from "./IndustryPanel";

const DEFAULT_SETTINGS = {
  eyebrow: "OUR INDUSTRIES",
  heading: "Serving Key",
  highlightedHeading: "Manufacturing Sectors",
  isVisible: true,
};

function IndustriesSection({ onOpenEnquiry }) {
  const [industries, setIndustries] = useState(industriesPageData);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [indRes, setRes] = await Promise.all([
          industryService.getPublic(),
          industryService.getPublicSettings(),
        ]);
        if (active && setRes?.settings) {
          setSettings({
            eyebrow: setRes.settings.eyebrow || DEFAULT_SETTINGS.eyebrow,
            heading: setRes.settings.heading || DEFAULT_SETTINGS.heading,
            highlightedHeading:
              setRes.settings.highlightedHeading ||
              DEFAULT_SETTINGS.highlightedHeading,
            isVisible: setRes.settings.isVisible !== false,
          });
        }
        const items = indRes?.items || [];
        if (active && Array.isArray(items) && items.length > 0) {
          setIndustries(
            items.map((item) => ({
              id: item._id || item.id,
              title: item.title,
              description: item.description,
              image: resolveIndustryImageUrl(item.imageUrl),
              imageAlt: item.imageAlt || item.title,
              icon: item.iconName || "Layers",
            }))
          );
        }
      } catch {
        // Gracefully keep static industriesPageData if backend is unavailable
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  if (!settings.isVisible) return null;

  return (
    <section className="bg-white py-16 md:py-20 lg:py-24">
      <Container>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="mb-10 md:mb-14"
        >
          <div className="mb-3 flex items-center gap-3">
            <span
              className="inline-block h-[2px] w-7 bg-[#6B7280]"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold tracking-[0.14em] text-[#555555] uppercase md:text-sm">
              {settings.eyebrow}
            </span>
          </div>

          <h2
            className="font-heading font-bold leading-[1.15] tracking-[-0.02em]"
            style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
          >
            <span className="text-[#20242A]">{settings.heading} </span>
            <span className="text-[#980E16]">
              {settings.highlightedHeading}
            </span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-2">
          {industries.map((item, idx) => {
            const isFullWidth =
              industries.length % 2 !== 0 && idx === industries.length - 1;

            return (
              <div
                key={item.id}
                className={isFullWidth ? "lg:col-span-2" : "lg:col-span-1"}
              >
                <IndustryPanel
                  item={item}
                  index={idx}
                  isFullWidth={isFullWidth}
                  onOpenEnquiry={onOpenEnquiry}
                />
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export default IndustriesSection;
