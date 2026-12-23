function SectionHeading({
  label,
  title,
  light = false,
  center = false,
  className = "",
}) {
  return (
    <div className={`${center ? "text-center" : ""} ${className}`}>
      {label && (
        <div
          className={`mb-3 flex items-center gap-3 ${center ? "justify-center" : ""
            }`}
        >
          <span
            className={`inline-block h-[2px] w-7 ${light ? "bg-white" : "bg-[#6B7280]"
              }`}
            aria-hidden="true"
          />
          <span
            className={`text-xs font-semibold tracking-[0.14em] uppercase ${light ? "text-white" : "text-[#555555]"
              }`}
          >
            {label}
          </span>
          {center && (
            <span
              className={`inline-block h-[2px] w-7 ${light ? "bg-white" : "bg-[#6B7280]"
                }`}
              aria-hidden="true"
            />
          )}
        </div>
      )}
      {title && (
        <h2
          className={`font-bold leading-[1.12] tracking-[-0.02em] ${light ? "text-white" : "text-[#20242A]"
            }`}
          style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
        >
          {title}
        </h2>
      )}
    </div>
  );
}

export default SectionHeading;
