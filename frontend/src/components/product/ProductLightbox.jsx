import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

function ProductLightbox({
  images,
  isOpen,
  activeIndex,
  onChangeIndex,
  onClose,
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const touchStartXRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  const total = images.length;
  const current = images[activeIndex] || images[0];

  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  const handlePrev = useCallback(() => {
    resetZoom();
    onChangeIndex((activeIndex - 1 + total) % total);
  }, [activeIndex, total, onChangeIndex, resetZoom]);

  const handleNext = useCallback(() => {
    resetZoom();
    onChangeIndex((activeIndex + 1) % total);
  }, [activeIndex, total, onChangeIndex, resetZoom]);

  const handleZoomIn = useCallback(() => {
    setZoom((z) => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((z) => {
      const next = Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  }, []);

  // Lock body scroll & restore focus
  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
      else if (e.key === "+" || e.key === "=") handleZoomIn();
      else if (e.key === "-") handleZoomOut();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose, handlePrev, handleNext, handleZoomIn, handleZoomOut]);

  if (!isOpen) return null;

  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) handleZoomIn();
    else handleZoomOut();
  };

  const handlePointerDown = (e) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!isDragging || zoom <= 1) return;
    setPan({
      x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => setIsDragging(false);

  const handleTouchStart = (e) => {
    if (zoom > 1 || e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null || zoom > 1) return;
    const diff = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(diff) > 45) {
      if (diff > 0) handlePrev();
      else handleNext();
    }
  };

  const counterText = `${String(activeIndex + 1).padStart(2, "0")} / ${String(
    total
  ).padStart(2, "0")}`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Product image fullscreen viewer"
      onClick={onClose}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/92 p-4 backdrop-blur-sm transition-opacity duration-300 sm:p-6"
    >
      {/* Top Bar: Counter & Controls */}
      <div
        className="flex items-center justify-between text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-heading text-sm font-medium tracking-wider text-white/90">
          {counterText}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
            aria-label="Reset zoom"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="ml-2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-[#980E16]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Center Image Stage */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          aria-label="Previous image"
          className="absolute left-1 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#980E16] sm:left-4"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div
          onClick={(e) => e.stopPropagation()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`flex max-h-[80vh] max-w-[90vw] items-center justify-center select-none ${
            zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-default"
          }`}
        >
          <img
            src={current.src}
            alt={current.alt}
            draggable={false}
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
            className="max-h-[80vh] max-w-[90vw] object-contain transition-transform duration-200 ease-out"
          />
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          aria-label="Next image"
          className="absolute right-1 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#980E16] sm:right-4"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>

      {/* Bottom Thumbnails */}
      <div
        className="flex flex-col items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        {current.caption && (
          <p className="text-center text-xs text-white/80 sm:text-sm">
            {current.caption}
          </p>
        )}
        <div className="flex items-center justify-center gap-2.5 overflow-x-auto py-1">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => {
                resetZoom();
                onChangeIndex(idx);
              }}
              aria-label={`Select ${img.alt}`}
              className={`h-12 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 bg-white/10 p-1 transition-all sm:h-14 sm:w-20 ${
                idx === activeIndex
                  ? "border-[#980E16] opacity-100"
                  : "border-transparent opacity-60 hover:opacity-95"
              }`}
            >
              <img
                src={img.src}
                alt={img.alt}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default ProductLightbox;
