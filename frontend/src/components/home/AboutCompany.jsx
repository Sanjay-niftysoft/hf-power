import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import AnimatedCounter from "../common/AnimatedCounter";
import { aboutService } from "../../services/aboutService";

function isSafeLink(url) {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  );
}

function formatNumber(val, minimumDigits = 0) {
  const num = Number(val) || 0;
  const str = String(num);
  if (minimumDigits > 0 && str.length < minimumDigits) {
    return str.padStart(minimumDigits, "0");
  }
  return str;
}

function AboutCompany({ previewData = null }) {
  const [content, setContent] = useState(previewData);
  const [loaded, setLoaded] = useState(Boolean(previewData));

  useEffect(() => {
    if (previewData) {
      setContent(previewData);
      setLoaded(true);
      return;
    }
    let active = true;
    aboutService
      .getPublic()
      .then((res) => {
        if (active) setContent(res?.content || null);
      })
      .catch(() => {
        if (active) setContent(null);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [previewData]);

  if (!loaded) return null;

  const hp = content?.homepageAbout;
  if (!hp || hp.isActive === false) return null;

  const allStats = Array.isArray(content?.statistics) ? content.statistics : [];
  const activeMap = new Map(
    allStats
      .filter((s) => s && s.isVisible !== false && s.id)
      .map((s) => [String(s.id), s])
  );

  const selectedIds = Array.isArray(hp.selectedStatisticIds)
    ? hp.selectedStatisticIds.map(String)
    : [];
  const orderedStats = selectedIds
    .map((id) => activeMap.get(id))
    .filter(Boolean)
    .slice(0, 4);

  const featuredId = String(hp.featuredStatisticId || "");
  const featuredStat =
    orderedStats.find((s) => String(s.id) === featuredId) || orderedStats[0] || null;
  const supportingStats = orderedStats.filter(
    (s) => featuredStat && String(s.id) !== String(featuredStat.id)
  );

  const paragraphs = Array.isArray(hp.paragraphs)
    ? hp.paragraphs.filter((p) => typeof p === "string" && p.trim())
    : [];

  const safeHref = isSafeLink(hp.buttonLink) ? hp.buttonLink.trim() : "/about-us";
  const isExternal =
    safeHref.startsWith("http://") || safeHref.startsWith("https://");

  const renderStatValue = (stat, duration = 1.8, delay = 0.1) => {
    const num = Number(stat.value) || 0;
    const minDigits = Number(stat.minimumDigits) || 0;
    const formatted = formatNumber(num, minDigits);
    const needsPad = minDigits > 0 && String(num).length < minDigits;
    const padZeros = needsPad ? "0".repeat(minDigits - String(num).length) : "";

    if (stat.enableAnimation === false || previewData) {
      return `${stat.prefix || ""}${formatted}${stat.suffix || ""}`;
    }

    return (
      <>
        {stat.prefix || ""}
        {padZeros}
        <AnimatedCounter
          end={num}
          suffix={stat.suffix || ""}
          duration={duration}
          delay={delay}
        />
      </>
    );
  };

  return (
    <section
      id="about"
      className="bg-[#414854] py-10 text-white md:py-12 lg:py-16"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left side: 6 cols */}
          <div className="lg:col-span-6">
            <SectionHeading
              label={hp.eyebrow || "ABOUT HF POWER"}
              title={hp.heading || "HF Power Technologies"}
              light
            />
            {paragraphs.length > 0 && (
              <div className="mt-5 max-w-xl space-y-4 text-[15px] leading-relaxed text-white md:text-[17px]">
                {paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            )}

            {hp.buttonText && (
              <div className="mt-8">
                {isExternal ? (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#980E16] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#780B12]"
                  >
                    <span>{hp.buttonText}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                ) : (
                  <Link
                    to={safeHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#980E16] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#780B12]"
                  >
                    <span>{hp.buttonText}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Right side: 6 cols */}
          {orderedStats.length > 0 && (
            <div className="lg:col-span-6">
              {featuredStat && (
                <div className="flex items-center gap-5 pb-6">
                  <div
                    className="font-heading font-bold leading-none text-white"
                    style={{ fontSize: "clamp(3.5rem, 6vw, 5.25rem)" }}
                  >
                    {renderStatValue(featuredStat, 2, 0)}
                  </div>
                  <div className="max-w-[200px] font-heading text-xl font-bold leading-tight text-white md:text-2xl">
                    {featuredStat.label}
                  </div>
                </div>
              )}

              {supportingStats.length > 0 && (
                <div className="divide-y divide-white/20 border-t border-white/20">
                  {supportingStats.map((stat, idx) => (
                    <div
                      key={stat.id}
                      className="flex items-center gap-8 py-4 md:gap-12"
                    >
                      <div className="w-24 shrink-0 font-heading text-2xl font-bold text-white md:text-3xl">
                        {renderStatValue(stat, 1.8, (idx + 1) * 0.1)}
                      </div>
                      <p className="text-sm font-medium text-white md:text-base">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default AboutCompany;
