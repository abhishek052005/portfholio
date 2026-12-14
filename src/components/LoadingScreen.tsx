"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function LoadingScreen() {
  const [loading, setLoading] = useState(true);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const phaseTimer = setTimeout(() => setPhase(1), 550);
    const doneTimer = setTimeout(() => setLoading(false), 1350);
    return () => {
      clearTimeout(phaseTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          exit={{ opacity: 0, scale: 1.03, transition: { duration: 0.45, ease: "easeInOut" } }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0B0F19] text-[#F8FAFC] overflow-hidden"
        >
          {/* Ambient radial glow */}
          <div className="absolute w-96 h-96 rounded-full bg-[#22D3EE]/12 blur-[100px] animate-pulse-slow" />

          <div className="relative flex flex-col items-center">
            {/* Orbital cyber rings around monogram */}
            <div className="relative flex items-center justify-center w-32 h-32 mb-6">
              <div className="absolute inset-0 rounded-full border border-dashed border-[#22D3EE]/40 animate-[spin_8s_linear_infinite]" />
              <div className="absolute inset-2 rounded-full border border-[#38BDF8]/25 animate-[spin_5s_linear_infinite_reverse]" />

              <motion.div
                initial={{ scale: 0.75, opacity: 0 }}
                animate={{ scale: [0.75, 1.06, 1], opacity: 1 }}
                transition={{ duration: 0.75, ease: "easeOut" }}
                className="relative flex items-center justify-center w-22 h-22 rounded-2xl border border-[#22D3EE]/50 bg-[#161E2D]/95 shadow-[0_0_40px_rgba(34,211,238,0.25)] overflow-hidden"
              >
                <motion.div
                  animate={{ left: ["-120%", "220%"] }}
                  transition={{ repeat: Infinity, duration: 1.3, ease: "linear", repeatDelay: 0.35 }}
                  className="absolute top-0 bottom-0 w-10 bg-gradient-to-r from-transparent via-[#22D3EE]/30 to-transparent skew-x-12"
                />
                <span className="text-3xl font-extrabold tracking-wider bg-gradient-to-r from-[#22D3EE] via-[#F8FAFC] to-[#38BDF8] bg-clip-text text-transparent">
                  AT
                </span>
              </motion.div>
            </div>

            {/* Name */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.45 }}
              className="text-xl font-bold tracking-[0.22em] text-[#F8FAFC]"
            >
              ABHISHEK TIWARI
            </motion.h1>

            {/* Telemetry subtitle */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="mt-2 font-mono text-[11px] tracking-[0.18em] text-[#22D3EE] uppercase flex items-center gap-2"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE] animate-ping" />
              {phase === 0 ? "Initializing Neural Core..." : "Launching AI Portfolio"}
            </motion.p>

            {/* Progress bar */}
            <div className="w-52 h-1 bg-[#161E2D] rounded-full mt-5 overflow-hidden border border-[#22D3EE]/20">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.15, ease: "easeInOut" }}
                className="h-full bg-gradient-to-r from-[#22D3EE] via-[#67E8F9] to-[#38BDF8] shadow-[0_0_12px_#22D3EE]"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
