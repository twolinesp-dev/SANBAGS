"use client";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useImages } from "./ImageProvider";

function ProductCard({ prod, index }: { prod: { id: number; category: string; title: string; desc: string; image: string }; index: number }) {
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      className="group relative cursor-pointer"
    >
      <div className="relative h-[480px] rounded-3xl overflow-hidden bg-white border border-dusty-taupe/20 hover:shadow-2xl hover:shadow-muted-brown/15 transition-all duration-500">
        <motion.div
          style={{ y: imgY }}
          className="absolute inset-[-30px] bg-cover bg-center"
          transition={{ type: "tween" }}
        >
          {prod.image && (
            <img
              src={prod.image}
              alt={prod.title}
              className="w-full h-[calc(100%+60px)] object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
            />
          )}
        </motion.div>

        <div className="absolute inset-0 bg-gradient-to-t from-white/35 via-white/0 to-transparent z-10" />
        
        <div className="absolute bottom-0 left-0 w-full p-8 z-20">
          <span className="text-brand-gold font-semibold text-sm uppercase tracking-wider mb-2 block">{prod.category}</span>
          <h3 className="font-outfit text-2xl font-bold text-dark-text mb-3">{prod.title}</h3>
          <p className="text-mid-text text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 leading-relaxed">
            {prod.desc}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function ProductsSection() {
  const { products } = useImages();

  const uniqueCategoryProducts = products ? products.filter(
    (prod, index, self) => index === self.findIndex((p) => p.category === prod.category)
  ) : [];

  return (
    <section id="products" className="py-24 relative z-10 bg-off-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-outfit font-bold text-4xl md:text-5xl mb-4 text-dark-text">Our Collections</h2>
            <div className="w-24 h-1 bg-brand-gold rounded-full" />
          </motion.div>
          <Link href="/catalog">
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-2 text-muted-brown hover:text-brand-gold transition-colors font-medium"
            >
              View Full Catalog <ArrowRight size={20} />
            </motion.div>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {uniqueCategoryProducts.map((prod, index) => (
            <ProductCard key={prod.id} prod={prod} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
