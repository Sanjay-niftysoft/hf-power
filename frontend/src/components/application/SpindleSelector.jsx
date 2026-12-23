function SpindleSelector({ options, selected, onSelect }) {
  if (!options || options.length === 0) return null;

  return (
    <div className="mt-8">
      <p className="mb-3.5 text-[15px] font-bold tracking-[2.5px] text-[#101010] uppercase">
        SPINDLE OPTIONS
      </p>
      <div className="flex flex-wrap items-center gap-3.5">
        {options.map((option) => {
          const isActive = selected === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              aria-pressed={isActive}
              className={`h-[48px] cursor-pointer rounded-full px-6 text-base font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] ${
                isActive
                  ? "bg-[#101010] text-white"
                  : "border border-[#D9D9D9] bg-white text-[#101010] hover:border-[#101010]"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default SpindleSelector;
