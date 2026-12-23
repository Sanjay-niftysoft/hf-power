import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

function ImageLightbox({
  images,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}) {
  const isOpen = currentIndex !== null && images[currentIndex];
  const current = isOpen ? images[currentIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, onPrev, onNext]);

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#20242A]/92 p-4 md:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          onClick={onClose}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-[4px] bg-white/10 text-white transition-colors hover:bg-[#980E16] cursor-pointer md:right-6 md:top-6"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Prev button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPrev();
            }}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[4px] bg-white/10 text-white transition-colors hover:bg-[#980E16] cursor-pointer md:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* Next button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            aria-label="Next image"
            className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-[4px] bg-white/10 text-white transition-colors hover:bg-[#980E16] cursor-pointer md:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Main Image */}
          <div
            className="relative max-h-[85vh] max-w-4xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={current.image}
              alt={current.alt}
              className="mx-auto max-h-[75vh] w-auto object-contain"
            />
            <div className="mt-4 flex items-center justify-between gap-4 text-sm text-white">
              <span className="font-heading font-semibold">{current.title}</span>
              <span className="text-white/75">
                {String(currentIndex + 1).padStart(2, "0")} /{" "}
                {String(images.length).padStart(2, "0")}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default ImageLightbox;
