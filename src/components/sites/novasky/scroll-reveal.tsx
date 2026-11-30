"use client";

import { useEffect } from "react";

export function ScrollReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const root = document.documentElement;
    const targets = document.querySelectorAll<HTMLElement>(".trevi-page [data-aos], .trevi-page [data-animate]");
    const reveal = (target: HTMLElement) => {
      if (target.hasAttribute("data-aos")) target.classList.add("aos-animate");
      if (target.hasAttribute("data-animate")) target.dataset.animated = "true";
    };

    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        reveal(target as HTMLElement);
        observer.unobserve(target);
      }
    });

    for (const target of targets) {
      const rect = target.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) reveal(target);
      else observer.observe(target);
    }
    root.classList.add("novasky-motion");

    return () => {
      observer.disconnect();
      root.classList.remove("novasky-motion");
    };
  }, []);

  return null;
}
