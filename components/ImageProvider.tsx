"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { ImageConfig } from "@/lib/types";

const defaultConfig: ImageConfig = {
  hero: { mainImage: "" },
  banners: [],
  products: [],
  manufacturing: { image: "" },
  parallax: [],
  sectionOrder: [
    "banner",
    "hero",
    "about",
    "products",
    "manufacturing",
    "whyus",
    "testimonials",
    "contact",
  ],
};

const ImageContext = createContext<ImageConfig>(defaultConfig);

export function useImages() {
  return useContext(ImageContext);
}

export function ImageProvider({ children, initialConfig }: { children: ReactNode; initialConfig?: ImageConfig }) {
  const [config, setConfig] = useState<ImageConfig>(initialConfig || defaultConfig);

  useEffect(() => {
    const loadServerConfig = async () => {
      try {
        const res = await fetch("/api/config");
        if (res.ok) {
          const data = await res.json();
          setConfig(data);
        }
      } catch (e) {
        console.error("Server config load failed:", e);
      }
    };

    if (!initialConfig) {
      loadServerConfig();
    }

    const handleUpdate = () => {
      loadServerConfig();
    };

    window.addEventListener("config-updated", handleUpdate);
    return () => window.removeEventListener("config-updated", handleUpdate);
  }, [initialConfig]);

  return <ImageContext.Provider value={config}>{children}</ImageContext.Provider>;
}
