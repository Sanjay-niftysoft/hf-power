import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { ChevronRight, Cpu, Compass, Eye, FlaskConical, ShieldCheck, Target } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Container from "../components/common/Container";
import SectionHeading from "../components/common/SectionHeading";
import AnimatedCounter from "../components/common/AnimatedCounter";
import { ContainerScroll, CardSticky } from "../components/common/CardsStack";
import ValuableClients from "../components/home/ValuableClients";
import ContactCTA from "../components/home/ContactCTA";
import HowWeWork from "../components/about/HowWeWork";
import { faqLeftColumn, faqRightColumn } from "../data/faqData";
import { aboutService } from "../services/aboutService";
import { getIndustryIcon } from "../components/industries/industryIcons";
import { resolveCatalogImageUrl } from "../services/catalogService";

const ABOUT_PROCESS_STAGES = [
  { number: "01", title: "Understand", subtitle: "Application requirements" },
  {
    number: "02",
    title: "Engineer",
    subtitle: "Solution and converter selection",
  },
  { number: "03", title: "Develop", subtitle: "Equipment development" },
  { number: "04", title: "Validate", subtitle: "Laboratory testing" },
  { number: "05", title: "Deliver", subtitle: "Industrial implementation" },
];

const QUALITY_PILLARS = [
  {
    id: "01",
    icon: Cpu,
    title: "Precision Power Control",
    description:
      "Solid-state IGBT and SiC MOSFET converter topologies engineered for stable frequency, repeatable output, and high thermal efficiency.",
  },
  {
    id: "02",
    icon: Compass,
    title: "Application-Specific Coils",
    description:
      "Custom induction coil geometries designed around your workpiece dimensions, material properties, and targeted heating zones.",
  },
  {
    id: "03",
    icon: FlaskConical,
    title: "Laboratory Process Validation",
    description:
      "Dedicated Chennai testing facility to run component trials, verify heating profiles, and optimize system parameters before production.",
  },
  {
    id: "04",
    icon: ShieldCheck,
    title: "Industrial Durability",
    description:
      "Built for continuous shop-floor operation across automotive, forging, machine tool, electrical, and metallurgical environments.",
  },
];

