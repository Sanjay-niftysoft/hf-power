function ProductSpecifications({
  specifications,
  heading = "Technical Specifications",
}) {
  return (
    <div className="mt-8">
      <h2 className="font-heading text-lg font-bold text-black">
        {heading}
      </h2>
      <div className="mt-3 border-t border-[#D4D4D4]">
        {specifications.map((spec) => (
          <div
            key={spec.label}
            className="flex items-center justify-between border-b border-[#D4D4D4] py-3.5 text-base"
          >
            <span className="text-black">{spec.label}</span>
            <span className="font-semibold text-black">{spec.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductSpecifications;
