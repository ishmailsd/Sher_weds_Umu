"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

/**
 * Solid sheet portaled to document.body.
 * Glass is reserved for the dock and the invitation card, which sit on the
 * gradient. Stacking blur over blur makes the ticket and the map hard to read.
 */

type OverlayProps = {
  open: boolean;
  title: string;
  drama?: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

export function Overlay({ open, title, drama = false, onClose, children }: OverlayProps) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div key="sheet" className="su-layer">
          <motion.button
            type="button"
            className="su-backdrop"
            aria-label="Close"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <div className="su-frame">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              className={drama ? "su-modal su-modal-ticket" : "su-modal"}
              initial={
                drama
                  ? { opacity: 0, y: 80, scale: 0.86, rotateX: 16 }
                  : { opacity: 0, y: 28, scale: 0.98 }
              }
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={
                drama
                  ? { opacity: 0, y: 40, scale: 0.94, rotateX: 8 }
                  : { opacity: 0, y: 16 }
              }
              transition={
                drama
                  ? { type: "spring", stiffness: 280, damping: 28 }
                  : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
              }
              style={{ transformPerspective: 1100 }}
            >
              <div className="su-modal-head">
                <button
                  ref={closeRef}
                  type="button"
                  className="su-close"
                  onClick={onClose}
                  aria-label={`Close ${title}`}
                >
                  <X size={18} />
                </button>
              </div>
              <h2 id={titleId} className="sr-only">
                {title}
              </h2>
              {children}
            </motion.div>
          </div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body
  );
}