function FAQItem({ item, isOpen, onToggle }) {
  return (
    <div className="border-b border-[#E5E5E5]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`${item.id}-panel`}
        id={`${item.id}-button`}
        className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#414854]"
      >
        <span className="font-heading text-[15px] font-semibold text-black md:text-base">
          {item.question}
        </span>
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center transition-all duration-200 ${isOpen ? "rotate-90 text-[#980E16]" : "text-[#414854]"
            }`}
          aria-hidden="true"
        >
          <ChevronRight className="h-4 w-4" />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={`${item.id}-panel`}
            role="region"
            aria-labelledby={`${item.id}-button`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="pb-5 pr-8 text-sm leading-relaxed text-black md:text-[15px]">
              {item.answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AboutUs() {
  const { onOpenEnquiry } = useOutletContext() || {};
  const [openFaqId, setOpenFaqId] = useState(null);
  const [cms, setCms] = useState(null);

  useEffect(() => {
    let active = true;
    aboutService
      .getPublic()
      .then((res) => {
        if (active && res?.content) {
          setCms(res.content);
          if (res.content.seo?.metaTitle) {
            document.title = res.content.seo.metaTitle;
          }
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc && res.content.seo?.metaDescription) {
            metaDesc.setAttribute("content", res.content.seo.metaDescription);
          }
        }
      })
      .catch(() => {
        // Keep existing static defaults if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title =
      "About Us | HF Power Technologies – Industrial Induction Heating";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Learn about HF Power Technologies, established in 2000 in Chennai. Specialists in industrial induction heating equipment, five power converter topologies, and application testing."
      );
    }
  }, []);

  const heroTitle = cms?.hero?.title || "About";
  const heroHighlight = cms?.hero?.highlightedTitle || "Us";
  const whoEyebrow = cms?.whoWeAre?.eyebrow || "WHO WE ARE";
  const whoHeading = cms?.whoWeAre?.heading || "Engineering Heat.";
  const whoHighlight = cms?.whoWeAre?.highlightedHeading || "Delivering Precision.";
  const whoParagraphs =
    cms?.whoWeAre?.paragraphs?.length > 0
      ? cms.whoWeAre.paragraphs
      : [
          "Established in 2000 in Chennai, HF Power Technologies operates as both an industrial induction heating equipment manufacturer and a metal melting and processing service provider.",
          "On the equipment side, we design, manufacture, and supply induction heating machines, melting furnaces, and solid-state power converters across five circuit topologies for companies, manufacturers, and individual customers.",
          "In addition, we operate our own induction machines in-house to melt metals, process raw materials, and manufacture metal components and finished products tailored to customer requirements.",
        ];

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <>
      {/* Section 01 – Compact Hero Banner */}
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
              {heroTitle} <span className="text-[#980E16]">{heroHighlight}</span>
            </h1>

            <div className="mx-auto mt-2.5 h-[2px] w-10 bg-[#980E16]" />
          </motion.div>
        </Container>
      </section>

      {/* Section 02 – About HF Power Technologies (Who We Are) */}
      <section className="bg-white py-8 md:py-10 lg:py-12">
        <Container>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left 52% (6 cols) */}
            <div className="lg:col-span-6">
              <SectionHeading
                label={whoEyebrow}
                title={
                  <>
                    <span className="block">{whoHeading}</span>
                    <span className="block text-[#980E16]">
                      {whoHighlight}
                    </span>
                  </>
                }
              />

              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-black md:text-[16px]">
                {whoParagraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {(() => {
                const activeStats = (cms?.statistics || [])
                  .filter((s) => s && s.isVisible !== false)
                  .sort(
                    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
                  );
                if (activeStats.length === 0) return null;
                return (
                  <div className="mt-8 flex flex-wrap items-center gap-8 border-t border-[#E5E5E5] pt-6">
                    {activeStats.map((stat, idx) => (
                      <div key={`${stat.label}-${idx}`} className="contents">
                        {idx > 0 && (
                          <div
                            className="hidden h-12 w-px bg-[#E5E5E5] sm:block"
                            aria-hidden="true"
                          />
                        )}
                        <div className="flex items-center gap-4">
                          <div
                            className="font-heading font-bold leading-none text-[#980E16]"
                            style={{ fontSize: "clamp(2.5rem, 4.5vw, 3.75rem)" }}
                          >
                            {stat.prefix || ""}
                            <AnimatedCounter
                              end={Number(stat.value) || 0}
                              suffix={stat.suffix || ""}
                              duration={idx === 0 ? 2 : 1.8}
                            />
                          </div>
                          <div className="max-w-[140px] font-heading text-base font-bold leading-tight text-[#414854] md:text-lg">
                            {stat.label}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Right 48% (6 cols) – Three tall capsule-shaped industrial photographs */}
            <div className="grid grid-cols-3 items-center gap-3 sm:gap-5 lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.05 }}
                className="mt-8 aspect-[9/16] overflow-hidden rounded-full bg-[#414854]"
              >
                <img
                  src={
                    resolveCatalogImageUrl(cms?.whoWeAre?.images?.[0]?.imageUrl) ||
                    "/demo/hf-power/images/about/about-1.jpg"
                  }
                  alt={
                    cms?.whoWeAre?.images?.[0]?.altText ||
                    "Induction hardening and quenching process"
                  }
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.06]"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className="-mt-4 aspect-[9/16] overflow-hidden rounded-full bg-[#414854]"
              >
                <img
                  src={
                    resolveCatalogImageUrl(cms?.whoWeAre?.images?.[1]?.imageUrl) ||
                    "/demo/hf-power/images/about/about-2.jpg"
                  }
                  alt={
                    cms?.whoWeAre?.images?.[1]?.altText ||
                    "Induction melting crucible"
                  }
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.06]"
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="mt-6 aspect-[9/16] overflow-hidden rounded-full bg-[#414854]"
              >
                <img
                  src={
                    resolveCatalogImageUrl(cms?.whoWeAre?.images?.[2]?.imageUrl) ||
                    "/demo/hf-power/images/about/about-3.jpg"
                  }
                  alt={
                    cms?.whoWeAre?.images?.[2]?.altText ||
                    "Induction coil heating a steel component"
                  }
                  loading="lazy"
                  className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.06]"
                />
              </motion.div>
            </div>
          </div>
        </Container>
      </section>

      {/* Section 03 – How We Work (Light Grey) */}
      <HowWeWork data={cms?.howWeWork} />

      {/* Section 04 – Vision & Mission (White) */}
      <section className="bg-white py-8 md:py-10 lg:py-12">
        <Container>
          <div className="mb-8 flex items-center gap-3">
            <span
              className="inline-block h-[2px] w-7 bg-[#6B7280]"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold tracking-[0.14em] text-black uppercase">
              OUR PURPOSE
            </span>
          </div>

          {(() => {
            const v = cms?.purpose?.vision || {};
            const m = cms?.purpose?.mission || {};
            const vParas = (
              Array.isArray(v.paragraphs)
                ? v.paragraphs
                : [v.description, v.secondaryDescription]
            ).filter((p) => typeof p === "string" && p.trim());
            const mParas = (
              Array.isArray(m.paragraphs)
                ? m.paragraphs
                : [m.description, m.secondaryDescription]
            ).filter((p) => typeof p === "string" && p.trim());

            return (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-0">
                {/* Left Panel: Vision (Dark Slate Grey) */}
                <div className="group relative z-10 bg-[#5B6472] p-8 text-white transition-all duration-300 hover:z-20 hover:scale-[1.03] hover:shadow-xl md:p-10 lg:-skew-x-6 lg:px-14 lg:py-12">
                  <div className="lg:skew-x-6">
                    <div className="flex items-center gap-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:scale-[1.04]">
                      <Eye className="h-8 w-8 shrink-0 text-white" />
                      <span className="h-7 w-px bg-white/40" aria-hidden="true" />
                      <h2 className="font-heading text-2xl font-bold text-white md:text-3xl">
                        {v.title || "Vision"}
                      </h2>
                    </div>
                    <div className="mt-4 h-[3px] w-12 bg-[#980E16]" />
                    <div className="mt-5 space-y-3">
                      {vParas.map((p, idx) => (
                        <p
                          key={idx}
                          className={
                            idx === 0
                              ? "text-[15px] leading-relaxed text-white md:text-[17px]"
                              : "text-sm leading-relaxed text-white/85"
                          }
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Panel: Mission (Light Grey) */}
                <div className="group relative z-10 bg-[#ECEEF1] p-8 text-black transition-all duration-300 hover:z-20 hover:scale-[1.03] hover:shadow-xl md:p-10 lg:-skew-x-6 lg:px-14 lg:py-12">
                  <div className="lg:skew-x-6">
                    <div className="flex items-center gap-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:scale-[1.04]">
                      <Target className="h-8 w-8 shrink-0 text-[#5B6472]" />
                      <span className="h-7 w-px bg-[#5B6472]/35" aria-hidden="true" />
                      <h2 className="font-heading text-2xl font-bold text-black md:text-3xl">
                        {m.title || "Mission"}
                      </h2>
                    </div>
                    <div className="mt-4 h-[3px] w-12 bg-[#980E16]" />
                    <div className="mt-5 space-y-3">
                      {mParas.map((p, idx) => (
                        <p
                          key={idx}
                          className={
                            idx === 0
                              ? "text-[15px] leading-relaxed text-black md:text-[17px]"
                              : "text-sm leading-relaxed text-black"
                          }
                        >
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </Container>
      </section>

      {/* Section 05 – Quality & Engineering Excellence (Light Grey) */}
      {(() => {
        const q = cms?.quality || {};
        if (q.isVisible === false || q.isActive === false) return null;

        const qEyebrow = q.eyebrow || "QUALITY & ENGINEERING EXCELLENCE";
        const qHeading = q.heading || "Built for Industrial Precision.";
        const qParagraphs = (
          Array.isArray(q.paragraphs)
            ? q.paragraphs
            : q.description
              ? [q.description]
              : []
        ).filter((p) => typeof p === "string" && p.trim());

        const qFeatures = (Array.isArray(q.features) ? q.features : [])
          .filter((f) => f && f.isVisible !== false && f.isActive !== false)
          .sort(
            (a, b) =>
              (a.displayOrder ?? a.order ?? 0) -
              (b.displayOrder ?? b.order ?? 0)
          );

        if (qFeatures.length === 0 && qParagraphs.length === 0) return null;

        return (
          <section className="bg-[#F5F6F8] py-8 md:py-10 lg:py-12">
            <Container>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
                  <SectionHeading label={qEyebrow} title={qHeading} />
                  {qParagraphs.length > 0 && (
                    <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-black md:text-[17px]">
                      {qParagraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                  )}
                </div>

                {qFeatures.length > 0 && (
                  <ContainerScroll className="space-y-6 lg:col-span-7">
                    {qFeatures.map((pillar, idx) => {
                      const Icon = getIndustryIcon(pillar.icon || "ShieldCheck");
                      return (
                        <CardSticky
                          key={`${pillar.title}-${idx}`}
                          index={idx + 2}
                          incrementY={24}
                          className="rounded-[10px] border border-[#E5E7EB] bg-white p-6 shadow-sm md:p-8"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#F5F6F8] text-[#980E16]">
                              <Icon className="h-5 w-5" />
                            </div>
                            <h3 className="font-heading text-xl font-bold text-black md:text-2xl">
                              {pillar.title}
                            </h3>
                          </div>
                          <p className="mt-3 text-sm leading-relaxed text-black md:text-base">
                            {pillar.description}
                          </p>
                        </CardSticky>
                      );
                    })}
                  </ContainerScroll>
                )}
              </div>
            </Container>
          </section>
        );
      })()}

      {/* Section 06 – Frequently Asked Questions */}
      {(() => {
        const faqSec = cms?.faqSection || {};
        if (faqSec.isVisible === false || faqSec.isActive === false) return null;

        const activeFaqs = (Array.isArray(faqSec.items) ? faqSec.items : [])
          .filter(
            (f) =>
              f &&
              f.isVisible !== false &&
              f.isActive !== false &&
              f.isPublished !== false
          )
          .sort(
            (a, b) =>
              (a.displayOrder ?? a.order ?? 0) -
              (b.displayOrder ?? b.order ?? 0)
          )
          .map((f, idx) => ({
            ...f,
            id: f.id || f._id || `faq-${idx}`,
          }));

        if (activeFaqs.length === 0) return null;

        const middle = Math.ceil(activeFaqs.length / 2);
        const leftFAQs = activeFaqs.slice(0, middle);
        const rightFAQs = activeFaqs.slice(middle);

        return (
          <section className="bg-white py-8 md:py-10 lg:py-12">
            <Container>
              <SectionHeading
                label={faqSec.eyebrow || "FAQ"}
                title={faqSec.heading || "Frequently Asked Questions"}
                className="mb-10 md:mb-12"
              />

              <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-2">
                <div className="border-t border-[#E5E5E5]">
                  {leftFAQs.map((item) => (
                    <FAQItem
                      key={item.id}
                      item={item}
                      isOpen={openFaqId === item.id}
                      onToggle={() => toggleFaq(item.id)}
                    />
                  ))}
                </div>

                {rightFAQs.length > 0 && (
                  <div className="border-t border-[#E5E5E5] lg:border-t">
                    {rightFAQs.map((item) => (
                      <FAQItem
                        key={item.id}
                        item={item}
                        isOpen={openFaqId === item.id}
                        onToggle={() => toggleFaq(item.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </Container>
          </section>
        );
      })()}

      {/* Section 06 – Call to Action */}
      <ContactCTA onOpenEnquiry={onOpenEnquiry} />

      {/* Section 07 – Our Clients */}
      <ValuableClients />
    </>
  );
}

export default AboutUs;
