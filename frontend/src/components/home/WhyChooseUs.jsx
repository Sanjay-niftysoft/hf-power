import {
  CircuitBoard,
  Compass,
  FlaskConical,
  Handshake,
} from "lucide-react";
import { whyChooseCards } from "../../data/whyChooseData";
import Container from "../common/Container";
import SectionHeading from "../common/SectionHeading";
import AnimatedCounter from "../common/AnimatedCounter";
import RevealAnimation from "../common/RevealAnimation";

const ICON_MAP = {
  CircuitBoard,
  FlaskConical,
  Handshake,
};

function WhyChooseUs() {
  return (
    <section className="bg-[#414854] py-8 text-white md:py-10 lg:py-14">
      <Container>
        <div className="mx-auto mb-10 max-w-5xl text-center md:mb-14">
          <SectionHeading
            label="WHY CHOOSE US"
            light
            center
            title="Why Manufacturers Choose HF Power."
          />
          <p className="mt-4 text-[15px] leading-relaxed text-white md:text-[17px]">
            Induction heating experience, power electronics expertise, and
            application-focused engineering for every manufacturing requirement.
          </p>
        </div>

        {/* Asymmetrical 12-column Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Row 1 Left: 7 columns */}
          <RevealAnimation className="group relative min-h-[340px] overflow-hidden rounded-[2px] bg-[#353B45] lg:col-span-7 lg:min-h-[400px]">
            <img
              src="/demo/hf-power/banner-image/banner2.png"
              alt="Industrial induction heating manufacturing"
              loading="lazy"
              className="h-full w-full object-cover object-right transition-transform duration-500 group-hover:scale-[1.04]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#20242A]/95 via-[#20242A]/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:p-8 lg:p-10">
              <div
                className="font-heading font-bold leading-none text-white"
                style={{ fontSize: "clamp(2.5rem, 4.5vw, 4rem)" }}
              >
                <AnimatedCounter end={25} suffix="+" duration={2} />
              </div>
              <h3 className="mt-2 font-heading text-xl font-semibold text-white md:text-2xl">
                Years of Engineering Experience
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white md:text-base">
                Since 2000, HF Power Technologies has been developing induction
                heating equipment for industrial manufacturers across a variety
                of applications.
              </p>
            </div>
          </RevealAnimation>

          {/* Row 1 Right: 5 columns */}
          <RevealAnimation
            delay={0.1}
            className="relative flex flex-col justify-between overflow-hidden rounded-[2px] bg-white p-6 text-[#20242A] md:p-8 lg:col-span-5 lg:p-10"
          >
            <div className="relative z-10">
              <div className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#E5E5E5] text-[#980E16]">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="mt-6 font-heading text-xl font-semibold text-[#20242A] md:text-2xl">
                Application-Specific Engineering
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#20242A] md:text-base">
                Every industrial heating application presents a different set of
                requirements. Our engineers consider the component material,
                dimensions, heating area and production process when developing
                suitable equipment.
              </p>
            </div>

            <div className="relative z-10 mt-8 h-[2px] w-14 bg-[#980E16]" />
          </RevealAnimation>

          {/* Row 2: Three white/light-grey cards */}
          {whyChooseCards.map((card, idx) => {
            const Icon = ICON_MAP[card.icon];
            const styles = {
              warm: "bg-white text-[#20242A]",
              maroon: "bg-[#F5F6F8] text-[#20242A]",
              grey: "bg-white text-[#20242A]",
            };

            return (
              <RevealAnimation
                key={card.id}
                delay={0.08 * (idx + 1)}
                className={`group rounded-[2px] p-6 md:p-8 lg:col-span-4 ${styles[card.variant]}`}
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-[2px] border border-[#E5E5E5] bg-white text-[#414854] transition-transform duration-300 group-hover:-translate-y-1">
                  {Icon && <Icon className="h-5 w-5" />}
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold text-[#20242A] md:text-xl">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#20242A]">
                  {card.description}
                </p>
              </RevealAnimation>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export default WhyChooseUs;
