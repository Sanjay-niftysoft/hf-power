import { useState } from "react";
import { motion } from "framer-motion";
import ProductOverview from "./ProductOverview";
import ProductFAQ from "./ProductFAQ";
import ProductMoreImages from "./ProductMoreImages";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "faqs", label: "FAQs" },
  { id: "images", label: "More Images" },
];

function ProductTabs({ product }) {
  const [activeTab, setActiveTab] = useState("overview");

  const handleKeyDown = (e, idx) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  };

  return (
    <div className="mt-14 md:mt-16">
      {/* Horizontal Tab Bar */}
      <div
        role="tablist"
        aria-label="Product information sections"
        className="flex items-center gap-8 border-b border-[#D4D4D4] sm:gap-12 md:gap-16"
      >
        {TABS.map((tab, idx) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={`relative cursor-pointer pb-3.5 font-heading text-base transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] sm:text-[18px] ${
                isActive
                  ? "font-semibold text-[#980E16]"
                  : "font-medium text-black hover:text-[#980E16]"
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="product-tab-underline"
                  className="absolute inset-x-0 -bottom-[1px] h-[3px] bg-[#980E16]"
                  transition={{ duration: 0.25, ease: "easeOut" }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="pt-8 md:pt-10">
        {activeTab === "overview" && (
          <div
            id="panel-overview"
            role="tabpanel"
            aria-labelledby="tab-overview"
          >
            <ProductOverview overview={product.overview} />
          </div>
        )}
        {activeTab === "faqs" && (
          <div id="panel-faqs" role="tabpanel" aria-labelledby="tab-faqs">
            <ProductFAQ faqs={product.faqs} />
          </div>
        )}
        {activeTab === "images" && (
          <div id="panel-images" role="tabpanel" aria-labelledby="tab-images">
            <ProductMoreImages images={product.moreImages} />
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductTabs;
