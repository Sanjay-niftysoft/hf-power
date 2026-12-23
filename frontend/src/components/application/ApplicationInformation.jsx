import { ArrowUpRight, Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";

function ApplicationInformation({ data, onOpenEnquiry }) {
  const navigate = useNavigate();

  const handleEnquire = () => {
    const payload = {
      product: data.fullName,
      powerRange: data.powerRange,
      frequencyRange: data.frequencyRange,
    };
    if (onOpenEnquiry) {
      onOpenEnquiry(payload);
    } else {
      navigate("/contact-us", { state: payload });
    }
  };

  return (
    <div className="flex flex-col">
      {/* 1. Tag */}
      <span className="w-fit rounded-full bg-[#101010] px-5 py-2 text-[14px] font-semibold text-white">
        {data.category}
      </span>

      {/* 2. Title */}
      <h1 className="mt-5 mb-5 font-heading text-[28px] leading-[1.08] font-extrabold tracking-[-1px] text-[#101010] uppercase sm:text-[34px] lg:text-[40px] xl:text-[44px]">
        <span className="block">{data.titleLine1}</span>
        <span className="block">{data.titleLine2}</span>
      </h1>

      {/* 3. Description */}
      <div className="space-y-3.5 text-[15px] leading-[1.65] text-[#101010]">
        {data.descriptionParagraphs?.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {/* 4. Specification */}
      <div className="mt-7 mb-7 border-t border-[#E5E5E5] pt-6">
        <p className="mb-3 text-[13px] font-bold tracking-[2px] text-[#980E16] uppercase">
          Specification
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <span className="font-heading text-[32px] leading-none font-extrabold tracking-[-1px] text-[#101010] sm:text-[38px] xl:text-[42px]">
            {data.powerRange}
          </span>
          <span className="text-[18px] font-semibold text-[#980E16] sm:text-[20px]">
            {data.frequencyRange}
          </span>
        </div>
      </div>

      {/* 5. Button */}
      <div className="flex items-center gap-4 sm:gap-5">
        <button
          type="button"
          onClick={handleEnquire}
          className="group inline-flex h-[54px] flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#980E16] px-6 text-base font-semibold text-white transition-colors duration-250 hover:bg-[#750B12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16] sm:h-[60px] sm:text-[18px]"
        >
          <span>Request a Quote</span>
          <ArrowUpRight
            className="h-5 w-5 transition-transform duration-250 group-hover:translate-x-[3px] group-hover:-translate-y-[3px]"
            aria-hidden="true"
          />
        </button>

        <a
          href={data.phoneHref}
          aria-label="Call HF Power Technologies"
          className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full border-2 border-[#101010] bg-white text-[#101010] transition-colors duration-200 hover:border-[#980E16] hover:text-[#980E16] sm:h-[60px] sm:w-[60px]"
        >
          <Phone className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

export default ApplicationInformation;
