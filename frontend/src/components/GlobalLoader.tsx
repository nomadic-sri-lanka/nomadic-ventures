"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import Image from "next/image";

const logoImg = "/logo.png";
const INTRO_SESSION_KEY = "nv_intro_seen";

export function GlobalLoader() {
  const [loading, setLoading] = useState(true);
  const [instantHide, setInstantHide] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(INTRO_SESSION_KEY) === "1") {
        setInstantHide(true);
        setLoading(false);
        return;
      }
      sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Ignore storage access errors in private browsing modes
    }

    // Brief 600ms brand reveal on the very first visit of a session
    const timer = setTimeout(() => {
      setLoading(false);
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  if (instantHide && !loading) return null;

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="global-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#07120E] overflow-hidden"
        >
          {/* Subtle glowing ambient background */}
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px]"
              style={{
                background: "radial-gradient(circle, rgba(244,185,66,0.08) 0%, transparent 60%)",
                filter: "blur(60px)",
              }}
            />
          </div>

          {/* Logo animation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            <Image
              src={logoImg}
              alt="Nomadic Ventures"
              width={220}
              height={100}
              className="object-contain"
              priority
            />

            {/* Loading bar underneath */}
            <div className="w-[120px] h-[1px] mt-6 bg-white/10 relative overflow-hidden rounded-full">
              <motion.div
                className="absolute inset-y-0 left-0 bg-[#F4B942]"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.55, ease: "easeInOut" }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
