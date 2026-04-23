"use client";
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ShieldCheck, Factory, Zap, Settings } from "lucide-react";
import { useImages } from "./ImageProvider";

export default function ManufacturingSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const { manufacturing, content } = useImages();

  const imgRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: imgRef, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [40, -40]);

  const points = [
    { title: "In-House Unit", desc: "10,000 sq.ft state-of-the-art facility", icon: <Factory size={28} className="text-brand-gold" /> },
    { title: "Modern Machinery", desc: "Automated cutting and stitching tech", icon: <Settings size={28} className="text-brand-gold" /> },
    { title: "Quality Check", desc: "6-stage rigorous quality control", icon: <ShieldCheck size={28} className="text-brand-gold" /> },
    { title: "High Capacity", desc: "Producing 5,000+ units daily", icon: <Zap size={28} className="text-brand-gold" /> },
  ];

  return (
    <section id="manufacturing" className="py-24 relative z-10 bg-dusty-taupe/20">
      <div className="max-w-7xl mx-auto px-6" ref={ref}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -30 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-outfit font-bold text-4xl md:text-5xl mb-6 text-dark-text">{content?.manufacturingTitle || "Manufacturing Might"}</h2>
            <div className="w-24 h-1 bg-brand-gold mb-8 rounded-full" />
            <p className="text-mid-text text-lg mb-8 leading-relaxed font-light whitespace-pre-line">
              {content?.manufacturingDesc || "Owning our production unit allows us to maintain strict quality standards while ensuring cost-effectiveness. Our skilled craftsmen work alongside modern machinery to deliver products that stand the test of time."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {points.map((pt, i) => (
                <div key={i} className="flex gap-4 items-start group">
                  <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center shrink-0 border border-dusty-taupe/30 shadow-sm group-hover:shadow-md transition-shadow">
                    {pt.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-dark-text mb-1">{pt.title}</h4>
                    <p className="text-sm text-mid-text">{pt.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            ref={imgRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.8 }}
            className="relative h-[600px] w-full rounded-3xl overflow-hidden shadow-2xl shadow-muted-brown/20"
          >
            {manufacturing?.image && (
              <motion.img
                style={{ y: imgY }}
                src={manufacturing.image}
                alt="Manufacturing Unit" 
                className="absolute inset-[-40px] w-[calc(100%+80px)] h-[calc(100%+80px)] object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-white/35 to-transparent" />
            
            <div className="absolute bottom-8 left-8 right-8">
              <div className="px-6 py-4 bg-white/90 backdrop-blur-md rounded-2xl border border-dusty-taupe/20 shadow-lg">
                <p className="text-dark-text font-medium italic">&ldquo;Quality is never an accident; it is always the result of high intention and sincere effort.&rdquo;</p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
