import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import {
  APPLICATIONS_BY_SLUG,
  INDUCTION_SCAN_HARDENING_DATA,
} from "../data/applicationData";
import {
  applicationService,
  resolveCatalogImageUrl,
} from "../services/catalogService";
import ProductGallery from "../components/product/ProductGallery";
import ProductInformation from "../components/product/ProductInformation";
import ProductTabs from "../components/product/ProductTabs";
import ProductLightbox from "../components/product/ProductLightbox";
import ContactCTA from "../components/home/ContactCTA";
import NotFound from "./NotFound";

function normalizeStaticApplication(raw) {
  const words = raw.fullName.split(" ");
  const titleHighlight = words.pop() || "";
  const titlePrefix = words.join(" ");

  return {
    id: raw.id,
    breadcrumbLabel: raw.breadcrumbLabel || raw.fullName,
    category: "INDUCTION HEATING APPLICATIONS",
    titlePrefix,
    titleHighlight,
    fullName: raw.fullName,
    shortDescription: raw.descriptionParagraphs?.[0] || "",
    enquiryButtonText: `Enquire about ${titleHighlight || raw.fullName}`,
    images: raw.images || [],
    moreImages: raw.images || [],
    specifications: [
      { label: "Process Type", value: raw.category },
      { label: "Power Range", value: raw.powerRange },
      { label: "Frequency Range", value: raw.frequencyRange },
    ],
    overview: {
      heading: `${raw.fullName} – Overview`,
      paragraphs: raw.descriptionParagraphs || [],
      howItWorks: {
        heading: "How It Works",
        content:
          "HF Power’s solid-state induction power supply delivers alternating current to a custom-engineered induction coil, generating a concentrated magnetic field that heats the metal workpiece rapidly and repeatably without direct physical contact.",
      },
      highlightsHeading: "Key Highlights",
      highlights: raw.overview?.highlights || [],
    },
    faqs: {
      heading: "Frequently Asked Questions",
      items: [
        {
          id: `${raw.id}-faq-1`,
          question: `What is ${raw.fullName}?`,
          answer:
            raw.descriptionParagraphs?.[0] ||
            `${raw.fullName} is a precision industrial induction heating process engineered by HF Power Technologies.`,
        },
        {
          id: `${raw.id}-faq-2`,
          question: `What power and frequency ratings are supported for ${raw.fullName}?`,
          answer: `HF Power Technologies configures ${raw.fullName} systems with power ratings of ${raw.powerRange} and operating frequencies of ${raw.frequencyRange}, tailored to your component material and production cycle.`,
        },
        {
          id: `${raw.id}-faq-3`,
          question: `How can I request a quotation for ${raw.fullName}?`,
          answer: `Click the Enquire button above or call +91 86674 23855 to share your component material, dimensions, target temperature, and production requirements.`,
        },
      ],
    },
  };
}

function mapApiApplication(doc) {
  const images = (doc.images || []).map((img, i) => ({
    id: img._id || `img-${i}`,
    src: resolveCatalogImageUrl(img.imageUrl),
    alt: img.altText || img.title || doc.name,
    caption: img.caption || img.title || "",
    isMain: Boolean(img.isMain),
  }));
  images.sort((a, b) => Number(b.isMain) - Number(a.isMain));

  const moreImages = (doc.moreImages || []).map((img, i) => ({
    id: img._id || `more-${i}`,
    src: resolveCatalogImageUrl(img.imageUrl),
    alt: img.altText || img.title || doc.name,
    caption: img.caption || img.title || "",
  }));

  return {
    id: doc.slug || doc._id,
    breadcrumbLabel: doc.breadcrumbTitle || doc.name,
    category: doc.eyebrow || "INDUCTION HEATING APPLICATIONS",
    titlePrefix: doc.mainTitle || doc.name,
    titleHighlight: doc.highlightedTitle || "",
    fullName: doc.name,
    shortDescription: doc.shortDescription || "",
    enquiryButtonText: doc.enquiryButton?.text || `Enquire about ${doc.name}`,
    images,
    moreImages,
    specifications: (doc.specifications || []).map((s) => ({
      label: s.label,
      value: s.value,
    })),
    overview: {
      heading: doc.overview?.heading || `${doc.name} – Overview`,
      paragraphs: doc.overview?.paragraphs || [],
      howItWorks: {
        heading: doc.overview?.howItWorksHeading || "How It Works",
        content: (doc.overview?.howItWorksParagraphs || []).join("\n\n"),
      },
      highlightsHeading: doc.overview?.highlightsHeading || "Key Highlights",
      highlights: doc.overview?.highlights || [],
    },
    faqs: {
      heading: "Frequently Asked Questions",
      items: (doc.faqs || [])
        .filter((f) => f.isVisible !== false)
        .map((f, i) => ({
          id: f._id || `faq-${i}`,
          question: f.question,
          answer: f.answer,
        })),
    },
  };
}

