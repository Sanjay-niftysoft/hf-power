import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Layers } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { getIndustryIcon } from "../industries/industryIcons";
import {
  industryService,
  resolveIndustryImageUrl,
} from "../../services/industryService";
import { homepageService } from "../../services/homepageService";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";

const DEFAULT_SETTINGS = {
  eyebrow: "INDUSTRIES WE SERVE",
  heading: "Induction Heating Across Industries",
  description:
    "Induction heating equipment engineered for automotive, forging, electrical, and metallurgical manufacturing.",
  viewAllButtonText: "View All Industries",
  isVisible: true,
};

function isOtherIndustries(industry) {
  return industry.title?.trim().toLowerCase() === "other industries";
}

function Industries({ onOpenEnquiry }) {
  const [industries, setIndustries] = useState([]);
  const [activeId, setActiveId] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageDimensions, setImageDimensions] = useState({});
  const requestInFlight = useRef(false);
  const industryOrderRef = useRef("");

  const loadIndustries = useCallback(async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    try {
      const [industryResult, settingsResult] = await Promise.allSettled([
        industryService.getHomepage(),
        homepageService.getPublicSettings(),
      ]);

      if (industryResult.status === "rejected") {
        setError("Industries could not be loaded. Please try again later.");
        return;
      }

      const responseItems = industryResult.value?.items;
      const items = Array.isArray(responseItems) ? responseItems : [];
      const regularItems = items.filter((item) => !isOtherIndustries(item));
      const initialItem =
        regularItems.length > 6 ? regularItems[0] : items[0];
      const orderSignature = items.map((item) => item._id).join("|");
      if (industryOrderRef.current !== orderSignature) {
        setIsExpanded(false);
        industryOrderRef.current = orderSignature;
      }
      setIndustries(items);
      setActiveId((current) =>
        items.some((item) => item._id === current)
          ? current
          : initialItem?._id || ""
      );
      setError("");

      if (settingsResult.status === "fulfilled") {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...settingsResult.value?.settings?.industries,
        });
      }
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIndustries();
    const handleVisible = () => {
      if (document.visibilityState === "visible") loadIndustries();
    };
    window.addEventListener("focus", loadIndustries);
    document.addEventListener("visibilitychange", handleVisible);
    return () => {
      window.removeEventListener("focus", loadIndustries);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [loadIndustries]);

  const activeIndustry = useMemo(
    () => industries.find((item) => item._id === activeId) || industries[0],
    [activeId, industries]
  );
  const activeIndex = Math.max(
    0,
    industries.findIndex((item) => item._id === activeIndustry?._id)
  );
  const regularIndustries = industries.filter(
    (industry) => !isOtherIndustries(industry)
  );
  const standaloneOther = industries.find(isOtherIndustries);
  const hasAdditionalIndustries = regularIndustries.length > 6;
  const visibleIndustries = hasAdditionalIndustries
    ? regularIndustries.slice(0, 6)
    : industries;
  const additionalIndustries = hasAdditionalIndustries
    ? regularIndustries.slice(6)
    : [];
  const toggleOtherIndustries = () => {
    if (standaloneOther) setActiveId(standaloneOther._id);
    setIsExpanded((expanded) => !expanded);
  };

  if (
    (!loading && !error && industries.length === 0) ||
    (!loading && !settings.isVisible)
  ) {
    return null;
  }

  const industryDescription =
    activeIndustry?.homepageDescription || activeIndustry?.description || "";
  const industryImage = activeIndustry
    ? resolveIndustryImageUrl(
        activeIndustry.homepageImage || activeIndustry.imageUrl
      )
    : "";
  const imageKey = activeIndustry
    ? `${activeIndustry._id}:${industryImage}`
    : "";
  const activeImageDimensions = imageDimensions[imageKey];
  const imageFrameStyle = activeImageDimensions
    ? {
        aspectRatio: `${activeImageDimensions.width} / ${activeImageDimensions.height}`,
      }
    : undefined;
  const handleImageLoad = (event) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    if (!naturalWidth || !naturalHeight) return;
    setImageDimensions((current) => ({
      ...current,
      [imageKey]: { width: naturalWidth, height: naturalHeight },
    }));
  };

  return (
    <section id="industries" className="bg-white py-9 md:py-14 lg:py-20">
      <Container>
        <div className="mx-auto mb-9 max-w-5xl text-center md:mb-12">
          <SectionHeading
            label={settings.eyebrow}
            title={settings.heading}
            center
          />
          <p className="mt-4 text-[15px] leading-relaxed text-[#20242A] md:text-[17px]">
            {settings.description}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-5">
              {[0, 1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse border-b border-[#E5E7EB] bg-slate-100"
                />
              ))}
            </div>
            <div className="lg:col-span-7" />
          </div>
        ) : error ? (
          <p role="status" className="rounded-lg bg-[#F5F6F8] p-4 text-sm text-[#414854]">
            {error}
          </p>
        ) : activeIndustry ? (
          <>
            <div className="hidden items-center gap-12 lg:grid lg:grid-cols-12">
              <div className="lg:col-span-5">
                {visibleIndustries.map((industry) => {
                  const isActive = industry._id === activeIndustry._id;
                  const Icon = getIndustryIcon(industry.iconName);
                  return (
                    <button
                      key={industry._id}
                      type="button"
                      onClick={() => setActiveId(industry._id)}
                      aria-pressed={isActive}
                      className={`flex w-full items-center justify-between gap-4 border-b border-[#E5E7EB] px-4 py-5 text-left transition-colors ${
                        isActive
                          ? "border-l-2 border-l-[#980E16] bg-[#980E16]/5 text-[#980E16]"
                          : "text-[#171717] hover:bg-[#FFF3F4]"
                      }`}
                    >
                      <span className="flex items-center gap-4">
                        <Icon
                          className={`h-5 w-5 shrink-0 ${
                            isActive ? "text-[#980E16]" : "text-[#6B7280]"
                          }`}
                        />
                        <span className="font-heading text-lg font-semibold">
                          {industry.title}
                        </span>
                      </span>
                      <ArrowUpRight
                        className={`h-5 w-5 shrink-0 ${
                          isActive ? "text-[#980E16]" : "text-[#9CA3AF]"
                        }`}
                      />
                    </button>
                  );
                })}
                {hasAdditionalIndustries && (
                  <>
                    <button
                      type="button"
                      onClick={toggleOtherIndustries}
                      aria-expanded={isExpanded}
                      aria-controls="homepage-other-industries-list"
                      className={`flex min-h-[68px] w-full items-center justify-between gap-4 border-b border-[#E5E7EB] px-4 py-5 text-left transition-colors ${
                        standaloneOther?._id === activeId
                          ? "border-l-2 border-l-[#980E16] bg-[#980E16]/5 text-[#980E16]"
                          : "text-[#171717] hover:bg-[#FFF3F4]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-4">
                        <Layers
                          className={`h-5 w-5 shrink-0 ${
                            standaloneOther?._id === activeId
                              ? "text-[#980E16]"
                              : "text-[#6B7280]"
                          }`}
                        />
                        <span className="truncate font-heading text-lg font-semibold">
                          Other Industries ({additionalIndustries.length})
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#980E16] transition-transform duration-300 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          id="homepage-other-industries-list"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: "easeInOut" }}
                          className="overflow-hidden"
                        >
                          {additionalIndustries.map((industry) => {
                            const isActive = industry._id === activeIndustry._id;
                            const Icon = getIndustryIcon(industry.iconName);
                            return (
                              <button
                                key={industry._id}
                                type="button"
                                onClick={() => setActiveId(industry._id)}
                                aria-pressed={isActive}
                                className={`flex w-full items-center justify-between gap-4 border-b border-[#E5E7EB] bg-[#F9FAFB] py-4 pr-4 pl-9 text-left transition-colors hover:bg-[#FFF3F4] ${
                                  isActive ? "text-[#980E16]" : "text-[#171717]"
                                }`}
                              >
                                <span className="flex min-w-0 items-center gap-3">
                                  <Icon
                                    className={`h-5 w-5 shrink-0 ${
                                      isActive
                                        ? "text-[#980E16]"
                                        : "text-[#6B7280]"
                                    }`}
                                  />
                                  <span className="truncate font-heading text-base font-semibold">
                                    {industry.title}
                                  </span>
                                </span>
                                <ArrowUpRight
                                  className={`h-5 w-5 shrink-0 ${
                                    isActive
                                      ? "text-[#980E16]"
                                      : "text-[#9CA3AF]"
                                  }`}
                                />
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={() => setIsExpanded(false)}
                            className="flex min-h-11 w-full items-center justify-center border-b border-[#E5E7EB] bg-[#F9FAFB] text-sm font-semibold text-[#980E16] transition-colors hover:bg-[#FFF3F4]"
                          >
                            View Less
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
                <Link
                  to="/industries"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#980E16] hover:underline"
                >
                  {settings.viewAllButtonText} <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="lg:col-span-7">
                <div
                  className="relative flex w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#F8F9FA]"
                  style={imageFrameStyle}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {industryImage && (
                      <motion.img
                        key={imageKey}
                        src={industryImage}
                        alt={activeIndustry.imageAlt || activeIndustry.title}
                        initial={{ opacity: 0, scale: 1.025 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        onLoad={handleImageLoad}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                        className="block h-auto w-full object-contain"
                      />
                    )}
                  </AnimatePresence>
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#17191C]/85 via-[#17191C]/15 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
                    <div className="text-white">
                      <span className="text-xs font-semibold tracking-[0.14em] uppercase">
                        INDUSTRY {String(activeIndex + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-1 font-heading text-2xl font-bold text-white md:text-3xl">
                        {activeIndustry.title}
                      </h3>
                      {industryDescription && (
                        <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-white/90">
                          {industryDescription}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-sm font-semibold tracking-wider text-white/85">
                      {String(activeIndex + 1).padStart(2, "0")} /{" "}
                      {String(industries.length).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 lg:hidden">
              {visibleIndustries.map((industry) => {
                const isActive = industry._id === activeIndustry._id;
                const Icon = getIndustryIcon(industry.iconName);
                return (
                  <button
                    key={industry._id}
                    type="button"
                    onClick={() => setActiveId(industry._id)}
                    aria-pressed={isActive}
                    className={`flex min-h-14 w-full items-center justify-between gap-3 border-b border-[#E5E7EB] px-4 py-3 text-left transition-colors hover:bg-[#FFF3F4] ${
                      isActive
                        ? "border-l-2 border-l-[#980E16] bg-[#980E16]/5 text-[#980E16]"
                        : "text-[#171717]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? "text-[#980E16]" : "text-[#6B7280]"
                        }`}
                      />
                      <span className="break-words font-heading text-base font-semibold">
                        {industry.title}
                      </span>
                    </span>
                    <ArrowUpRight
                      className={`h-5 w-5 shrink-0 ${
                        isActive ? "text-[#980E16]" : "text-[#9CA3AF]"
                      }`}
                    />
                  </button>
                );
              })}
              {hasAdditionalIndustries && (
                <>
                  <button
                    type="button"
                    onClick={toggleOtherIndustries}
                    aria-expanded={isExpanded}
                    aria-controls="homepage-other-industries-mobile-list"
                    className={`flex min-h-14 w-full items-center justify-between gap-3 border-b border-[#E5E7EB] px-4 py-3 text-left transition-colors hover:bg-[#FFF3F4] ${
                      standaloneOther?._id === activeId
                        ? "border-l-2 border-l-[#980E16] bg-[#980E16]/5 text-[#980E16]"
                        : "text-[#171717]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Layers
                        className={`h-4 w-4 shrink-0 ${
                          standaloneOther?._id === activeId
                            ? "text-[#980E16]"
                            : "text-[#6B7280]"
                        }`}
                      />
                      <span className="truncate font-heading text-base font-semibold">
                        Other Industries ({additionalIndustries.length})
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#980E16] transition-transform duration-300 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        id="homepage-other-industries-mobile-list"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        {additionalIndustries.map((industry) => {
                          const isActive = industry._id === activeIndustry._id;
                          const Icon = getIndustryIcon(industry.iconName);
                          return (
                            <button
                              key={industry._id}
                              type="button"
                              onClick={() => setActiveId(industry._id)}
                              aria-pressed={isActive}
                              className={`flex min-h-14 w-full items-center justify-between gap-3 border-b border-[#E5E7EB] bg-[#F9FAFB] py-3 pr-4 pl-8 text-left transition-colors hover:bg-[#FFF3F4] ${
                                isActive
                                  ? "text-[#980E16]"
                                  : "text-[#171717]"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <Icon
                                  className={`h-4 w-4 shrink-0 ${
                                    isActive
                                      ? "text-[#980E16]"
                                      : "text-[#6B7280]"
                                  }`}
                                />
                                <span className="break-words font-heading text-base font-semibold">
                                  {industry.title}
                                </span>
                              </span>
                              <ArrowUpRight
                                className={`h-5 w-5 shrink-0 ${
                                  isActive
                                    ? "text-[#980E16]"
                                    : "text-[#9CA3AF]"
                                }`}
                              />
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setIsExpanded(false)}
                          className="flex min-h-11 w-full items-center justify-center border-b border-[#E5E7EB] bg-[#F9FAFB] text-sm font-semibold text-[#980E16] transition-colors hover:bg-[#FFF3F4]"
                        >
                          View Less
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
              <div
                className="relative mt-3 flex w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#F8F9FA]"
                style={imageFrameStyle}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {industryImage && (
                    <motion.img
                      key={imageKey}
                      src={industryImage}
                      alt={activeIndustry.imageAlt || activeIndustry.title}
                      loading="lazy"
                      initial={{ opacity: 0, scale: 1.01 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      onLoad={handleImageLoad}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                      className="block h-auto w-full object-contain"
                    />
                  )}
                </AnimatePresence>
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#17191C]/85 via-[#17191C]/15 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white">
                  <div className="min-w-0">
                    <span className="text-[11px] font-semibold tracking-[0.14em] uppercase">
                      INDUSTRY {String(activeIndex + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-1 break-words font-heading text-xl font-bold text-white">
                      {activeIndustry.title}
                    </h3>
                    {industryDescription && (
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/90">
                        {industryDescription}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-semibold tracking-wider text-white/85">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(industries.length).padStart(2, "0")}
                  </span>
                </div>
              </div>
              {onOpenEnquiry && (
                <button
                  type="button"
                  onClick={onOpenEnquiry}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-[#980E16]"
                >
                  Enquire for {activeIndustry.title}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              )}
              <Link
                to="/industries"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#980E16]"
              >
                {settings.viewAllButtonText} <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        ) : null}
      </Container>
    </section>
  );
}

export default Industries;
