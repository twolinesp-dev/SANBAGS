import React from "react";
import { Star } from "lucide-react";

const testimonials = [
  { name: "Rajesh Kumar", role: "Retail Partner", text: "SANBAGS has been our most reliable supplier for the last 10 years. Their quality is unmatched." },
  { name: "Priya Sharma", role: "Corporate Client", text: "We ordered 500 custom laptop bags for our employees. The finishing and durability exceeded our expectations." },
  { name: "Amit Patel", role: "Distributor", text: "Fast delivery and exceptional customer support. The bags practically sell themselves!" },
  { name: "Sneha Reddy", role: "School Principal", text: "The ergonomic school bags have been a hit with both students and parents. Highly recommended." },
  { name: "Vikram Singh", role: "Wholesaler", text: "Consistent quality across bulk orders is rare, but SANBAGS delivers it every single time." },
  { name: "Neha Gupta", role: "Boutique Owner", text: "The premium feel of their travel duffles matches luxury brands at a fraction of the cost." },
];

export default function TestimonialsSection() {
  return (
    <section className="py-24 relative z-10 bg-off-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-16 text-center">
        <h2 className="font-outfit font-bold text-4xl md:text-5xl mb-4 text-dark-text">Client Testimonials</h2>
        <div className="w-24 h-1 bg-brand-gold mx-auto rounded-full" />
      </div>

      <div className="relative flex overflow-x-hidden">
        {/* Left/Right Gradients */}
        <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-off-white to-transparent z-10" />
        <div className="absolute top-0 right-0 w-32 h-full bg-gradient-to-l from-off-white to-transparent z-10" />

        {/* Marquee Wrapper */}
        <div className="animate-marquee hover:[animation-play-state:paused] py-4">
          {[...testimonials, ...testimonials].map((t, i) => (
            <div 
              key={i} 
              className="w-80 md:w-96 mx-4 p-8 rounded-3xl bg-white border border-dusty-taupe/20 shrink-0 flex flex-col justify-between h-full shadow-sm hover:shadow-lg hover:shadow-dusty-taupe/15 transition-shadow"
            >
              <div>
                <div className="flex gap-1 mb-4">
                  {[1,2,3,4,5].map(star => <Star key={star} size={16} fill="#C9A84C" className="text-brand-gold" />)}
                </div>
                <p className="text-mid-text italic mb-6 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
              </div>
              <div className="flex items-center gap-4 border-t border-dusty-taupe/15 pt-4">
                <div className="w-10 h-10 rounded-full bg-dusty-taupe/20 flex items-center justify-center text-muted-brown font-bold">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-dark-text text-sm">{t.name}</h4>
                  <p className="text-brand-gold text-xs">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
