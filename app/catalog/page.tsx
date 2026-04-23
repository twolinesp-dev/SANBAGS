"use client";
import { useImages } from "@/components/ImageProvider";
import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function CatalogPage() {
  const { products } = useImages();

  return (
    <main className="relative min-h-screen bg-off-white text-dark-text pt-24">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-12">
        <Link href="/" className="inline-flex items-center gap-2 text-muted-brown hover:text-brand-gold transition-colors font-medium mb-8">
          <ArrowLeft size={20} /> Back to Home
        </Link>
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="mb-12"
        >
          <h1 className="font-outfit font-bold text-4xl md:text-5xl mb-4">Full Product Catalog</h1>
          <div className="w-24 h-1 bg-brand-gold rounded-full" />
        </motion.div>

        <div className="space-y-16">
          {products && Array.from(new Set(products.map(p => p.category))).map((cat) => (
            <div key={cat}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="mb-8"
              >
                <h2 className="font-outfit font-bold text-3xl text-dark-text border-l-4 border-brand-gold pl-4">{cat}</h2>
              </motion.div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.filter(p => p.category === cat).map((prod, index) => (
                  <motion.div
                    key={prod.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className="group rounded-[18px] overflow-hidden cursor-pointer shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 bg-white"
                  >
                    {/* Image */}
                    <div className="relative h-[300px] overflow-hidden">
                      {prod.image && (
                        <img
                          src={prod.image}
                          alt={prod.title}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        />
                      )}
                    </div>

                    {/* Text below image */}
                    <div className="px-5 py-4">
                      <span className="text-muted-brown font-semibold text-[10px] uppercase tracking-[0.2em] mb-1 block">
                        {prod.category}
                      </span>
                      <h3 className="font-outfit text-lg font-bold text-dark-text leading-tight">
                        {prod.title}
                      </h3>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </main>
  );
}
