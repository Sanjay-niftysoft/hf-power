import { useEffect, useState } from "react";
import { Maximize2 } from "lucide-react";

function ProductGallery({
  images = [],
  selectedIndex = 0,
  onSelectIndex,
  onOpenLightbox,
}) {
  const [isFading, setIsFading] = useState(false);

  const mainImage = images[selectedIndex] || images[0];
  const hasMultiple = images.length > 1;

  // Preload gallery images
  useEffect(() => {
    images.forEach((img) => {
      if (img?.src) {
        const pre = new Image();
        pre.src = img.src;
      }
    });
  }, [images]);

  const handleSelect = (nextIdx) => {
    if (nextIdx === selectedIndex) return;
    setIsFading(true);
    window.setTimeout(() => {
      onSelectIndex(nextIdx);
      setIsFading(false);
    }, 150);
  };

  if (!mainImage) return null;

  return (
    <div className="w-full max-w-[868px]">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:gap-[18px]">
        {/* Left-Side Vertical Thumbnails (Tablet & Desktop) */}
        {hasMultiple && (
          <div className="hidden md:flex md:max-h-[578px] md:shrink-0 md:flex-col md:gap-[14px] md:overflow-y-auto md:pr-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {images.map((img, idx) => {
              const isActive = idx === selectedIndex;
              return (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  aria-label={`Show ${img.alt}`}
                  aria-pressed={isActive}
                  className={`group relative h-[70px] w-[70px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-white p-[6px] transition-all duration-250 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] lg:h-[90px] lg:w-[90px] ${
                    isActive
                      ? "border-2 border-[#980E16] shadow-[0_4px_12px_rgba(152,14,22,0.12)]"
                      : "border border-[#E5E7EB] hover:border-[#980E16]"
                  }`}
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="h-full w-full object-contain transition-transform duration-250 ease-out group-hover:scale-105"
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Main Product Image */}
        <div
          onClick={() => onOpenLightbox(selectedIndex)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onOpenLightbox(selectedIndex);
            }
          }}
          aria-label={`View ${mainImage.alt} in fullscreen lightbox`}
          className="group relative flex aspect-[3/2] w-full flex-1 cursor-zoom-in items-center justify-center overflow-hidden rounded-[20px] border border-[#E5E7EB] bg-white md:aspect-auto md:h-[420px] lg:h-[578px]"
        >
          <img
            src={mainImage.src}
            alt={mainImage.alt}
            fetchPriority="high"
            loading="eager"
            className={`h-full w-full object-contain p-4 transition-opacity duration-300 ease-out sm:p-6 ${
              isFading ? "opacity-0" : "opacity-100"
            }`}
          />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenLightbox(selectedIndex);
            }}
            aria-label="Open fullscreen image viewer"
            className="absolute top-4 right-4 flex h-[50px] w-[50px] cursor-pointer items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white text-[#171717] transition-colors duration-200 hover:border-[#980E16] hover:text-[#980E16] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16]"
          >
            <Maximize2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Horizontal Thumbnails */}
        {hasMultiple && (
          <div className="flex gap-2.5 overflow-x-auto pb-1 md:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {images.map((img, idx) => {
              const isActive = idx === selectedIndex;
              return (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => handleSelect(idx)}
                  aria-label={`Show ${img.alt}`}
                  aria-pressed={isActive}
                  className={`h-[65px] w-[65px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-white p-[6px] transition-all duration-250 ${
                    isActive
                      ? "border-2 border-[#980E16] shadow-[0_4px_12px_rgba(152,14,22,0.12)]"
                      : "border border-[#E5E7EB]"
                  }`}
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductGallery;
