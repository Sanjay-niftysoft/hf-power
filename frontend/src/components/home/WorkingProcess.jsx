import { motion } from "framer-motion";
import { ClipboardList, Cpu, FlaskConical, Wrench } from "lucide-react";
import { processSteps } from "../../data/processData";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";

const ICON_MAP = {
  ClipboardList,
  FlaskConical,
  Cpu,
  Wrench,
};

function WorkingProcess() {
  return (
    <section className="bg-white py-8 md:py-10 lg:py-14">
      <Container>
        <div className="mx-auto mb-12 max-w-5xl text-center md:mb-16">
          <SectionHeading
            label="OUR PROCESS"
            title="From Requirement to Implementation"
            center
          />
          <p className="mt-4 text-[15px] leading-relaxed text-[#20242A] md:text-[17px]">
            We configure every induction heating system around your component,
            material, and production requirements.
          </p>
        </div>

        {/* Desktop horizontal timeline */}
        <div className="relative hidden lg:block">
          <div className="absolute left-[12.5%] right-[12.5%] top-6 h-[2px] bg-[#E5E5E5]">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              style={{ transformOrigin: "left" }}
              className="h-full w-full bg-[#414854]"
            />
          </div>

          <div className="grid grid-cols-4 gap-8">
            {processSteps.map((step, idx) => {
              const Icon = ICON_MAP[step.icon];
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ duration: 0.45, delay: idx * 0.12 }}
                  className="relative flex flex-col items-center text-center"
                >
                  <div className="relative z-10 mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#414854] bg-white font-heading text-sm font-bold text-[#414854]">
                    {step.number}
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-2 text-[#20242A]">
                    {Icon && <Icon className="h-4 w-4 shrink-0 text-[#414854]" />}
                    <h3 className="font-heading text-[15px] font-semibold whitespace-nowrap xl:text-base">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#20242A]">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Mobile & Tablet vertical timeline */}
        <div className="relative space-y-8 pl-9 lg:hidden">
          <div
            className="absolute bottom-2 left-[15px] top-2 w-[2px] bg-[#414854]"
            aria-hidden="true"
          />
          {processSteps.map((step, idx) => {
            const Icon = ICON_MAP[step.icon];
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.35, delay: idx * 0.1 }}
                className="relative"
              >
                <div className="absolute -left-9 top-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#414854] bg-white font-heading text-xs font-bold text-[#414854]">
                  {step.number}
                </div>
                <div className="flex items-center gap-2 text-[#20242A]">
                  {Icon && <Icon className="h-4 w-4 shrink-0 text-[#414854]" />}
                  <h3 className="font-heading text-base font-semibold md:text-lg">
                    {step.title}
                  </h3>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#20242A]">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export default WorkingProcess;
