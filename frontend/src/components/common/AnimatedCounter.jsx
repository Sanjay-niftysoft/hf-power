import { useEffect, useRef, useState } from "react";
import { useInView, animate } from "framer-motion";

function AnimatedCounter({ end, suffix = "", duration = 2, delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const [displayValue, setDisplayValue] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setDisplayValue(end);
      return;
    }

    const controls = animate(0, end, {
      duration,
      delay,
      ease: "easeOut",
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        setDisplayValue(end);
      },
    });

    return () => controls.stop();
  }, [isInView, end, duration, delay]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue}
      {suffix}
    </span>
  );
}

export default AnimatedCounter;
