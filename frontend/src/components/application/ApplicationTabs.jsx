import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Minus, Plus } from "lucide-react";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "applications", label: "Applications" },
  { id: "faqs", label: "FAQs" },
];

function ApplicationTabs({ data }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [openFaqId, setOpenFaqId] = useState(data.faqs?.[0]?.id ?? null);

  return (
    <div className="mt-14 bg-white md:mt-16">
      {/* Tab Bar */}
      <div
        role="tablist"
        aria-label="Application details tabs"
        className="flex items-center gap-8 border-b border-[#E5E5E5] sm:gap-12 md:gap-16"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`relative cursor-pointer pb-3.5 font-heading text-base font-semibold transition-colors duration-200 sm:text-[18px] ${
                isActive
                  ? "text-[#980E16]"
                  : "text-[#333333] hover:text-[#101010]"
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.span
                  layoutId="application-tab-underline"
                  className="absolute inset-x-0 -bottom-[1px] h-[3px] bg-[#980E16]"
                  transition={{ duration: 0.25, ease: "easeOut" }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="pt-8 md:pt-10">
        {activeTab === "overview" && data.overview && (
          <div className="space-y-8">
            <h2 className="font-heading text-2xl font-bold text-[#101010] sm:text-3xl">
              {data.overview.heading}
            </h2>
            <div className="space-y-4 text-[15px] leading-[1.75] text-[#333333] sm:text-[17px]">
              {data.overview.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            {data.overview.highlights && (
              <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {data.overview.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-[15px] text-[#333333] sm:text-base"
                  >
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[#980E16]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === "applications" && data.applications && (
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#101010] sm:text-3xl">
              Supported Heat Treatment Processes
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.applications.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[16px] border border-[#E5E5E5] bg-white p-6"
                >
                  <h3 className="font-heading text-lg font-bold text-[#101010]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#333333]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "faqs" && data.faqs && (
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#101010] sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 border-t border-[#E5E5E5]">
              {data.faqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id} className="border-b border-[#E5E5E5]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenFaqId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                    >
                      <span
                        className={`font-heading text-base font-semibold sm:text-[18px] ${
                          isOpen ? "text-[#980E16]" : "text-[#101010]"
                        }`}
                      >
                        {item.question}
                      </span>
                      <span className="shrink-0 text-[#333333]">
                        {isOpen ? (
                          <Minus className="h-5 w-5 text-[#980E16]" />
                        ) : (
                          <Plus className="h-5 w-5" />
                        )}
                      </span>
                    </button>
                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        isOpen
                          ? "grid-rows-[1fr] pb-5 opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="text-[15px] leading-[1.75] text-[#333333] sm:text-[16px]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ApplicationTabs;
