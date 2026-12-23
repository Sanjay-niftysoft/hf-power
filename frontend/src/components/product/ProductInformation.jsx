import { ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ProductSpecifications from "./ProductSpecifications";

function ProductInformation({
  product,
  onOpenEnquiry,
  specsHeading = "Technical Specifications",
}) {
  const navigate = useNavigate();

  const handleEnquire = () => {
    if (onOpenEnquiry) {
      onOpenEnquiry(product.fullName);
    } else {
      navigate("/contact-us", { state: { product: product.fullName } });
    }
  };

  return (
    <div className="w-full">
      {/* Category Label */}
      <div className="flex items-center gap-3">
        <span
          className="inline-block h-[2px] w-7 bg-[#980E16]"
          aria-hidden="true"
        />
        <span className="text-[14px] font-semibold tracking-[1.5px] text-[#980E16] uppercase">
          {product.category}
        </span>
      </div>

      {/* Product Title */}
      <h1
        className="mt-4 font-heading leading-[1.15] font-bold tracking-tight text-black"
        style={{ fontSize: "clamp(1.35rem, 2.8vw, 2.25rem)" }}
      >
        {product.titlePrefix}{" "}
        <span className="text-[#980E16]">{product.titleHighlight}</span>
      </h1>

      {/* Short Description */}
      <p className="mt-5 max-w-[540px] text-[15px] leading-[1.7] text-black sm:text-[17px]">
        {product.shortDescription}
      </p>

      {/* Technical Specifications / Application Details */}
      <ProductSpecifications
        specifications={product.specifications}
        heading={specsHeading}
      />

      {/* Primary Enquiry CTA */}
      <div className="mt-8">
        <button
          type="button"
          onClick={handleEnquire}
          className="group inline-flex h-[56px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[6px] bg-[#980E16] px-8 text-base font-semibold text-white transition-colors duration-250 hover:bg-[#780B12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] sm:w-auto"
        >
          <span>{product.enquiryButtonText}</span>
          <ArrowUpRight
            className="h-5 w-5 transition-transform duration-250 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}

export default ProductInformation;
