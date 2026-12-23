import { useState } from "react";
import { Minus, Plus } from "lucide-react";

function ProductFAQ({ faqs }) {
  const [openId, setOpenId] = useState(faqs.items[0]?.id ?? null);

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="w-full">
      <h2 className="font-heading text-2xl font-bold text-black sm:text-3xl">
        {faqs.heading}
      </h2>

      <div className="mt-6 border-t border-[#D4D4D4]">
        {faqs.items.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="border-b border-[#D4D4D4]">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(item.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#980E16]"
              >
                <span
                  className={`font-heading text-base font-semibold transition-colors duration-200 sm:text-[18px] ${
                    isOpen ? "text-[#980E16]" : "text-black"
                  }`}
                >
                  {item.question}
                </span>
                <span className="shrink-0 text-black" aria-hidden="true">
                  {isOpen ? (
                    <Minus className="h-5 w-5 text-[#980E16]" />
                  ) : (
                    <Plus className="h-5 w-5" />
                  )}
                </span>
              </button>

              <div
                className={`grid transition-all duration-300 ease-out ${
                  isOpen ? "grid-rows-[1fr] pb-5 opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="text-[15px] leading-[1.75] text-black sm:text-[16px]">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ProductFAQ;
