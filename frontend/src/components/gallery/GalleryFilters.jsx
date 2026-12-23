function GalleryFilters({ categories, activeCategory, onSelect }) {
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2.5 overflow-x-auto pb-2"
      role="tablist"
      aria-label="Gallery categories"
    >
      {categories.map((category) => {
        const isActive = category === activeCategory;
        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(category)}
            className={`min-h-[42px] shrink-0 rounded-[4px] px-5 py-2 text-sm font-semibold transition-colors duration-200 cursor-pointer ${
              isActive
                ? "bg-[#980E16] text-white"
                : "border border-[#E5E5E5] bg-[#F3F4F6] text-[#20242A] hover:bg-[#E5E7EB]"
            }`}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}

export default GalleryFilters;
