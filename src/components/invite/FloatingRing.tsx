"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SITE_CONFIG } from "@/lib/constants";

export function FloatingRing() {
  const reduce = useReducedMotion();
  const [canFloat, setCanFloat] = useState(false);
  const portrait = SITE_CONFIG.couple.portrait;
  const float = canFloat && reduce === false;

  useEffect(() => {
    setCanFloat(true);
  }, []);

  return (
    <div className="su-ring-slot">
      <motion.div
        className="su-ring-float"
        animate={float ? { y: [0, -12, 0] } : undefined}
        transition={float ? { duration: 7.5, repeat: Infinity, ease: "easeInOut" } : undefined}
      >
        <div className="su-ring">
          {/* Outer gold + orchid mid band + inner gold — mixed with current blush rim */}
          <div className="su-ring-rim su-ring-rim--outer" aria-hidden="true" />
          <div className="su-ring-rim su-ring-rim--mid" aria-hidden="true" />
          <div className="su-ring-rim-inner" aria-hidden="true" />
          <div className="su-ring-sparks" aria-hidden="true">
            <span className="su-spark su-spark--a" />
            <span className="su-spark su-spark--b" />
          </div>
          <div className="su-ring-face">
            {portrait ? (
              <img src={portrait} alt="Sheriff Koroma and Umu Hawa Bah" className="su-portrait" />
            ) : (
              <p className="su-monogram">
                <span>S</span>
                <span className="su-mono-amp">&amp;</span>
                <span>U</span>
              </p>
            )}
            <span className="su-sheen" aria-hidden="true" />
          </div>
        </div>
        <div className="su-reflect" aria-hidden="true" />
      </motion.div>
    </div>
  );
}
