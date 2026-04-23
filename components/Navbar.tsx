"use client";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Legacy", href: "/#legacy" },
    { name: "Products", href: "/#products" },
    { name: "Manufacturing", href: "/#manufacturing" },
  ];

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? "bg-off-white/90 backdrop-blur-md shadow-md py-3 border-b border-dusty-taupe/30"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <Link href="#" className="flex items-center gap-2">
          <img src="/logo.png" alt="SANBAGS" className="h-48 w-auto object-contain -my-16" />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-muted-brown hover:text-brand-gold transition-colors block"
            >
              {link.name}
            </Link>
          ))}
          <a
            href="#contact"
            className="px-6 py-2.5 rounded-full bg-muted-brown text-white hover:bg-brand-gold transition-colors font-medium text-sm"
          >
            Contact
          </a>
        </div>

        {/* Mobile Nav Toggle */}
        <button
          className="md:hidden text-muted-brown"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Nav Dropdown */}
      {menuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-off-white/95 backdrop-blur-md py-6 flex flex-col items-center gap-6 shadow-xl border-b border-dusty-taupe/30">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              className="text-lg font-medium text-muted-brown hover:text-brand-gold transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          <a
            href="#contact"
            onClick={() => setMenuOpen(false)}
            className="px-8 py-3 rounded-full bg-muted-brown text-white font-semibold"
          >
            Contact
          </a>
        </div>
      )}
    </motion.nav>
  );
}
