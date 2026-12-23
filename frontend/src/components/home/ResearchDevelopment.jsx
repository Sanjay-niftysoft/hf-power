import { ArrowUpRight, Cpu, FlaskConical, Wrench } from "lucide-react";
import SectionHeading from "../common/SectionHeading";

const CAPABILITIES = [
  {
    id: "01",
    icon: FlaskConical,
    title: "Application Testing",
    description:
      "Evaluation of components and industrial heating requirements.",
  },
  {
    id: "02",
    icon: Wrench,
    title: "Product Development",
    description:
      "Development of application-specific induction heating equipment.",
  },
  {
    id: "03",
    icon: Cpu,
    title: "Power Electronics",
    description:
      "Engineering of converter configurations for different industrial heating applications.",
  },
];

function ResearchDevelopment({ onOpenEnquiry }) {
  return (
    <section id="research" className="w-full overflow-hidden bg-[#FAF9F7]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Image: 52% (6 cols) */}
        <div className="relative min-h-[280px] bg-[#17191C] lg:col-span-6 lg:min-h-[460px]">
          <img
            src="/demo/hf-power/images/industries/metallurgical-laboratories.jpg"
            alt="HF Power Technologies Research & Development Application Testing Facility"
            loading="lazy"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#17191C]/90 via-[#17191C]/20 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute bottom-6 left-6 right-6 border-l-2 border-[#FF5200] pl-4">
            <p className="font-heading text-sm font-semibold text-white">
              Research &amp; Development
            </p>
            <p className="text-xs text-white/80">
              Application Testing Facility
            </p>
          </div>
        </div>

        {/* Right Content: 48% (6 cols) */}
        <div className="flex items-center bg-[#FAF9F7] px-5 py-8 md:px-10 md:py-10 lg:col-span-6 lg:px-14 lg:py-12">
          <div className="max-w-xl">
            <SectionHeading
              label="RESEARCH & DEVELOPMENT"
              title={
                <>
                  Engineering Better
                  <br />
                  Heating Solutions<span className="text-[#FF5200]">.</span>
                </>
              }
            />

            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-[#101820] md:text-[16px]">
              <p>
                At HF Power Technologies, research and development play an
                important role in the design and improvement of our induction
                heating equipment.
              </p>
              <p>
                Our testing and product development laboratory enables our
                engineering team to evaluate heating applications, examine
                component requirements and develop suitable induction heating
                configurations.
              </p>
              <p>
                We work closely with customers to understand their industrial
                heating challenges, explore alternative approaches and develop
                equipment for specialised manufacturing requirements.
              </p>
            </div>

            <div className="mt-8 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.id} className="flex items-start gap-4 py-4">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] bg-[#FF5200]/10 text-[#FF5200]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-heading text-sm font-semibold text-[#101820] md:text-base">
                        {cap.id}. {cap.title}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#101820]">
                        {cap.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={onOpenEnquiry}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] bg-[#FF5200] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#E64600] cursor-pointer"
              >
                <span>Explore Our Capabilities</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ResearchDevelopment;