function ApplicationDetails({ data: propData, onOpenEnquiry }) {
  const { slug } = useParams();
  const activeSlug = slug || propData?.id || "induction-scan-hardening";
  const staticFallback =
    propData ||
    (slug && APPLICATIONS_BY_SLUG[slug]) ||
    (activeSlug === "induction-scan-hardening"
      ? INDUCTION_SCAN_HARDENING_DATA
      : null);

  const [product, setProduct] = useState(
    staticFallback ? normalizeStaticApplication(staticFallback) : null
  );
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setSelectedIndex(0);
    setIsLightboxOpen(false);

    const load = async () => {
      try {
        const res = await applicationService.getPublicBySlug(activeSlug);
        if (active && res?.item) {
          setProduct(mapApiApplication(res.item));
        } else if (active && !staticFallback) {
          setNotFound(true);
        }
      } catch {
        if (active) {
          if (staticFallback) {
            setProduct(normalizeStaticApplication(staticFallback));
          } else {
            setNotFound(true);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [activeSlug, staticFallback]);

  useEffect(() => {
    if (product) {
      document.title = `${product.fullName} | HF Power Technologies`;
    }
  }, [product]);

  if (loading && !product) {
    return (
      <section className="bg-white py-24 text-center text-sm text-[#6B7280]">
        Loading application...
      </section>
    );
  }

  if (notFound || !product) {
    return <NotFound />;
  }

  const handleOpenLightbox = (index) => {
    setSelectedIndex(index);
    setIsLightboxOpen(true);
  };

  return (
    <>
      <section className="bg-white pt-6 pb-16 md:pt-8 md:pb-20">
        <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-12 xl:px-16">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex flex-wrap items-center gap-2.5 py-1 text-[15px] text-black sm:text-base"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 transition-colors duration-200 hover:text-[#980E16]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
            <Link
              to="/#applications"
              className="transition-colors duration-200 hover:text-[#980E16]"
            >
              Applications
            </Link>
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
            <span className="font-semibold text-[#980E16]">
              {product.breadcrumbLabel}
            </span>
          </nav>

          {/* Main Showcase (55% / 45%) */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[55fr_45fr] lg:gap-12">
            <ProductGallery
              images={product.images}
              selectedIndex={selectedIndex}
              onSelectIndex={setSelectedIndex}
              onOpenLightbox={handleOpenLightbox}
            />

            <ProductInformation
              product={product}
              onOpenEnquiry={onOpenEnquiry}
            />
          </div>

          {/* Tabs */}
          <ProductTabs product={product} />
        </div>
      </section>

      {/* Lightbox */}
      <ProductLightbox
        images={product.images}
        isOpen={isLightboxOpen}
        activeIndex={selectedIndex}
        onChangeIndex={setSelectedIndex}
        onClose={() => setIsLightboxOpen(false)}
      />

      {/* Contact CTA */}
      <ContactCTA onOpenEnquiry={onOpenEnquiry} />
    </>
  );
}

export default ApplicationDetails;
