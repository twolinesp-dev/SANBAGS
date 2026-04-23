"use client";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function AnimatedBackground() {
  const [vantaEffect, setVantaEffect] = useState<any>(null);
  const myRef = useRef(null);

  useEffect(() => {
    let WAVES: any;

    const initVanta = async () => {
      if (!vantaEffect && myRef.current) {
        try {
          // Expose THREE to window for Vanta to work properly
          (window as any).THREE = THREE;
          
          // Disable vanta on small mobile devices to save performance if desired, 
          // but we keep it for full visual effect
          // @ts-ignore
          WAVES = (await import("vanta/dist/vanta.waves.min")).default;
          
          const effect = WAVES({
            el: myRef.current,
            THREE: THREE,
            mouseControls: true,
            touchControls: true,
            gyroControls: false,
            minHeight: 200.0,
            minWidth: 200.0,
            scale: 1.0,
            scaleMobile: 1.0,
            color: 0x0D1B3E, // navy blue base
            shininess: 30,
            waveHeight: 15,
            waveSpeed: 0.5,
            zoom: 0.8
          });
          setVantaEffect(effect);
        } catch (e) {
          console.error("Vanta initialization failed:", e);
        }
      }
    };

    initVanta();

    return () => {
      if (vantaEffect) vantaEffect.destroy();
    };
  }, [vantaEffect]);

  return (
    <div 
      ref={myRef} 
      className="fixed inset-0 z-[-1] w-full h-full bg-brand-black" 
    />
  );
}
