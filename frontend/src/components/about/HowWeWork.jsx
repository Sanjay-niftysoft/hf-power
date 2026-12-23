import {
  ClipboardList,
  DraftingCompass,
  Settings,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { motion } from "framer-motion";
import Container from "../common/Container";
import { resolveCatalogImageUrl } from "../../services/catalogService";
import { getIndustryIcon } from "../industries/industryIcons";

const HOW_WE_WORK_STEPS = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Requirement Analysis",
    description:
      "Understand customer requirements, heating applications and production objectives.",
    offsetPx: 0,
  },
  {
    number: "02",
    icon: DraftingCompass,
    title: "Design & Engineering",
    description:
      "Develop customized induction heating solutions using technical expertise and application-specific engineering.",
    offsetPx: 52,
  },
  {
    number: "03",
    icon: Settings,
    title: "Manufacturing & Assembly",
    description:
      "Manufacture and assemble equipment with precision and attention to quality.",
    offsetPx: 70,
  },
  {
    number: "04",
    icon: ShieldCheck,
    title: "Testing & Quality Assurance",
    description:
      "Evaluate equipment performance, reliability and operational requirements.",
    offsetPx: 52,
  },
  {
    number: "05",
    icon: Wrench,
    title: "Installation & Support",
    description:
      "Provide installation, commissioning and ongoing technical support.",
    offsetPx: 36,
  },
];

