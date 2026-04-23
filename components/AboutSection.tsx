"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Briefcase, Award, Users, Globe } from "lucide-react";
import { useImages } from "./ImageProvider";

export default function AboutSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const { content } = useImages();

  const stats = [
    { value: "25+", label: "Years Experience", icon: <Award size={24} className="text-brand-gold" /> },
    { value: "10k+", label: "Products Delivered", icon: <Briefcase size={24} className="text-brand-gold" /> },
    { value: "500+", label: "B2B Clients", icon: <Users size={24} className="text-brand-gold" /> },
    { value: "Pan India", label: "Delivery Network", icon: <Globe size={24} className="text-brand-gold" /> },
  ];

  return (
    <section id="legacy" className="py-24 relative z-10 bg-light-gray">
      <div className="max-w-7xl mx-auto px-6" ref={ref}>
        <div className="grid grid-cols-1 justify-center gap-16">
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="font-outfit font-bold text-4xl md:text-5xl mb-6 text-dark-text">{content?.aboutTitle || "Our Legacy"}</h2>
            <div className="w-24 h-1 bg-brand-gold mx-auto mb-8 rounded-full" />
            <p className="text-lg text-mid-text leading-relaxed font-light whitespace-pre-line">
              {content?.aboutDesc || "Since 1996, SANBAGS has been a synonym for durability, innovation, and style. Starting from a small workshop, we have grown into one of the most trusted bag manufacturing companies, dedicating ourselves to providing premium carriers for students, professionals, and travelers."}
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                transition={{ duration: 0.5, delay: i * 0.1 + 0.3 }}
                className="bg-white rounded-2xl p-6 text-center hover:shadow-lg hover:shadow-dusty-taupe/20 transition-all group border border-dusty-taupe/20"
              >
                <div className="w-12 h-12 rounded-full bg-dusty-taupe/15 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  {stat.icon}
                </div>
                <h3 className="font-outfit text-3xl font-bold text-dark-text mb-2">{stat.value}</h3>
                <p className="text-mid-text text-sm font-medium uppercase tracking-wider">{stat.label}</p>
              </motion.div>
            ))}
          </div>
          
        </div>
      </div>
    </section>
  );
}
