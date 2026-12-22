"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  delay?: number;
  stage?: 1 | 2 | 3 | 4 | 5;
  trigger?: boolean;
  variant?:
    | "fade-up"
    | "fade"
    | "scale-up"
    | "float"
    | "frame-reveal"
    | "bottom-up"
    | "left"
    | "right"
    | "top"
    | "bottom"
    | "center-scale";
  direction?: "bottom" | "top" | "left" | "right" | "center-scale" | "up" | "down" | "none";
  className?: string;
  as?: ElementType;
  threshold?: number;
}

const STAGE_DELAYS: Record<number, number> = {
  1: 0,
  2: 220,
  3: 440,
  4: 660,
  5: 880,
};

export function ScrollReveal({
  children,
  delay = 0,
  stage,
  trigger,
  variant = "bottom-up",
  direction,
  className = "",
  as: Component = "div",
  threshold = 0.12,
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const elementRef = useRef<HTMLElement | null>(null);
  const isIntersectingRef = useRef(false);

  const effectiveDelay = delay || (stage ? STAGE_DELAYS[stage] : 0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mediaQuery.matches) {
        setIsVisible(true);
        return;
      }
    }

    const node = elementRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersectingRef.current = entry.isIntersecting;
        if (trigger === undefined || trigger === true) {
          setIsVisible(entry.isIntersecting);
        }
      },
      {
        threshold,
        rootMargin: "-40px 0px -40px 0px",
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, trigger]);

  useEffect(() => {
    if (trigger === true && isIntersectingRef.current && !isVisible) {
      setIsVisible(true);
    }
  }, [trigger, isVisible]);

  const getVariantStyles = () => {
    const effectiveDir =
      direction ||
      (variant === "left"
        ? "left"
        : variant === "right"
        ? "right"
        : variant === "top"
        ? "top"
        : variant === "center-scale" || variant === "scale-up"
        ? "center-scale"
        : "bottom");

    if (!isVisible) {
      switch (effectiveDir) {
        case "left":
          return "opacity-0 -translate-x-[22px] scale-[0.97]";
        case "right":
          return "opacity-0 translate-x-[22px] scale-[0.97]";
        case "down":
        case "top":
          return "opacity-0 -translate-y-[22px] scale-[0.97]";
        case "none":
          return "opacity-0 translate-y-0 scale-100";
        case "center-scale":
          return "opacity-0 translate-y-0 scale-[0.90]";
        case "up":
        case "bottom":
        default:
          return "opacity-0 translate-y-[22px] scale-[0.97]";
      }
    }

    return "opacity-100 translate-x-0 translate-y-0 scale-100";
  };

  return (
    <Component
      ref={elementRef}
      className={`transition-[opacity,transform] ${getVariantStyles()} ${className}`}
      style={{
        transitionDuration: isVisible ? "900ms" : "var(--motion-duration-exit)",
        transitionTimingFunction: "var(--motion-ease-royal)",
        transitionDelay: isVisible ? `${effectiveDelay}ms` : "0ms",
        willChange: "transform, opacity",
      }}
    >
      {children}
    </Component>
  );
}

