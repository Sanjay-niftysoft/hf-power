import { useNavigate } from "react-router-dom";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import Container from "../common/Container";

function ContactCTA() {
  const navigate = useNavigate();
  return (
    <section id="contact" className="bg-[#F5F6F8] py-8 md:py-10">
      <Container>
        <div className="rounded-[6px] bg-[#414854] p-8 text-white md:p-12 lg:p-14">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left side */}
          <div className="lg:col-span-7">
            <div className="mb-3 flex items-center gap-3">
              <span
                className="inline-block h-[2px] w-7 bg-white"
                aria-hidden="true"
              />
              <span className="text-xs font-semibold tracking-[0.14em] text-white uppercase">
                PROJECT ENQUIRIES
              </span>
            </div>

            <h2
              className="font-bold leading-[1.1] tracking-[-0.02em] text-white"
              style={{ fontSize: "clamp(1.75rem, 3.4vw, 3.25rem)" }}
            >
              Have an industrial
              <br />
              heating challenge?
            </h2>

            <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white md:text-[17px]">
              Whether you need to purchase induction heating equipment or
              require metal melting and custom component manufacturing services,
              share your material, target temperature and production
              requirements with our engineers.
            </p>
          </div>

          {/* Right side */}
          <div className="flex flex-col gap-3 lg:col-span-5 lg:border-l lg:border-white/20 lg:pl-12">
            <button
              type="button"
              onClick={() => navigate("/contact-us")}
              className="flex min-h-[48px] w-full items-center justify-between rounded-[2px] bg-[#980E16] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#780B12] cursor-pointer"
            >
              <span>Enquire About Services &amp; Equipment</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <div className="mt-3 space-y-2 text-sm text-white">
              <a
                href="tel:+918667423855"
                className="flex items-center gap-2.5 transition-colors hover:text-[#F5F6F8]"
              >
                <Phone className="h-4 w-4 text-white" />
                <span>+91 86674 23855</span>
              </a>
              <a
                href="mailto:sales@hfpowertech.com"
                className="flex items-center gap-2.5 transition-colors hover:text-[#F5F6F8]"
              >
                <Mail className="h-4 w-4 text-white" />
                <span>sales@hfpowertech.com</span>
              </a>
            </div>
          </div>
        </div>
        </div>
      </Container>
    </section>
  );
}

export default ContactCTA;
