"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#22D3EE] via-[#67E8F9] to-[#38BDF8] shadow-[0_0_12px_rgba(34,211,238,0.85)] z-[9999] origin-left"
      style={{ scaleX }}
    />
  );
}
