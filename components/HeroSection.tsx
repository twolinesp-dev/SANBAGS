"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { useImages } from "./ImageProvider";

export default function HeroSection() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const bagY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const bagScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);
  const { hero, content } = useImages();

  return (
    <section ref={sectionRef} className="relative lg:min-h-[85vh] flex items-center justify-center pt-3 pb-16 lg:pb-0 overflow-hidden bg-off-white">
      <div className="absolute inset-0 bg-gradient-to-b from-off-white via-off-white to-light-gray z-0" />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center relative z-10 w-full">
        <motion.div
          style={{ y: textY }}
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="inline-block px-6 py-2.5 rounded-full border border-dusty-taupe/50 bg-dusty-taupe/10 mb-6">
            <span className="font-outfit text-muted-brown font-bold text-base tracking-widest uppercase">SINCE 1996</span>
          </div>
          <h1 className="font-outfit font-bold text-5xl md:text-7xl lg:text-8xl leading-tight mb-6 text-dark-text">
            {content?.heroTitle1 || "Crafting"} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-muted-brown to-brand-gold">
              {content?.heroTitle2 || "Legacy"}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-mid-text mb-8 max-w-lg leading-relaxed font-light whitespace-pre-line">
            {content?.heroDesc || "Premium bags designed for durability and style. Elevating your everyday journey with unmatched craftsmanship."}
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#products" className="px-8 py-4 rounded-full bg-muted-brown text-white font-semibold hover:bg-brand-gold transition-all flex items-center gap-2 group shadow-lg shadow-muted-brown/20">
              Explore Collection
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a href="#contact" className="px-8 py-4 rounded-full border-2 border-muted-brown/30 text-muted-brown font-semibold hover:bg-dusty-taupe/20 transition-all">
              Contact Us
            </a>
          </div>
        </motion.div>

        <motion.div
          style={{ y: bagY, scale: bagScale }}
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="hidden md:flex justify-end relative"
        >
          <div className="w-full max-w-[614px] relative">
            {hero?.mainImage && (
              <img
                src={hero.mainImage}
                alt="Premium Bag"
                className="relative w-full aspect-square object-contain drop-shadow-2xl"
              />
            )}
            <div className="absolute bottom-6 left-6 right-6 bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-dusty-taupe/20 shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-muted-brown/10 flex items-center justify-center border border-muted-brown/20">
                  <span className="text-muted-brown font-bold text-lg">25+</span>
                </div>
                <div>
                  <h3 className="font-outfit text-lg font-bold text-dark-text">Years of Excellence</h3>
                  <p className="text-mid-text text-sm">Trusted by thousands globally</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
