import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Pause,
  Play,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  productService,
  resolveCatalogImageUrl,
} from "../../services/catalogService";
import { homepageService } from "../../services/homepageService";
import ProductLightbox from "../product/ProductLightbox";

const AUTOPLAY_DELAY = 3000;
const DEFAULT_SETTINGS = {
  eyebrow: "FEATURED PRODUCT",
  autoplay: true,
  autoplayDuration: AUTOPLAY_DELAY,
  showNavigationControls: true,
  isVisible: true,
};

function getProductImages(product) {
  const images = (product.images || [])
    .filter(
      (image) =>
        image?.imageUrl &&
        image.isVisible !== false
    )
    .map((image, index) => ({
      id: image._id || `${product.slug}-image-${index}`,
      src: resolveCatalogImageUrl(image.imageUrl),
      thumbnail: resolveCatalogImageUrl(image.thumbnailUrl || image.imageUrl),
      alt: image.altText || image.title || product.name,
      caption: image.caption || image.title || "",
      isMain: Boolean(image.isMain),
      displayOrder: Number(image.displayOrder) || index,
    }))
    .sort(
      (a, b) =>
        Number(b.isMain) - Number(a.isMain) ||
        a.displayOrder - b.displayOrder
    );

  if (product.homepageImage) {
    const src = resolveCatalogImageUrl(product.homepageImage);
    if (!images.some((image) => image.src === src)) {
      images.unshift({
        id: `${product.slug}-homepage-image`,
        src,
        thumbnail: src,
        alt: product.name,
        caption: "",
      });
    }
  }

  return images;
}

function getProductHighlights(product) {
  const values =
    product.homepageHighlights?.length > 0
      ? product.homepageHighlights
      : product.overview?.highlights || [];
  return values.filter((value) => typeof value === "string" && value.trim()).slice(0, 4);
}

function sortHomepageProducts(items) {
  return [...items].sort((a, b) => {
    if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
      return a.isFeatured ? -1 : 1;
    }
    const orderA = Number(a.homepageOrder) || Number(a.displayOrder) || 0;
    const orderB = Number(b.homepageOrder) || Number(b.displayOrder) || 0;
    return orderA - orderB;
  });
}

