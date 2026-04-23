"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useImages } from "./ImageProvider";

const positions = [
  "absolute top-[15%] -left-16 w-36 h-48 md:w-48 md:h-64 opacity-20 rotate-[-8deg]",
  "absolute top-[35%] -right-12 w-32 h-44 md:w-44 md:h-56 opacity-15 rotate-[6deg]",
  "absolute bottom-[10%] left-[10%] w-28 h-36 md:w-40 md:h-52 opacity-15 rotate-[4deg]",
  "absolute bottom-[25%] right-[5%] w-32 h-40 md:w-44 md:h-56 opacity-10 rotate-[-5deg]",
];

export default function ParallaxBags() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const { parallax } = useImages();

  const y1 = useTransform(scrollYProgress, [0, 1], [0, -300]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -450]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y4 = useTransform(scrollYProgress, [0, 1], [0, -350]);
  const yValues = [y1, y2, y3, y4];

  if (!parallax || parallax.length === 0) return null;

  return (
    <div ref={containerRef} className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {parallax.map((img, i) => (
        <motion.div
          key={img.id}
          style={{ y: yValues[i % yValues.length] }}
          className={positions[i % positions.length]}
        >
          <img
            src={img.image}
            alt={img.alt}
            className="w-full h-full object-cover rounded-2xl"
          />
        </motion.div>
      ))}
    </div>
  );
}
