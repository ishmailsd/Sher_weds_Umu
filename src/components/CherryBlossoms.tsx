"use client";

import type { CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { CHERRY_BLOSSOMS } from "@/lib/constants";

/**
 * Light pink cherry petals drifting down like snow.
 * Disabled when CHERRY_BLOSSOMS is false or reduced motion is on.
 */

const PETALS = [
  { left: "4%", delay: "0s", duration: "14s", size: 10, drift: "-18px", spin: "360deg" },
  { left: "12%", delay: "2.1s", duration: "16s", size: 8, drift: "22px", spin: "-400deg" },
  { left: "19%", delay: "5.4s", duration: "13s", size: 12, drift: "-10px", spin: "280deg" },
  { left: "27%", delay: "1.2s", duration: "18s", size: 9, drift: "28px", spin: "-320deg" },
  { left: "35%", delay: "7.8s", duration: "15s", size: 11, drift: "-24px", spin: "420deg" },
  { left: "42%", delay: "3.5s", duration: "17s", size: 8, drift: "14px", spin: "-260deg" },
  { left: "51%", delay: "0.8s", duration: "14s", size: 13, drift: "-30px", spin: "360deg" },
  { left: "58%", delay: "6.2s", duration: "16s", size: 9, drift: "20px", spin: "-380deg" },
  { left: "66%", delay: "4.0s", duration: "15s", size: 10, drift: "-16px", spin: "300deg" },
  { left: "73%", delay: "8.5s", duration: "18s", size: 8, drift: "26px", spin: "-340deg" },
  { left: "81%", delay: "2.8s", duration: "13s", size: 12, drift: "-12px", spin: "400deg" },
  { left: "88%", delay: "5.9s", duration: "17s", size: 9, drift: "18px", spin: "-290deg" },
  { left: "94%", delay: "1.6s", duration: "15s", size: 11, drift: "-22px", spin: "350deg" },
  { left: "8%", delay: "9.2s", duration: "19s", size: 7, drift: "12px", spin: "-310deg" },
  { left: "48%", delay: "10.5s", duration: "14s", size: 10, drift: "-20px", spin: "270deg" },
  { left: "62%", delay: "11.1s", duration: "16s", size: 8, drift: "24px", spin: "-360deg" },
  { left: "76%", delay: "3.2s", duration: "20s", size: 7, drift: "-8px", spin: "330deg" },
  { left: "31%", delay: "12s", duration: "15s", size: 11, drift: "16px", spin: "-280deg" },
] as const;

export function CherryBlossoms() {
  const reduce = useReducedMotion();
  if (!CHERRY_BLOSSOMS || reduce) return null;

  return (
    <div className="su-blossoms" aria-hidden="true">
      {PETALS.map((petal, i) => (
        <span
          key={i}
          className="su-blossom"
          style={
            {
              left: petal.left,
              animationDelay: petal.delay,
              animationDuration: petal.duration,
              width: petal.size,
              height: petal.size * 1.15,
              "--su-drift": petal.drift,
              "--su-spin": petal.spin,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
