'use client';

import { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * AnswerCheck Signature Emblem — Sculpted Geometric Apex Tiger 'A' Monogram
 */
export function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgId = `ac-bg-${uid}`;
  const furId = `ac-fur-${uid}`;
  const lightId = `ac-fl-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="55%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <linearGradient id={furId} x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="50%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
        <linearGradient id={lightId} x1="32" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="#F59E0B"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />

      {/* Tiger Ears */}
      <polygon points="14,13 24,18 15,27" fill={`url(#${furId})`} />
      <polygon points="50,13 40,18 49,27" fill={`url(#${furId})`} />
      <polygon points="16,16.5 21.5,19.2 16.8,23.8" fill="#1E1B4B" />
      <polygon points="48,16.5 42.5,19.2 47.2,23.8" fill="#1E1B4B" />

      {/* Geometric Tiger Head & Cheek Facets */}
      <polygon points="32,12 46,19 53,33 46,45 32,54 18,45 11,33 18,19" fill={`url(#${furId})`} />
      <polygon points="11,33 18,45 24,42 17,33" fill="#FFF7ED" fillOpacity="0.9" />
      <polygon points="53,33 46,45 40,42 47,33" fill="#FFF7ED" fillOpacity="0.9" />
      <polygon points="24,42 32,38 40,42 32,53" fill="#FFFFFF" />

      {/* Razor-Sharp Tiger Stripes */}
      <polygon points="25,15 29.5,21 26.5,22 22.5,16.5" fill="#0F172A" />
      <polygon points="39,15 34.5,21 37.5,22 41.5,16.5" fill="#0F172A" />
      <polygon points="12.5,28 21,30.5 19.5,33 11.5,31" fill="#0F172A" />
      <polygon points="51.5,28 43,30.5 44.5,33 52.5,31" fill="#0F172A" />
      <polygon points="14.5,36 22,37 21,39.5 15.5,39" fill="#0F172A" />
      <polygon points="49.5,36 42,37 43,39.5 48.5,39" fill="#0F172A" />

      {/* Architectural 'A' Monogram Forged into the Tiger's Brow & Bridge */}
      <path
        d="M32 15L20 46H25.2L27.9 38.5H36.1L38.8 46H44L32 15ZM29.4 34L32 26.2L34.6 34H29.4Z"
        fill="#0F172A"
        fillOpacity="0.88"
      />
      <path
        d="M32 17.4L21.5 45H24.6L27.4 37.4H36.6L39.4 45H42.5L32 17.4ZM29.1 34.4L32 25.8L34.9 34.4H29.1Z"
        fill={`url(#${lightId})`}
      />

      {/* Piercing Predator Eyes */}
      <polygon points="20.5,27.5 27.5,30.2 23.2,31.8" fill="#FEF08A" />
      <polygon points="43.5,27.5 36.5,30.2 40.8,31.8" fill="#FEF08A" />

      {/* Geometric Tiger Nose & Muzzle */}
      <polygon points="29,39.2 35,39.2 32,43.2" fill="#0F172A" />
      <path
        d="M32 43.2V46.5M28.5 47.8L32 46.2L35.5 47.8"
        stroke="#0F172A"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
