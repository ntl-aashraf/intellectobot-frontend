"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

export default function PuterScriptLoader() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (isLoaded && typeof window !== "undefined" && window.puter) {
      console.log("Puter is ready!");
    }
  }, [isLoaded]);

  return (
    <Script
      src="https://js.puter.com/v2/"
      strategy="afterInteractive"
      onLoad={() => {
        console.log("Puter script loaded");
        setIsLoaded(true);
      }}
    />
  );
}
