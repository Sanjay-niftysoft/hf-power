import { motion, useReducedMotion } from "framer-motion";

function GlassCard({ children, className = "" }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      style={{
        background: "rgba(255, 255, 255, 0.38)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.45)",
        boxShadow: "0 18px 50px rgba(0, 0, 0, 0.12)",
      }}
      className={`min-h-[390px] w-[400px] max-w-[calc(100vw-32px)] rounded-[28px] p-6 sm:w-[380px] sm:p-8 lg:w-[400px] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export default GlassCard;
