import React from "react";

interface GigTaxLogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export function GigTaxLogo({ className = "", size = 32, animated = true }: GigTaxLogoProps) {
  return (
    <div 
      className={`relative inline-flex items-center justify-center ${className}`} 
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full text-emerald select-none overflow-visible ${animated ? "hover:scale-105 transition-transform duration-300" : ""}`}
      >
        {/* Subtle radial ambient glow inside the logo for a premium feel */}
        <defs>
          <radialGradient id="logo-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient background glow circle */}
        <circle cx="50" cy="50" r="48" fill="url(#logo-glow)" />

        {/* Outer Perfect Ring */}
        <circle
          cx="50"
          cy="50"
          r="45"
          stroke="currentColor"
          strokeWidth="3.6"
          strokeLinecap="round"
          className={animated ? "animate-[spin_120s_linear_infinite]" : ""}
          style={{ transformOrigin: "center" }}
        />

        {/* Steering Wheel - Upper Crescent Rim Grip */}
        <path
          d="M 28,45 A 22.5,22.5 0 0,1 72,45 C 70,44 68.5,43 64.5,38 C 61,33.5 56,31.5 50,31.5 C 44,31.5 39,33.5 35.5,38 C 31.5,43 30,44 28,45 Z"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Steering Wheel - Left Lower Oblique Diagonal Grip Loop */}
        <path
          d="M 28.5,54.5 C 26.5,51.5 28.5,53 36,61.5 C 43.5,70 45,71.5 44,72.5 C 43,73.5 41.5,72 36.5,68.5 C 31.5,65 27.5,58.5 28.5,54.5 Z"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Steering Wheel - Right Lower Oblique Diagonal Grip Loop */}
        <path
          d="M 71.5,54.5 C 73.5,51.5 71.5,53 64,61.5 C 56.5,70 55,71.5 56,72.5 C 57,73.5 58.5,72 63.5,68.5 C 68.5,65 72.5,58.5 71.5,54.5 Z"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Shield in Center */}
        <path
          d="M 50,32 C 55,35 63.5,36.5 63.5,38.5 C 63.5,45.5 63.5,51.5 63.5,53.5 C 63.5,61.5 53.5,67 50,68 C 46.5,67 36.5,61.5 36.5,53.5 C 36.5,51.5 36.5,45.5 36.5,38.5 C 36.5,36.5 45,35 50,32 Z"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />

        {/* Shield's Vertical Splitting Axis Line */}
        <path
          d="M 50,32 L 50,68"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Elegant Centered Dollar Sign S Shape sitting inside the Shield */}
        <path
          d="M 55.5,42.5 C 55.5,40.5 53,39.5 50,39.5 C 45,39.5 43.5,41.5 43.5,44 C 43.5,48 56.5,47.5 56.5,52 C 56.5,55.5 53.5,57.5 50,57.5 C 45,57.5 44,55.5 44,53.5"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
