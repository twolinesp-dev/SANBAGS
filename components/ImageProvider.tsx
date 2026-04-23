"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { ImageConfig } from "@/lib/types";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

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
    // If we're providing static initial config, we might skip live updates.
    // However, since we want real-time capability globally, we'll sub to onSnapshot!
    
    // Safety check just to prevent crashing if Firebase logic throws missing API keys
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY === "XXXX") {
      console.warn("Firebase API key missing or invalid. Check your .env.local file. Falling back to default config.");
      return;
    }

    try {
      const docRef = doc(db, "config", "main");
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          setConfig(docSnap.data() as ImageConfig);
        }
      });
      return () => unsubscribe();
    } catch (e) {
      console.error("Firebase listen failed:", e);
    }
  }, []);

  return <ImageContext.Provider value={config}>{children}</ImageContext.Provider>;
}

