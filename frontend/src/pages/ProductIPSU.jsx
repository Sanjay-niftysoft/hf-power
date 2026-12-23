import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { IPSU_PRODUCT_DATA } from "../data/productData";
import {
  productService,
  resolveCatalogImageUrl,
} from "../services/catalogService";
import ProductGallery from "../components/product/ProductGallery";
import ProductInformation from "../components/product/ProductInformation";
import ProductTabs from "../components/product/ProductTabs";
import ProductLightbox from "../components/product/ProductLightbox";
import ContactCTA from "../components/home/ContactCTA";
import NotFound from "./NotFound";

function mapApiProduct(doc) {
  const images = (doc.images || []).map((img, i) => ({
    id: img._id || `img-${i}`,
    src: resolveCatalogImageUrl(img.imageUrl),
    alt: img.altText || img.title || doc.name,
    caption: img.caption || img.title || "",
    isMain: Boolean(img.isMain),
  }));

  // Ensure main image is first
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
    category: doc.eyebrow || "POWER SUPPLY SYSTEMS",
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
      howItWorks:
        doc.overview?.showHowItWorks === false ||
        !(doc.overview?.howItWorksParagraphs || []).some(
          (p) => typeof p === "string" && p.trim()
        )
          ? null
          : {
              heading: doc.overview?.howItWorksHeading || "How It Works",
              content: (doc.overview?.howItWorksParagraphs || [])
                .filter((p) => typeof p === "string" && p.trim())
                .join("\n\n"),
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
    seo: doc.seo || {},
  };
}

function ProductIPSU({ onOpenEnquiry }) {
  const { slug } = useParams();
  const activeSlug = slug || "ipsu";

  const [product, setProduct] = useState(
    activeSlug === "ipsu" ? IPSU_PRODUCT_DATA : null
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
        const res = await productService.getPublicBySlug(activeSlug);
        if (active && res?.item) {
          setProduct(mapApiProduct(res.item));
        } else if (active && activeSlug !== "ipsu") {
          setNotFound(true);
        }
      } catch {
        if (active) {
          if (activeSlug === "ipsu") {
            setProduct(IPSU_PRODUCT_DATA);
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
  }, [activeSlug]);

  useEffect(() => {
    if (!product) return;
    document.title =
      product.seo?.metaTitle || `${product.fullName} | HF Power Technologies`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && (product.seo?.metaDescription || product.shortDescription)) {
      metaDesc.setAttribute(
        "content",
        product.seo?.metaDescription || product.shortDescription
      );
    }
  }, [product]);

  if (loading && !product) {
    return (
      <section className="bg-white py-24 text-center text-sm text-[#6B7280]">
        Loading product...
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
          {/* 1. Breadcrumb Navigation */}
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
              to="/#products"
              className="transition-colors duration-200 hover:text-[#980E16]"
            >
              Products
            </Link>
            <ChevronRight className="h-4 w-4 text-[#9CA3AF]" aria-hidden="true" />
            <span className="font-semibold text-[#980E16]">
              {product.breadcrumbLabel}
            </span>
          </nav>

          {/* 2. Main Product Showcase (55% / 45%) */}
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

          {/* 3. Interactive Product Information Tabs */}
          <ProductTabs product={product} />
        </div>
      </section>

      {/* 4. Fullscreen Lightbox Viewer */}
      <ProductLightbox
        images={product.images}
        isOpen={isLightboxOpen}
        activeIndex={selectedIndex}
        onChangeIndex={setSelectedIndex}
        onClose={() => setIsLightboxOpen(false)}
      />

      {/* 5. Contact CTA */}
      <ContactCTA onOpenEnquiry={onOpenEnquiry} />
    </>
  );
}

export default ProductIPSU;
