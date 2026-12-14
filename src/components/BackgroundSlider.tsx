"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { BACKGROUND_SLIDES, BACKGROUND_SLIDE_SECONDS } from "@/lib/constants";

/**
 * Photoshoot slides behind the plum wash / glass UI.
 * Respects reduced motion: shows the first slide only.
 */
export function BackgroundSlider() {
  const reduce = useReducedMotion();
  const slides = BACKGROUND_SLIDES;
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce || slides.length < 2) return;
    const ms = BACKGROUND_SLIDE_SECONDS * 1000;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [reduce, slides.length]);

  if (slides.length === 0) return null;

  return (
    <div className="app-bg" aria-hidden="true">
      <div className="app-bg-slides">
        {slides.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`app-bg-slide${i === active ? " is-active" : ""}`}
            draggable={false}
          />
        ))}
      </div>
      <div className="app-bg-wash" />
    </div>
  );
}
