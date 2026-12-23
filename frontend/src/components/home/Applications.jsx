import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import {
  applicationService,
  resolveCatalogImageUrl,
} from "../../services/catalogService";
import { homepageService } from "../../services/homepageService";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";

const INITIAL_VISIBLE_COUNT = 6;
const DEFAULT_SETTINGS = {
  eyebrow: "APPLICATIONS",
  heading: "What do you need to heat?",
  description:
    "Explore our range of induction heating applications designed for industrial manufacturing, material processing and specialised heat treatment requirements. Our equipment supports a variety of processes, from localised surface hardening to billet heating and metal melting.",
  initialVisibleCount: INITIAL_VISIBLE_COUNT,
  viewAllButtonText: "View All Applications",
  isVisible: true,
};

function getApplicationImage(application) {
  if (application.homepageImage) {
    return { imageUrl: application.homepageImage, altText: "" };
  }
  const images = (application.images || []).filter(
    (image) => image && image.imageUrl && image.isVisible !== false
  );
  return (
    images.find((image) => image.isMain) || images[0] || null
  );
}

function Applications() {
  const [applications, setApplications] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const requestInFlight = useRef(false);

  const loadApplications = useCallback(async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    try {
      const [applicationsResult, settingsResult] = await Promise.allSettled([
        applicationService.listHomepage(),
        homepageService.getPublicSettings(),
      ]);
      if (applicationsResult.status === "fulfilled") {
        const response = applicationsResult.value;
        const items = Array.isArray(response?.items) ? response.items : [];
        items.sort((a, b) => {
          const orderA = Number(a.homepageOrder) || Number(a.displayOrder) || 0;
          const orderB = Number(b.homepageOrder) || Number(b.displayOrder) || 0;
          return orderA - orderB;
        });
        setApplications(items);
        setError("");
      } else {
        setError("Applications could not be loaded. Please try again later.");
      }
      if (settingsResult.status === "fulfilled") {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...settingsResult.value?.settings?.applications,
        });
      }
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadApplications();
    const handleVisible = () => {
      if (document.visibilityState === "visible") loadApplications();
    };
    window.addEventListener("focus", loadApplications);
    document.addEventListener("visibilitychange", handleVisible);
    return () => {
      window.removeEventListener("focus", loadApplications);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [loadApplications]);

  if (
    (!loading && !error && applications.length === 0) ||
    (!loading && !settings.isVisible)
  ) {
    return null;
  }

  const visibleApplications = expanded
    ? applications
    : applications.slice(
        0,
        Math.max(1, Number(settings.initialVisibleCount) || INITIAL_VISIBLE_COUNT)
      );
  const gridWidth =
    applications.length === 1
      ? "mx-auto max-w-xl"
      : applications.length === 2
        ? "mx-auto max-w-5xl"
        : "";

  return (
    <section
      id="applications"
      className="bg-[#F5F6F8] py-9 md:py-14 lg:py-20"
    >
      <Container>
        <div className="mb-9 max-w-2xl md:mb-12">
          <SectionHeading
            label={settings.eyebrow}
            title={settings.heading}
          />
          <p className="mt-4 text-[15px] leading-relaxed text-[#20242A] md:text-[17px]">
            {settings.description}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="aspect-[4/5] animate-pulse rounded-xl bg-slate-300/70"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : error ? (
          <p role="status" className="rounded-lg bg-white p-4 text-sm text-[#414854]">
            {error}
          </p>
        ) : (
          <>
            <div
              className={`grid grid-cols-1 gap-5 sm:grid-cols-2 md:gap-6 ${
                applications.length === 2
                  ? "lg:grid-cols-2"
                  : "lg:grid-cols-3"
              } ${gridWidth}`}
            >
              {visibleApplications.map((application) => {
                const title =
                  application.homepageTitle ||
                  application.name ||
                  application.mainTitle ||
                  application.highlightedTitle;
                const mainImage = getApplicationImage(application);
                const image = resolveCatalogImageUrl(mainImage?.imageUrl);
                return (
                  <Link
                    key={application._id || application.slug}
                    to={`/applications/${application.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-[#414854] shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={mainImage?.altText || title}
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />
                    ) : null}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#17191C]/95 via-[#17191C]/45 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                      <div className="flex items-end justify-between gap-3">
                        <h3 className="font-heading text-xl font-semibold text-white md:text-2xl">
                          {title}
                        </h3>
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-white transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#F5F5F5] md:text-[15px]">
                        {application.homepageDescription ||
                          application.shortDescription}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
            {applications.length > (Number(settings.initialVisibleCount) || INITIAL_VISIBLE_COUNT) && (
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                className="mx-auto mt-8 inline-flex min-h-11 items-center gap-2 rounded-md border border-[#980E16] px-5 py-2.5 text-sm font-semibold text-[#980E16] transition hover:bg-[#980E16] hover:text-white"
              >
                {expanded
                  ? "Show Fewer Applications"
                  : settings.viewAllButtonText}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
          </>
        )}
      </Container>
    </section>
  );
}

export default Applications;
