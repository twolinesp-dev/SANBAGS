"use client";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Diamond, PencilRuler, Clock, HeadphonesIcon } from "lucide-react";

export default function WhyUsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const reasons = [
    { title: "Premium Materials", desc: "Top-tier fabrics and hardware sourced from trusted global suppliers for maximum durability.", icon: <Diamond size={32} className="text-brand-gold" /> },
    { title: "Custom Designs", desc: "In-house design team ready to bring your unique brand vision and requirements to life.", icon: <PencilRuler size={32} className="text-brand-gold" /> },
    { title: "On-Time Delivery", desc: "Streamlined logistics and supply chain ensuring your orders always arrive exactly on schedule.", icon: <Clock size={32} className="text-brand-gold" /> },
    { title: "Dedicated Support", desc: "Responsive customer service team available around the clock to address any queries.", icon: <HeadphonesIcon size={32} className="text-brand-gold" /> },
  ];

  return (
    <section className="py-24 relative z-10 bg-light-gray">
      <div className="max-w-7xl mx-auto px-6" ref={ref}>
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="font-outfit font-bold text-4xl md:text-5xl mb-4 text-dark-text">Why Choose SANBAGS?</h2>
          <div className="w-24 h-1 bg-brand-gold mx-auto rounded-full" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reasons.map((reason, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
              transition={{ duration: 0.5, delay: index * 0.15 }}
              className="bg-white p-8 rounded-3xl border border-dusty-taupe/20 hover:shadow-xl hover:shadow-dusty-taupe/15 transition-all group"
            >
              <div className="w-16 h-16 rounded-2xl bg-dusty-taupe/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                {reason.icon}
              </div>
              <h3 className="font-outfit text-xl font-bold text-dark-text mb-3">{reason.title}</h3>
              <p className="text-mid-text text-sm leading-relaxed">{reason.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
