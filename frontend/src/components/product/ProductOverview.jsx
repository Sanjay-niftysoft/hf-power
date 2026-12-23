import { Check } from "lucide-react";

function ProductOverview({ overview }) {
  return (
    <div className="w-full space-y-8">
      <div>
        <h2 className="font-heading text-2xl font-bold text-black sm:text-3xl">
          {overview.heading}
        </h2>
        <div className="mt-5 space-y-4 text-[15px] leading-[1.75] text-black sm:text-[17px]">
          {overview.paragraphs.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-heading text-xl font-bold text-black">
          {overview.howItWorks.heading}
        </h3>
        <p className="mt-3 text-[15px] leading-[1.75] text-black sm:text-[17px]">
          {overview.howItWorks.content}
        </p>
      </div>

      <div>
        <h3 className="font-heading text-xl font-bold text-black">
          {overview.highlightsHeading}
        </h3>
        <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
          {overview.highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-[15px] text-black sm:text-base"
            >
              <Check
                className="mt-1 h-4 w-4 shrink-0 text-[#980E16]"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ProductOverview;
