import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Cog,
  Pause,
  Play,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  homeBannerService,
  resolveBannerImageUrl,
} from "../../services/homeBannerService";

const BG_EASE = [0.76, 0, 0.24, 1];
const EASE = [0.22, 1, 0.36, 1];
const AUTOPLAY_MS = 5000;

const FEATURE_LABELS = [
  { icon: Cog, label: "Precision Hardening" },
  { icon: Zap, label: "Industrial Applications" },
  { icon: ShieldCheck, label: "Consistent Performance" },
];

function MinimalistHero() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [timerResetKey, setTimerResetKey] = useState(0);
  const touchStartX = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    homeBannerService
      .getPublic()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.items) ? res.items : [];
        setSlides(
          list.map((item) => ({
            id: item._id || item.slug,
            name: item.name || "",
            slug: item.slug || "",
            category: item.category || "INDUCTION HEATING APPLICATIONS",
            description: item.description || "",
            image: resolveBannerImageUrl(item.image),
            thumbnail: resolveBannerImageUrl(item.thumbnail || item.image),
            alt: item.imageAlt || item.name || "Application",
          }))
        );
        setActiveIndex(0);
      })
      .catch(() => {
        if (active) setSlides([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) {
      setIntroDone(true);
      return;
    }
    const timer = setTimeout(() => setIntroDone(true), 2400);
    return () => clearTimeout(timer);
  }, [shouldReduceMotion]);

  const totalSlides = slides.length;
  const activeSlide = slides[activeIndex] || slides[0];
  const hasMultiple = totalSlides > 1;

  const goToSlide = useCallback(
    (index) => {
      if (totalSlides <= 1) return;
      setActiveIndex(((index % totalSlides) + totalSlides) % totalSlides);
      setTimerResetKey((k) => k + 1);
    },
    [totalSlides]
  );

  const prevSlide = useCallback(
    () => goToSlide(activeIndex - 1),
    [activeIndex, goToSlide]
  );
  const nextSlide = useCallback(
    () => goToSlide(activeIndex + 1),
    [activeIndex, goToSlide]
  );

  useEffect(() => {
    if (!introDone || shouldReduceMotion || !hasMultiple || isPaused || isHovered) {
      return;
    }
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_MS);
    return () => clearInterval(interval);
  }, [
    introDone,
    shouldReduceMotion,
    hasMultiple,
    isPaused,
    isHovered,
    totalSlides,
    timerResetKey,
  ]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || !hasMultiple) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta > 0) prevSlide();
      else nextSlide();
    }
  };

  if (loading) {
    return (
      <section
        id="home"
        aria-label="Loading banner"
        className="relative flex min-h-[600px] w-full items-center overflow-hidden bg-white py-10 lg:min-h-[650px] lg:py-12"
      >
        <div
          style={{
            background:
              "linear-gradient(90deg, #D5D9DF 0%, #E5E8EC 55%, #EFF1F4 100%)",
          }}
          className="pointer-events-none absolute inset-y-0 left-0 z-0 w-full rounded-br-[120px] md:w-[50%] md:rounded-r-[220px] lg:w-[49%] lg:rounded-r-[300px]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto grid w-full max-w-[1440px] animate-pulse grid-cols-1 items-center gap-10 px-4 md:px-8 lg:grid-cols-12 lg:gap-12 lg:px-12">
          <div className="flex flex-col items-center lg:col-span-6">
            <div className="h-[260px] w-[260px] rounded-full bg-white/80 sm:h-[320px] sm:w-[320px] lg:h-[370px] lg:w-[370px]" />
            <div className="mt-6 flex gap-3">
              <div className="h-14 w-18 rounded-[6px] bg-white/80" />
              <div className="h-14 w-18 rounded-[6px] bg-white/80" />
              <div className="h-14 w-18 rounded-[6px] bg-white/80" />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-6 lg:pl-6 xl:pl-8">
            <div className="h-4 w-48 rounded bg-[#E5E7EB]" />
            <div className="h-14 w-4/5 rounded bg-[#E5E7EB]" />
            <div className="h-20 w-full max-w-xl rounded bg-[#F1F5F9]" />
            <div className="flex gap-4 pt-2">
              <div className="h-12 w-48 rounded-[6px] bg-[#E5E7EB]" />
              <div className="h-12 w-36 rounded-[6px] bg-[#F1F5F9]" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Safely hide the banner if no valid published applications remain
  if (!activeSlide) {
    return null;
  }

  return (
    <section
      id="home"
      aria-label="Industrial Induction Heating Applications Showcase"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsHovered(true)}
      onBlurCapture={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-[600px] w-full items-center overflow-hidden bg-white py-10 lg:min-h-[650px] lg:py-12"
    >
      {/* Phase 1 & 2: Full-width pastel-blue wipe (0-700ms), then white reveal from right (700-1400ms) */}
      {!shouldReduceMotion && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: [0, 1, 1, 0] }}
          transition={{
            duration: 1.4,
            times: [0, 0.5, 0.55, 1],
            ease: BG_EASE,
          }}
          style={{
            transformOrigin: "left",
            background:
              "linear-gradient(90deg, #D5D9DF 0%, #E5E8EC 55%, #EFF1F4 100%)",
          }}
          className="pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        />
      )}

      {/* Final Left-Side Asymmetric Pastel-Blue Curved Shape */}
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: 0.7,
          delay: shouldReduceMotion ? 0 : 0.7,
          ease: BG_EASE,
        }}
        style={{
          background:
            "linear-gradient(90deg, #D5D9DF 0%, #E5E8EC 55%, #EFF1F4 100%)",
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-0 w-full rounded-br-[120px] md:w-[50%] md:rounded-r-[220px] lg:w-[49%] lg:rounded-r-[300px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 md:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Side: Application Image Showcase + Thumbnails */}
          <div className="flex flex-col items-center lg:col-span-6">
            <div className="relative flex h-[280px] w-full items-center justify-center sm:h-[340px] lg:h-[420px]">
              {/* White circular highlight behind product */}
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  duration: 0.7,
                  delay: shouldReduceMotion ? 0 : 1.4,
                  ease: EASE,
                }}
                className="absolute h-[290px] w-[290px] rounded-full bg-white sm:h-[360px] sm:w-[360px] lg:h-[430px] lg:w-[430px]"
                aria-hidden="true"
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={
                    shouldReduceMotion
                      ? false
                      : introDone
                        ? { opacity: 0, scale: 0.94 }
                        : { opacity: 0, x: -40, scale: 0.92 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1.02 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                  transition={{
                    opacity: {
                      duration: introDone ? 0.55 : 0.7,
                      delay: introDone || shouldReduceMotion ? 0 : 1.4,
                      ease: EASE,
                    },
                    x: {
                      duration: introDone ? 0.55 : 0.7,
                      delay: introDone || shouldReduceMotion ? 0 : 1.4,
                      ease: EASE,
                    },
                    scale: {
                      duration: 4.5,
                      delay: introDone || shouldReduceMotion ? 0 : 1.4,
                      ease: "easeOut",
                    },
                  }}
                  className="relative z-10 flex h-full w-full flex-col items-center justify-center"
                >
                  {activeSlide.image && (
                    <img
                      src={activeSlide.image}
                      alt={activeSlide.alt}
                      fetchPriority={activeIndex === 0 ? "high" : "auto"}
                      loading={activeIndex === 0 ? "eager" : "lazy"}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="max-h-[86%] w-auto max-w-[88%] object-contain"
                    />
                  )}
                  <div
                    className="mt-2 h-3 w-[55%] max-w-[280px] rounded-full bg-[#101820]/15 blur-md"
                    aria-hidden="true"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Phase 5: Interactive Application Thumbnails */}
            {hasMultiple && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.6,
                  delay: shouldReduceMotion ? 0 : 1.65,
                  ease: EASE,
                }}
                className="mt-4 flex items-center gap-2 sm:gap-3"
              >
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous application"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#101820] shadow-xs transition-colors hover:border-[#980E16] hover:text-[#980E16]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <div className="flex items-center gap-2 sm:gap-2.5">
                  {slides.map((item, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goToSlide(idx)}
                        aria-label={`Select ${item.name}`}
                        aria-pressed={isActive}
                        className={`h-13 w-16 shrink-0 cursor-pointer overflow-hidden rounded-[6px] bg-white p-1 transition-all sm:h-14 sm:w-18 ${
                          isActive
                            ? "border-2 border-[#980E16] shadow-xs"
                            : "border border-[#E5E7EB] opacity-75 hover:opacity-100"
                        }`}
                      >
                        {item.thumbnail && (
                          <img
                            src={item.thumbnail}
                            alt={item.name}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="h-full w-full object-contain"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next application"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#101820] shadow-xs transition-colors hover:border-[#980E16] hover:text-[#980E16]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                {!shouldReduceMotion && (
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? "Resume autoplay" : "Pause autoplay"}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#101820] shadow-xs transition-colors hover:border-[#980E16] hover:text-[#980E16]"
                  >
                    {isPaused ? (
                      <Play className="h-3.5 w-3.5" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </motion.div>
            )}
          </div>

          {/* Phase 4: Right Side Dynamic Application Information */}
          <div className="lg:col-span-6 lg:pl-6 xl:pl-8">
            <AnimatePresence mode="wait">
              <motion.div key={`content-${activeSlide.id}`}>
                {/* 1. Eyebrow Label */}
                <div className="mb-4 overflow-hidden">
                  <motion.div
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, y: 24 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                    transition={{
                      duration: 0.5,
                      delay: introDone || shouldReduceMotion ? 0 : 1.4,
                      ease: EASE,
                    }}
                    className="flex items-center gap-3"
                  >
                    <span
                      className="inline-block h-[2px] w-8 bg-[#980E16]"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold tracking-[0.14em] text-black uppercase">
                      {activeSlide.category}
                    </span>
                  </motion.div>
                </div>

                {/* 2. Main Heading */}
                <div className="overflow-hidden">
                  <motion.h1
                    initial={
                      shouldReduceMotion ? false : { opacity: 0, x: -24 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: introDone || shouldReduceMotion ? 0.05 : 1.49,
                      ease: EASE,
                    }}
                    className="font-heading font-bold leading-[1.08] tracking-[-0.02em] text-[#101820]"
                    style={{ fontSize: "clamp(1.875rem, 4.2vw, 3.75rem)" }}
                  >
                    {activeSlide.name}
                  </motion.h1>
                </div>

                {/* 3. Description */}
                {activeSlide.description && (
                  <div className="overflow-hidden">
                    <motion.p
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 20 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: introDone || shouldReduceMotion ? 0.1 : 1.58,
                        ease: EASE,
                      }}
                      className="mt-5 max-w-xl text-[15px] leading-relaxed text-black md:text-[18px]"
                    >
                      {activeSlide.description}
                    </motion.p>
                  </div>
                )}

                {/* 4. Buttons */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: introDone || shouldReduceMotion ? 0.15 : 1.67,
                    ease: EASE,
                  }}
                  className="mt-8 flex flex-wrap items-center gap-4"
                >
                  <Link
                    to={`/applications/${activeSlide.slug}`}
                    className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-[6px] bg-[#980E16] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#780B12]"
                  >
                    <span>Explore Application</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        `/contact-us?subject=${encodeURIComponent(
                          `Enquiry: ${activeSlide.name}`
                        )}`
                      )
                    }
                    className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-[6px] border border-[#101820]/30 bg-transparent px-6 py-3 text-[15px] font-semibold text-[#101820] transition-colors duration-200 hover:border-[#101820] hover:bg-[#F2F2F2]"
                  >
                    <span>Enquire Now</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </motion.div>

                {/* 5. Three Minimal Feature Labels */}
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: introDone || shouldReduceMotion ? 0.2 : 1.76,
                    ease: EASE,
                  }}
                  className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#E5E7EB] pt-6"
                >
                  {FEATURE_LABELS.map((feat) => {
                    const Icon = feat.icon;
                    return (
                      <div
                        key={feat.label}
                        className="flex items-center gap-2 text-xs font-medium text-[#101820] sm:text-sm"
                      >
                        <Icon className="h-4 w-4 text-[#980E16]" />
                        <span>{feat.label}</span>
                      </div>
                    );
                  })}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export default MinimalistHero;
