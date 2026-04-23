"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useImages } from "./ImageProvider";

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? "-100%" : "100%",
    opacity: 0,
  }),
};

export default function BannerSection() {
  const { banners } = useImages();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const directionRef = useRef(1);

  const slides = banners ?? [];

  const next = useCallback(() => {
    if (slides.length <= 1) return;
    directionRef.current = 1;
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prev = useCallback(() => {
    if (slides.length <= 1) return;
    directionRef.current = -1;
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goTo = useCallback(
    (index: number) => {
      directionRef.current = index > current ? 1 : -1;
      setCurrent(index);
    },
    [current]
  );

  // Auto-play every 5 seconds
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(next, 2000);
    return () => clearInterval(timer);
  }, [paused, next, slides.length]);

  // Reset index if slides shrink
  useEffect(() => {
    if (current >= slides.length) setCurrent(0);
  }, [slides.length, current]);

  if (slides.length === 0) return null;

  return (
    <section
      className="relative w-full pt-[97px] bg-off-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative w-full overflow-hidden" style={{ aspectRatio: "16 / 5" }}>
        <AnimatePresence initial={false} custom={directionRef.current} mode="popLayout">
          <motion.img
            key={slides[current]?.id ?? current}
            src={slides[current]?.image}
            alt={`Banner ${current + 1}`}
            custom={directionRef.current}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.5, ease: [0.42, 0, 0.2, 1] }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>

        {/* Gradient overlays for depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/10 via-transparent to-black/10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />

        {/* Navigation arrows – only show when there are multiple banners */}
        {slides.length > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Previous banner"
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/70 backdrop-blur-sm flex items-center justify-center text-muted-brown hover:bg-white transition-colors shadow-lg"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              onClick={next}
              aria-label="Next banner"
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/70 backdrop-blur-sm flex items-center justify-center text-muted-brown hover:bg-white transition-colors shadow-lg"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        {/* Dots */}
        {slides.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to banner ${i + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                  i === current
                    ? "bg-brand-gold w-7"
                    : "bg-white/60 hover:bg-white/90"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

