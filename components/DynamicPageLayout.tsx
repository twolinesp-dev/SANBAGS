"use client";
import React from "react";
import { useImages } from "@/components/ImageProvider";
import BannerSection from "@/components/BannerSection";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import ProductsSection from "@/components/ProductsSection";
import ManufacturingSection from "@/components/ManufacturingSection";
import WhyUsSection from "@/components/WhyUsSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import ContactSection from "@/components/ContactSection";

export const sectionComponents: Record<string, React.FC> = {
  banner: BannerSection,
  hero: HeroSection,
  about: AboutSection,
  products: ProductsSection,
  manufacturing: ManufacturingSection,
  whyus: WhyUsSection,
  testimonials: TestimonialsSection,
  contact: ContactSection,
};

const defaultOrder = [
  "banner",
  "hero",
  "about",
  "products",
  "manufacturing",
  "whyus",
  "testimonials",
  "contact",
];

export default function DynamicPageLayout() {
  const { sectionOrder } = useImages();
  
  const orderToRender = sectionOrder && sectionOrder.length > 0 ? sectionOrder : defaultOrder;

  return (
    <>
      {orderToRender.map((sectionKey) => {
        const Component = sectionComponents[sectionKey];
        if (!Component) return null;
        return <Component key={sectionKey} />;
      })}
    </>
  );
}
