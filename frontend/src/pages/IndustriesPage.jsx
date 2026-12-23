import { useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import Container from "../components/common/Container";
import IndustriesSection from "../components/industries/IndustriesSection";
import ContactCTA from "../components/home/ContactCTA";

function IndustriesPage() {
  const { onOpenEnquiry } = useOutletContext() || {};

  useEffect(() => {
    document.title =
      "Industries | HF Power Technologies – Industrial Induction Heating";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        "content",
        "Explore how HF Power Technologies serves Automobile, Forging, Machine Tool, Electrical & Electronics, Rubber & Plastic, and Metallurgical Laboratories."
      );
    }
  }, []);

  return (
    <>
      {/* Compact Hero Banner */}
      <section
        className="relative flex h-[150px] w-full items-center overflow-hidden md:h-[180px] lg:h-[200px]"
        style={{
          background:
            "radial-gradient(circle at center, #F5F6F8 0%, #E5E7EB 55%, #D1D5DB 100%)",
        }}
      >
        <Container className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto max-w-5xl text-center"
          >
            <h1
              className="font-heading font-bold leading-tight tracking-[-0.02em] text-black"
              style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
            >
              Industries
            </h1>

            <div className="mx-auto mt-2.5 h-[2px] w-10 bg-[#980E16]" />
          </motion.div>
        </Container>
      </section>

      <IndustriesSection onOpenEnquiry={onOpenEnquiry} />
      <ContactCTA onOpenEnquiry={onOpenEnquiry} />
    </>
  );
}

export default IndustriesPage;
