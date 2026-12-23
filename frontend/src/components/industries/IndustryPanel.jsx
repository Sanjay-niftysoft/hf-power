import { motion } from "framer-motion";
import { getIndustryIcon } from "./industryIcons";

function IndustryPanel({ item, index, isFullWidth = false }) {
  const Icon = getIndustryIcon(item.icon || item.iconName);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.35) }}
      className="group flex flex-col overflow-hidden md:min-h-[240px] md:flex-row"
    >
      {/* Left: Diagonal Image Container */}
      <div
        className={`relative h-52 w-full shrink-0 overflow-hidden bg-white md:h-auto ${
          isFullWidth ? "md:w-[34%]" : "md:w-[40%]"
        } md:[clip-path:polygon(14%_0,100%_0,86%_100%,0_100%)]`}
      >
        <img
          src={item.image}
          alt={item.imageAlt}
          loading="lazy"
          className="h-full w-full object-contain object-center p-2 transition-transform duration-400 ease-out group-hover:scale-[1.06]"
        />
      </div>

      {/* Right: Light Grey Content Area with Diagonal Right Edge */}
      <div
        className={`flex flex-1 flex-col justify-center bg-[#F3F4F6] p-6 transition-colors duration-300 group-hover:bg-[#E5E7EB] md:-ml-6 md:py-7 md:pl-12 md:pr-10 ${
          isFullWidth ? "md:w-[66%]" : "md:w-[60%]"
        } md:[clip-path:polygon(6%_0,100%_0,94%_100%,0_100%)]`}
      >
        {/* Horizontal Heading Row */}
        <div className="flex items-center gap-3.5">
          <Icon className="h-8 w-8 shrink-0 text-[#980E16] stroke-[1.6] transition-transform duration-300 group-hover:scale-105" />
          <span
            className="h-10 w-px shrink-0 bg-[#D1D5DB]"
            aria-hidden="true"
          />
          <h3 className="flex-1 font-heading text-[20px] font-semibold leading-snug text-[#980E16] md:text-[22px]">
            {item.title}
          </h3>
        </div>

        <p className="mt-4 text-[15px] leading-[1.65] text-black md:text-[16px]">
          {item.description}
        </p>
      </div>
    </motion.article>
  );
}

export default IndustryPanel;