function FeaturedProduct({ onOpenEnquiry }) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [products, setProducts] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [selectedImage, setSelectedImage] = useState({ slug: "", index: 0 });
  const [lightboxProductSlug, setLightboxProductSlug] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const requestInFlight = useRef(false);

  const loadProducts = useCallback(async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    try {
      const [productsResult, settingsResult] = await Promise.allSettled([
        productService.listPublic(),
        homepageService.getPublicSettings(),
      ]);
      if (productsResult.status === "fulfilled") {
        const response = productsResult.value;
        const items = Array.isArray(response?.items) ? response.items : [];
        const sorted = sortHomepageProducts(items);
        setProducts(sorted);
        setSelectedSlug((current) =>
          sorted.some((item) => item.slug === current)
            ? current
            : sorted[0]?.slug || ""
        );
        setError("");
      } else {
        setError("Featured products could not be loaded. Please try again later.");
      }
      if (settingsResult.status === "fulfilled") {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...settingsResult.value?.settings?.products,
        });
      }
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    const handleVisible = () => {
      if (document.visibilityState === "visible") loadProducts();
    };
    window.addEventListener("focus", loadProducts);
    document.addEventListener("visibilitychange", handleVisible);
    return () => {
      window.removeEventListener("focus", loadProducts);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [loadProducts]);

  const activeProduct = useMemo(
    () => products.find((item) => item.slug === selectedSlug) || products[0],
    [products, selectedSlug]
  );
  const productImages = useMemo(
    () => (activeProduct ? getProductImages(activeProduct) : []),
    [activeProduct]
  );
  const selectedImageIndex =
    selectedImage.slug === activeProduct?.slug ? selectedImage.index : 0;
  const activeImage =
    productImages[selectedImageIndex] || productImages[0] || null;
  const activeIndex = Math.max(
    0,
    products.findIndex((item) => item.slug === activeProduct?.slug)
  );

  const changeProduct = useCallback(
    (direction) => {
      if (products.length < 2) return;
      const nextIndex =
        (activeIndex + direction + products.length) % products.length;
      setLightboxProductSlug("");
      setSelectedSlug(products[nextIndex].slug);
    },
    [activeIndex, products]
  );

  const selectImage = (index) => {
    setSelectedImage({ slug: activeProduct.slug, index });
  };
  const openLightbox = () => {
    if (activeImage) setLightboxProductSlug(activeProduct.slug);
  };

  useEffect(() => {
    if (
      products.length < 2 ||
      !settings.autoplay ||
      paused ||
      interacting ||
      prefersReducedMotion
    ) {
      return undefined;
    }
    const timer = window.setInterval(
      () => changeProduct(1),
      Number(settings.autoplayDuration) || AUTOPLAY_DELAY
    );
    return () => window.clearInterval(timer);
  }, [
    changeProduct,
    interacting,
    paused,
    prefersReducedMotion,
    products.length,
    settings.autoplay,
    settings.autoplayDuration,
  ]);

  if (
    (!loading && !error && products.length === 0) ||
    (!loading && !settings.isVisible)
  ) {
    return null;
  }

  const hasHomepageTitle = Boolean(activeProduct?.homepageTitle?.trim());
  const title = activeProduct
    ? activeProduct.homepageTitle ||
      activeProduct.mainTitle ||
      activeProduct.name
    : "";
  const titleHighlight =
    activeProduct && !hasHomepageTitle ? activeProduct.highlightedTitle : "";
  const category = activeProduct
    ? activeProduct.eyebrow || settings.eyebrow
    : settings.eyebrow;
  const description = activeProduct
    ? activeProduct.homepageDescription ||
      activeProduct.shortDescription ||
      activeProduct.overview?.paragraphs?.[0] ||
      ""
    : "";
  const specifications = (activeProduct?.specifications || []).filter(
    (specification) => specification.label && specification.value
  );
  const highlights = activeProduct ? getProductHighlights(activeProduct) : [];
  const descriptionParagraphs = description
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const enquiryButtonText =
    activeProduct?.enquiryButton?.text ||
    `Enquire about ${activeProduct?.name || "this product"}`;
  const detailsButtonText =
    activeProduct?.homepageButtonText || "View product details";
  const handleEnquire = () => {
    if (onOpenEnquiry) {
      onOpenEnquiry(activeProduct.name);
    } else {
      navigate("/contact-us", { state: { product: activeProduct.name } });
    }
  };

  return (
    <section
      id="products"
      className="overflow-hidden bg-white py-9 md:py-14 lg:py-20"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-12 xl:px-16">
        {loading ? (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[55fr_45fr] lg:gap-12">
            <div className="flex gap-4">
              <div className="hidden w-[90px] shrink-0 space-y-3 md:block">
                {[0, 1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-[90px] animate-pulse rounded-xl bg-slate-100"
                  />
                ))}
              </div>
              <div className="aspect-[3/2] w-full animate-pulse rounded-[20px] bg-slate-100 lg:aspect-auto lg:h-[578px]" />
            </div>
            <div className="space-y-5">
              <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
              <div className="h-10 w-3/4 animate-pulse rounded bg-slate-200" />
              <div className="h-24 animate-pulse rounded bg-slate-100" />
              <div className="h-20 animate-pulse rounded bg-slate-100" />
              <div className="h-11 w-52 animate-pulse rounded bg-slate-200" />
            </div>
          </div>
        ) : error ? (
          <p role="status" className="rounded-lg bg-[#F5F6F8] p-4 text-sm text-[#414854]">
            {error}
          </p>
        ) : activeProduct ? (
          <div
            tabIndex={0}
            aria-label="Featured products carousel. Use left and right arrow keys to change product."
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") changeProduct(-1);
              if (event.key === "ArrowRight") changeProduct(1);
            }}
            onMouseEnter={() => setInteracting(true)}
            onMouseLeave={() => setInteracting(false)}
            onFocus={() => setInteracting(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setInteracting(false);
              }
            }}
            onTouchStart={(event) => setDragStart(event.touches[0].clientX)}
            onTouchEnd={(event) => {
              if (dragStart === null) return;
              const distance = event.changedTouches[0].clientX - dragStart;
              if (Math.abs(distance) > 50) changeProduct(distance > 0 ? -1 : 1);
              setDragStart(null);
            }}
            className="outline-none focus-visible:ring-2 focus-visible:ring-[#980E16]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProduct.slug}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 18 }
                }
                animate={{ opacity: 1, x: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                transition={{ duration: prefersReducedMotion ? 0.15 : 0.35 }}
                className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[48fr_52fr] lg:gap-14"
              >
                <div className="order-2 flex flex-col lg:order-1">
                  <div className="flex items-center gap-3">
                    <span
                      className="inline-block h-[2px] w-7 bg-[#980E16]"
                      aria-hidden="true"
                    />
                    <span className="text-[12px] font-semibold tracking-[1.5px] text-[#980E16] uppercase sm:text-[14px]">
                      {category}
                    </span>
                  </div>

                  <h2
                    className="mt-4 font-heading text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.15] font-bold tracking-tight text-black"
                  >
                    {title}{" "}
                    {titleHighlight && (
                      <span className="text-[#980E16]">{titleHighlight}</span>
                    )}
                  </h2>
                  {descriptionParagraphs.slice(0, 2).map((paragraph, index) => (
                    <p
                      key={`${activeProduct.slug}-description-${index}`}
                      className="mt-5 max-w-[540px] text-[15px] leading-[1.7] text-[#101820] md:text-[17px]"
                    >
                      {paragraph}
                    </p>
                  ))}

                  {specifications.length > 0 ? (
                    <div className="mt-8">
                      <h3 className="font-heading text-lg font-bold text-black">
                        {activeProduct.specificationHeading ||
                          "Technical Specifications"}
                      </h3>
                      <div className="mt-3 border-t border-[#D4D4D4]">
                        {specifications.map((specification, index) => (
                          <div
                            key={`${specification.label}-${index}`}
                            className="flex items-center justify-between gap-4 border-b border-[#D4D4D4] py-3 text-sm sm:text-base"
                          >
                            <span className="text-black">
                              {specification.label}
                            </span>
                            <span className="text-right font-semibold text-black">
                              {specification.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    highlights.length > 0 && (
                      <ul className="mt-6 space-y-2.5 border-t border-[#E5E5E5] pt-5">
                        {highlights.map((highlight, index) => (
                          <li
                            key={`${activeProduct.slug}-${index}`}
                            className="text-sm font-medium text-[#101820] md:text-[15px]"
                          >
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    )
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                    {activeProduct.enquiryButton?.isVisible !== false && (
                      <button
                        type="button"
                        onClick={handleEnquire}
                        className="group inline-flex h-[56px] items-center justify-center gap-2.5 rounded-[6px] bg-[#980E16] px-8 text-base font-semibold text-white transition-colors duration-200 hover:bg-[#780B12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16]"
                      >
                        <span>{enquiryButtonText}</span>
                        <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${activeProduct.slug}`)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#171717] transition-colors hover:text-[#980E16]"
                    >
                      {detailsButtonText}
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>

                  {products.length > 1 && settings.showNavigationControls && (
                    <div className="mt-6 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => changeProduct(-1)}
                        aria-label="Previous product"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] text-[#414854] transition hover:border-[#980E16] hover:text-[#980E16]"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <span className="min-w-[62px] text-center text-sm font-semibold tracking-wider text-[#414854]">
                        {String(activeIndex + 1).padStart(2, "0")} /{" "}
                        {String(products.length).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeProduct(1)}
                        aria-label="Next product"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] text-[#414854] transition hover:border-[#980E16] hover:text-[#980E16]"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaused((value) => !value)}
                        aria-label={paused ? "Play carousel" : "Pause carousel"}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#414854] transition hover:bg-[#F5F6F8] hover:text-[#980E16]"
                      >
                        {paused ? (
                          <Play className="h-4 w-4" />
                        ) : (
                          <Pause className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <div className="order-1 w-full min-w-0 lg:order-2">
                  <div
                    className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white p-4 sm:aspect-[5/4] sm:p-6 lg:h-[500px] lg:aspect-auto"
                    onClick={() => navigate(`/products/${activeProduct.slug}`)}
                  >
                    {activeImage && (
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.img
                          key={`${activeProduct.slug}-${activeImage.id}`}
                          src={activeImage.src}
                          alt={activeImage.alt}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0.15 : 0.3,
                          }}
                          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </AnimatePresence>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : null}
      </div>
      {productImages.length > 0 && (
        <ProductLightbox
          images={productImages}
          isOpen={lightboxProductSlug === activeProduct?.slug}
          activeIndex={selectedImageIndex}
          onChangeIndex={selectImage}
          onClose={() => setLightboxProductSlug("")}
        />
      )}
    </section>
  );
}

export default FeaturedProduct;
