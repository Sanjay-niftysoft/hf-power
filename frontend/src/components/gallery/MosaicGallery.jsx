import { useState, useMemo, useEffect } from "react";
import { galleryData } from "../../data/galleryData";
import {
  galleryService,
  resolveGalleryImageUrl,
} from "../../services/galleryService";
import Container from "../common/Container";
import GalleryImage from "./GalleryImage";
import ImageLightbox from "./ImageLightbox";

const INITIAL_COUNT = 12;
const LOAD_STEP = 8;

function MosaicGallery() {
  const [images, setImages] = useState(galleryData);
  const [visibleCount, setVisibleCount] = useState(INITIAL_COUNT);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let mounted = true;
    const fetchGallery = async () => {
      try {
        const res = await galleryService.getPublic();
        const items = res?.items || res?.data || res?.images || [];
        if (mounted && Array.isArray(items) && items.length > 0) {
          setImages(
            items.map((item) => ({
              id: item._id || item.id,
              image: resolveGalleryImageUrl(item.imageUrl),
              src: resolveGalleryImageUrl(item.imageUrl),
              thumbnail: resolveGalleryImageUrl(
                item.thumbnailUrl || item.imageUrl
              ),
              title: item.title,
              alt: item.altText || item.title,
              displayOrder: item.displayOrder,
            }))
          );
        }
      } catch {
        // Gracefully fall back to static galleryData if backend is offline
      }
    };
    fetchGallery();
    return () => {
      mounted = false;
    };
  }, []);

  const visibleImages = images.slice(0, visibleCount);
  const hasMore = visibleCount < images.length;

  // Distribute images into 4 staggered columns for desktop mosaic
  const columns = useMemo(() => {
    const cols = [[], [], [], []];
    visibleImages.forEach((img, idx) => {
      cols[idx % 4].push({ img, globalIdx: idx });
    });
    return cols;
  }, [visibleImages]);

  return (
    <section className="relative overflow-hidden bg-white py-14 md:py-20">
      <Container className="relative z-10">
        {/* Centered Heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <div className="mb-3 flex items-center justify-center gap-3">
            <span
              className="inline-block h-[2px] w-7 bg-[#980E16]"
              aria-hidden="true"
            />
            <span className="text-xs font-semibold tracking-[0.14em] text-[#20242A] uppercase">
              OUR GALLERY
            </span>
            <span
              className="inline-block h-[2px] w-7 bg-[#980E16]"
              aria-hidden="true"
            />
          </div>

          <h2
            className="font-heading font-bold leading-tight tracking-[-0.02em] text-[#20242A]"
            style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
          >
            Engineering in Focus.
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed text-black md:text-[17px]">
            Explore our equipment, manufacturing processes and industrial
            applications through our gallery.
          </p>
        </div>

        {/* Desktop 4-Column Staggered Mosaic */}
        <div className="hidden gap-4 lg:grid lg:grid-cols-4 lg:gap-5">
          {columns.map((col, colIdx) => {
            const staggerClass =
              colIdx === 1
                ? "mt-8"
                : colIdx === 2
                  ? "mt-3"
                  : colIdx === 3
                    ? "mt-12"
                    : "";
            return (
              <div key={colIdx} className={`flex flex-col gap-5 ${staggerClass}`}>
                {col.map(({ img, globalIdx }) => (
                  <GalleryImage
                    key={img.id}
                    item={img}
                    index={globalIdx}
                    onOpen={() => setLightboxIndex(globalIdx)}
                  />
                ))}
              </div>
            );
          })}
        </div>

        {/* Mobile & Tablet Mosaic (2 cols mobile, 3 cols tablet) */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:hidden">
          {visibleImages.map((img, idx) => (
            <GalleryImage
              key={img.id}
              item={img}
              index={idx}
              onOpen={() => setLightboxIndex(idx)}
            />
          ))}
        </div>

        {/* Load More Button */}
        {hasMore && (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + LOAD_STEP)}
              className="inline-flex min-h-[46px] items-center justify-center rounded-[4px] bg-[#980E16] px-8 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#780B12] cursor-pointer"
            >
              Load More Images
            </button>
          </div>
        )}
      </Container>

      <ImageLightbox
        images={visibleImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onPrev={() =>
          setLightboxIndex((prev) =>
            prev === 0 ? visibleImages.length - 1 : prev - 1
          )
        }
        onNext={() =>
          setLightboxIndex((prev) =>
            prev === visibleImages.length - 1 ? 0 : prev + 1
          )
        }
      />
    </section>
  );
}

export default MosaicGallery;
