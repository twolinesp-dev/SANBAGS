import { MapPin, Phone, Mail } from "lucide-react";
import Link from "next/link";

const Instagram = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);
const Facebook = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
);
const Twitter = ({ size }: { size: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
);

export default function Footer() {
  return (
    <footer className="bg-muted-brown pt-16 pb-8 relative z-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="col-span-1 md:col-span-1">
          <div className="mb-6">
            <img src="/logo.png" alt="SANBAGS" className="h-48 w-auto object-contain brightness-[2] invert" />
          </div>
          <p className="text-white/70 text-sm leading-relaxed mb-6">
            Sanbags - Built to Last. Since 1996, we have been crafting premium quality bags for everyday life, travel, and business.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-brand-gold hover:text-muted-brown transition-all">
              <Instagram size={18} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-brand-gold hover:text-muted-brown transition-all">
              <Facebook size={18} />
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-brand-gold hover:text-muted-brown transition-all">
              <Twitter size={18} />
            </a>
          </div>
        </div>

        <div>
          <h3 className="font-outfit font-semibold text-lg mb-4 text-white">Quick Links</h3>
          <ul className="space-y-3">
            <li><Link href="#" className="text-white/60 hover:text-brand-gold transition-colors block">Home</Link></li>
            <li><Link href="#legacy" className="text-white/60 hover:text-brand-gold transition-colors block">Our Legacy</Link></li>
            <li><Link href="#products" className="text-white/60 hover:text-brand-gold transition-colors block">Products</Link></li>
            <li><Link href="#manufacturing" className="text-white/60 hover:text-brand-gold transition-colors block">Manufacturing</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-outfit font-semibold text-lg mb-4 text-white">Products</h3>
          <ul className="space-y-3">
            <li><Link href="#" className="text-white/60 hover:text-brand-gold transition-colors block">School Bags</Link></li>
            <li><Link href="#" className="text-white/60 hover:text-brand-gold transition-colors block">Travel Bags</Link></li>
            <li><Link href="#" className="text-white/60 hover:text-brand-gold transition-colors block">Office Bags</Link></li>
            <li><Link href="#" className="text-white/60 hover:text-brand-gold transition-colors block">Custom Orders</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-outfit font-semibold text-lg mb-4 text-white">Contact Info</h3>
          <ul className="space-y-4">
            <li className="flex items-start gap-3 text-white/70">
              <MapPin size={20} className="text-brand-gold shrink-0 mt-1" />
              <span>Masthan Palli Complex, kallupalam, Alappuzha, Kerala, India 688011</span>
            </li>
            <li className="flex items-center gap-3 text-white/70">
              <Phone size={20} className="text-brand-gold shrink-0" />
              <span>+91 98467 77622</span>
            </li>
            <li className="flex items-center gap-3 text-white/70">
              <Mail size={20} className="text-brand-gold shrink-0" />
              <span>info@sanbags.in</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-white/15 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-white/50 text-sm">
          © {new Date().getFullYear()} SANBAGS. All rights reserved.
        </p>
        <div className="flex gap-4 text-sm text-white/50">
          <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  );
}