function MachineIllustration() {
  return (
    <div className="relative mx-auto mt-8 flex w-full max-w-[460px] items-center justify-center transition-transform duration-300 hover:scale-[1.04]">
      {/* Subtle white circular decorative background */}
      <div
        className="absolute h-64 w-64 rounded-full bg-white md:h-72 md:w-72"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 520 340"
        className="relative z-10 h-auto w-full"
        role="img"
        aria-label="Industrial induction heating machine with electrical control cabinet, induction coil, and horizontal workpiece"
      >
        {/* Base Platform */}
        <polygon points="35,280 485,255 495,270 45,295" fill="#9CA3AF" />
        <polygon points="35,280 45,295 45,302 35,287" fill="#6B7280" />
        <polygon points="45,295 495,270 495,277 45,302" fill="#414854" />

        {/* Left Electrical Control Cabinet */}
        <rect x="52" y="95" width="92" height="185" fill="#E5E7EB" stroke="#414854" strokeWidth="2" />
        <polygon points="52,95 85,78 175,78 144,95" fill="#F3F4F6" stroke="#414854" strokeWidth="2" />
        <polygon points="144,95 175,78 175,263 144,280" fill="#D1D5DB" stroke="#414854" strokeWidth="2" />
        {/* Digital HMI Screen */}
        <rect x="74" y="118" width="48" height="36" rx="2" fill="#20242A" stroke="#6B7280" strokeWidth="2" />
        <polyline points="82,142 92,130 102,138 114,126" fill="none" stroke="#9CA3AF" strokeWidth="2" />
        {/* Control Buttons */}
        <circle cx="84" cy="172" r="4" fill="#6B7280" />
        <circle cx="98" cy="172" r="4" fill="#414854" />
        <circle cx="112" cy="172" r="4" fill="#9CA3AF" />
        {/* Cabinet Door Handle */}
        <rect x="64" y="205" width="4" height="22" fill="#414854" />

        {/* Mechanical Supporting Frame */}
        <rect x="188" y="88" width="24" height="182" fill="#9CA3AF" stroke="#414854" strokeWidth="2" />
        <rect x="330" y="75" width="22" height="185" fill="#D1D5DB" stroke="#414854" strokeWidth="2" />
        <rect x="395" y="90" width="20" height="168" fill="#9CA3AF" stroke="#414854" strokeWidth="2" />
        {/* Top Beam */}
        <rect x="188" y="102" width="164" height="18" fill="#E5E7EB" stroke="#414854" strokeWidth="2" />

        {/* Horizontal Cylindrical Metal Workpiece */}
        <rect x="200" y="172" width="220" height="26" rx="4" fill="#D1D5DB" stroke="#414854" strokeWidth="2" />
        <ellipse cx="420" cy="185" rx="6" ry="13" fill="#9CA3AF" stroke="#414854" strokeWidth="2" />

        {/* Visible Induction Heating Coil */}
        <g fill="none" stroke="#414854" strokeWidth="6" strokeLinecap="round">
          <ellipse cx="255" cy="185" rx="10" ry="26" />
          <ellipse cx="270" cy="185" rx="10" ry="26" />
          <ellipse cx="285" cy="185" rx="10" ry="26" />
          <ellipse cx="300" cy="185" rx="10" ry="26" />
        </g>
        <g fill="none" stroke="#F3F4F6" strokeWidth="2" strokeLinecap="round">
          <ellipse cx="255" cy="185" rx="10" ry="26" />
          <ellipse cx="270" cy="185" rx="10" ry="26" />
          <ellipse cx="285" cy="185" rx="10" ry="26" />
          <ellipse cx="300" cy="185" rx="10" ry="26" />
        </g>

        {/* Right Side Power Enclosure */}
        <rect x="405" y="140" width="65" height="82" fill="#E5E7EB" stroke="#414854" strokeWidth="2" />
        <line x1="437" y1="140" x2="437" y2="222" stroke="#6B7280" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

function HowWeWork({ data }) {
  const eyebrow = data?.eyebrow || "HOW WE WORK";
  const heading = data?.heading || "From Concept to";
  const highlightedHeading = data?.highlightedHeading || "Commissioning.";
  const description =
    data?.description ||
    "A structured and collaborative process to deliver reliable, efficient and application-specific induction heating solutions.";
  const customImageUrl = data?.imageUrl
    ? resolveCatalogImageUrl(data.imageUrl)
    : "";

  const offsets = [0, 52, 70, 52, 36];
  const steps =
    Array.isArray(data?.steps) && data.steps.length > 0
      ? data.steps.map((s, idx) => ({
          number: String(idx + 1).padStart(2, "0"),
          icon: s.icon ? getIndustryIcon(s.icon) : HOW_WE_WORK_STEPS[idx]?.icon || Settings,
          title: s.title,
          description: s.description,
          offsetPx: offsets[idx % offsets.length],
        }))
      : HOW_WE_WORK_STEPS;

  return (
    <section className="overflow-hidden bg-[#F5F6F8] py-12 md:py-16 lg:py-20">
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Section: 45% (5 cols) */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45 }}
              className="mb-3 flex items-center gap-3"
            >
              <span
                className="inline-block h-[2px] w-7 bg-[#980E16]"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold tracking-[0.14em] text-black uppercase md:text-sm">
                {eyebrow}
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="font-heading font-bold leading-[1.1] tracking-[-0.02em]"
              style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
            >
              <span className="block text-black">{heading}</span>
              <span className="block text-[#980E16]">{highlightedHeading}</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: 0.16 }}
              className="mt-5 max-w-md text-[15px] leading-relaxed text-black md:text-[18px]"
            >
              {description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, delay: 0.22 }}
            >
              {customImageUrl ? (
                <div className="relative mx-auto mt-8 flex w-full max-w-[460px] items-center justify-center">
                  <img
                    src={customImageUrl}
                    alt={data?.imageAlt || heading}
                    loading="lazy"
                    className="h-auto w-full rounded-xl object-contain"
                  />
                </div>
              ) : (
                <MachineIllustration />
              )}
            </motion.div>
          </div>

          {/* Right Section: 55% (7 cols) – Desktop Curved Timeline */}
          <div className="relative hidden lg:col-span-7 lg:block lg:pl-10 xl:pl-16">
            {/* Continuous SVG Curved Path */}
            <svg
              viewBox="0 0 140 640"
              className="pointer-events-none absolute left-8 top-0 h-full w-36 xl:left-14"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <motion.path
                d="M 22,12 Q 178,320 22,628"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="1.5"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
            </svg>

            <ol className="relative z-10 space-y-11 py-4">
              {steps.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <motion.li
                    key={step.number}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.4, delay: idx * 0.1 }}
                    style={{ marginLeft: `${step.offsetPx}px` }}
                    className="group flex items-center gap-6 transition-transform duration-300 hover:translate-x-2 hover:scale-[1.02]"
                  >
                    {/* Numbered Circle */}
                    <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#6B7280] bg-white font-heading text-[24px] font-semibold text-black transition-colors duration-300 group-hover:border-[#980E16] group-hover:bg-[#980E16] group-hover:text-white">
                      {step.number}
                    </div>

                    {/* Outline Icon Container */}
                    <div className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-[12px] bg-[#F3F4F6] text-[#980E16] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-8 w-8 stroke-[1.6]" />
                    </div>

                    {/* Thin Vertical Divider */}
                    <div
                      className="h-14 w-px shrink-0 bg-[#D1D5DB]"
                      aria-hidden="true"
                    />

                    {/* Heading & Description */}
                    <div className="max-w-lg">
                      <h3 className="font-heading text-[22px] font-semibold leading-snug text-black transition-colors duration-300 group-hover:text-[#414854] xl:text-[25px]">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-[16px] leading-relaxed text-black xl:text-[17px]">
                        {step.description}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </div>

          {/* Mobile & Tablet Vertical Timeline (< 1024px) */}
          <div className="relative pl-8 lg:hidden">
            <div
              className="absolute bottom-4 left-[23px] top-4 w-[1.5px] bg-[#9CA3AF]"
              aria-hidden="true"
            />
            <ol className="space-y-8">
              {HOW_WE_WORK_STEPS.map((step, idx) => {
                const Icon = step.icon;
                return (
                  <motion.li
                    key={step.number}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: idx * 0.08 }}
                    className="relative flex items-start gap-4"
                  >
                    <div className="relative z-10 -ml-8 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#6B7280] bg-white font-heading text-base font-semibold text-black">
                      {step.number}
                    </div>

                    <div className="flex-1 pt-0.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F3F4F6] text-[#980E16]">
                          <Icon className="h-5 w-5 stroke-[1.6]" />
                        </div>
                        <h3 className="font-heading text-lg font-semibold text-black">
                          {step.title}
                        </h3>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-black">
                        {step.description}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default HowWeWork;
