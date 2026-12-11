import * as React from "react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: number;
}

/**
 * Logo SVG kustom SaintekRepo:
 * Perpaduan buku terbuka (repositori akademik) dan orbit sains/node digital (FST).
 */
export function BrandLogo({ className, size = 36 }: BrandLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="saintek-bg"
          x1="4"
          y1="4"
          x2="44"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1e3a8a" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient
          id="saintek-accent"
          x1="12"
          y1="10"
          x2="38"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#60a5fa" />
        </linearGradient>
      </defs>

      {/* Rounded Emblem Background */}
      <rect width="48" height="48" rx="12" fill="url(#saintek-bg)" />
      <rect
        x="1"
        y="1"
        width="46"
        height="46"
        rx="11"
        stroke="white"
        strokeOpacity="0.14"
        strokeWidth="1.5"
      />

      {/* Science Orbit Arc */}
      <ellipse
        cx="24"
        cy="17"
        rx="12"
        ry="5.5"
        transform="rotate(-14 24 17)"
        stroke="url(#saintek-accent)"
        strokeWidth="1.8"
        strokeOpacity="0.9"
      />
      {/* Orbit Node */}
      <circle cx="34.5" cy="14.5" r="2.4" fill="#fbbf24" />
      <circle cx="14.2" cy="19.3" r="1.8" fill="#38bdf8" />

      {/* Open Academic Book */}
      <path
        d="M11.5 23.5C15.5 22.2 20 22.8 24 25.4C28 22.8 32.5 22.2 36.5 23.5V35.5C32.5 34.2 28 34.8 24 37.3C20 34.8 15.5 34.2 11.5 35.5V23.5Z"
        fill="white"
        fillOpacity="0.96"
      />
      <path
        d="M24 25.4V37.3"
        stroke="#1e3a8a"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Subtle Page Lines */}
      <path
        d="M15 27.5H20.5M15 31H20.5M27.5 27.5H33M27.5 31H33"
        stroke="#94a3b8"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
