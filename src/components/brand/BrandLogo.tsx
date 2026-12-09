'use client';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/**
 * Official AnswerCheck Logo — Speech-Bubble Open Book with Amber Bookmark & Emerald Checkmark
 */
export function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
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
      <rect x="2" y="2" width="60" height="60" rx="16" fill="#FFFFFF" />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="#E2E8F0"
        strokeWidth="1.5"
      />

      {/* Royal Blue Speech-Bubble Ring */}
      <path
        d="M46.5 16.5C42.6 12.6 37.3 10.4 31.5 10.4C19.6 10.4 10.2 19.6 10.2 31C10.2 36.8 12.7 42.1 16.8 45.8L14.5 53.2L22.8 49.8C25.5 50.9 28.4 51.5 31.5 51.5C43.4 51.5 52.8 42.3 52.8 31C52.8 28.4 52.3 25.9 51.4 23.6"
        stroke="#2563EB"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Amber-Gold Left Page Edge & Bookmark Ribbon */}
      <path
        d="M18.8 21.5V38.5C22.4 38.5 26.2 39.2 29.2 40.8"
        stroke="#F59E0B"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M22 38.8V45.5L24.5 43.7L27 45.5V39.3" fill="#F59E0B" />

      {/* Open Book Outer Cover */}
      <path
        d="M17.2 23.2V40.6C17.2 41.3 17.8 41.8 18.5 41.8H28.8C29.8 42.6 30.8 43 32 43C33.2 43 34.2 42.6 35.2 41.8H45.5C46.2 41.8 46.8 41.3 46.8 40.6V23.2"
        stroke="#2563EB"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left & Right Book Pages */}
      <path
        d="M32 41.5V23.6C29.3 21.4 25.2 20.5 20.6 20.8V37.6C25.2 37.3 29.3 38.5 32 41.5Z"
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M32 41.5V23.6C34.7 21.4 38.8 20.5 43.4 20.8V37.6C38.8 37.3 34.7 38.5 32 41.5Z"
        fill="#FFFFFF"
        stroke="#2563EB"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Emerald Green Checkmark Breaking Out Top-Right */}
      <path
        d="M35.5 28.8L40.6 34.2L54.2 16.2"
        stroke="#FFFFFF"
        strokeWidth="6.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35.5 28.8L40.6 34.2L54.2 16.2"
        stroke="#10B981"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
