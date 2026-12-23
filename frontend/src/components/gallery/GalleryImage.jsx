import { Maximize2 } from "lucide-react";
import { motion } from "framer-motion";

const ASPECT_CLASSES = {
  tall: "aspect-[3/4]",
  square: "aspect-square",
  wide: "aspect-[4/3]",
};

function GalleryImage({ item, index, onOpen }) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, delay: Math.min((index % 4) * 0.06, 0.25) }}
      onClick={() => onOpen(item)}
      aria-label={`View ${item.title}`}
      className={`group relative block w-full overflow-hidden bg-[#F3F4F6] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] ${
        ASPECT_CLASSES[item.aspectRatio] || ASPECT_CLASSES.square
      }`}
    >
      <img
        src={item.image}
        alt={item.alt}
        loading="lazy"
        className="h-full w-full object-cover object-center transition-transform duration-350 ease-out group-hover:scale-[1.05]"
      />

      <div
        className="absolute inset-0 flex flex-col justify-between bg-[#20242A]/55 p-4 opacity-0 transition-opacity duration-350 group-hover:opacity-100"
        aria-hidden="true"
      >
        <div className="flex justify-end">
          <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-white/15 text-white backdrop-blur-xs">
            <Maximize2 className="h-4 w-4" />
          </span>
        </div>
        <div>
          <span className="mt-0.5 block font-heading text-sm font-semibold text-white md:text-base">
            {item.title}
          </span>
        </div>
      </div>
    </motion.button>
  );
}

export default GalleryImage;
