import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";

function ApplicationGallery({
  images,
  badge,
  highlights,
  selectedIndex,
  onSelectIndex,
  onOpenLightbox,
}) {
  const [isFading, setIsFading] = useState(false);
  const desktopListRef = useRef(null);
  const thumbRefs = useRef([]);

  const current = images[selectedIndex] || images[0];
  const hasMoreThanFive = images.length > 5;

  const handleSelect = (idx) => {
    if (idx === selectedIndex) return;
    setIsFading(true);
    window.setTimeout(() => {
      onSelectIndex(idx);
      setIsFading(false);
    }, 150);
  };

  useEffect(() => {
    const el = thumbRefs.current[selectedIndex];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
    }
  }, [selectedIndex]);

  const scrollDesktopThumbs = (dir) => {
    if (!desktopListRef.current) return;
    desktopListRef.current.scrollBy({
      top: dir * 170,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* Column 1 (Desktop): Vertical Thumbnail Gallery */}
      <div className="hidden lg:flex lg:flex-col lg:items-center">
        {hasMoreThanFive && (
          <button
            type="button"
            onClick={() => scrollDesktopThumbs(-1)}
            aria-label="Scroll thumbnails up"
            className="mb-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#101010] transition-colors hover:border-[#980E16] hover:text-[#980E16]"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
        )}

        <div
          ref={desktopListRef}
          className="flex max-h-[800px] w-full flex-col gap-5 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={img.id}
                ref={(el) => {
                  thumbRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => handleSelect(idx)}
                aria-label={`View ${img.alt}`}
                className={`group h-[138px] w-[132px] shrink-0 cursor-pointer overflow-hidden rounded-[18px] bg-white transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] ${
                  isSelected
                    ? "border-2 border-[#980E16]"
                    : "border border-[#E5E5E5] hover:border-[#980E16]/60"
                }`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                />
              </button>
            );
          })}
        </div>

        {hasMoreThanFive && (
          <button
            type="button"
            onClick={() => scrollDesktopThumbs(1)}
            aria-label="Scroll thumbnails down"
            className="mt-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#101010] transition-colors hover:border-[#980E16] hover:text-[#980E16]"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Column 2: Main Product Image */}
      <div className="flex flex-col">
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
          aria-label={`Open ${current.alt} in fullscreen lightbox`}
          className="group relative h-[340px] w-full cursor-zoom-in overflow-hidden bg-white sm:h-[460px] lg:h-[680px] xl:h-[740px]"
        >
          {badge && (
            <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-[#980E16] px-5 py-[9px] text-[14px] font-semibold text-white">
              {badge}
            </span>
          )}

          <img
            src={current.src}
            alt={current.alt}
            fetchPriority="high"
            loading="eager"
            className={`h-full w-full object-contain object-center transition-all duration-400 ease-out group-hover:scale-[1.03] ${
              isFading ? "opacity-0" : "opacity-100"
            }`}
          />
        </div>

        {/* Pagination Indicators */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {images.map((img, idx) => {
            const isActive = idx === selectedIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => handleSelect(idx)}
                aria-label={`Go to image ${idx + 1}`}
                className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-6 bg-[#101010]"
                    : "w-2 bg-[#D4D4D4] hover:bg-[#999999]"
                }`}
              />
            );
          })}
        </div>

        {/* Mobile/Tablet Horizontal Thumbnails */}
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1 lg:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {images.map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => handleSelect(idx)}
                aria-label={`View ${img.alt}`}
                className={`h-[76px] w-[76px] shrink-0 cursor-pointer overflow-hidden rounded-[12px] bg-white transition-all duration-200 ${
                  isSelected
                    ? "border-2 border-[#980E16]"
                    : "border border-[#E5E5E5]"
                }`}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>

        {/* Key Highlights below image */}
        {highlights && highlights.length > 0 && (
          <div className="mt-6 border-t border-[#E5E5E5] pt-5">
            <p className="mb-3 text-[13px] font-bold tracking-[2px] text-[#980E16] uppercase">
              Key Highlights
            </p>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-[14px] text-[#101010]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#980E16]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}

export default ApplicationGallery;
