"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  BACKGROUND_MODE,
  BACKGROUND_SLIDES,
  BACKGROUND_SLIDE_SECONDS,
} from "@/lib/constants";

/**
 * Stage backdrop: optional soft photoshoot slides under a plum wash.
 * Florals live inside the glass (FloralFrame); blossoms are a separate layer.
 */
export function BackgroundSlider() {
  const reduce = useReducedMotion();
  const slides = BACKGROUND_SLIDES;
  const [active, setActive] = useState(0);
  const useSlides = BACKGROUND_MODE === "slides" && slides.length > 0;

  useEffect(() => {
    if (!useSlides || reduce || slides.length < 2) return;
    const ms = BACKGROUND_SLIDE_SECONDS * 1000;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % slides.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [useSlides, reduce, slides.length]);

  return (
    <div className={`app-bg${useSlides ? " app-bg--slides" : ""}`} aria-hidden="true">
      {useSlides ? (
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
      ) : null}
      <div className="app-bg-wash" />
    </div>
  );
}
