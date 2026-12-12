import React from 'react';

export default function Logo({ size = 42 }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="depok.png"
      className="pemerintah depok"
    >
      {/* Outer Shield Border */}
      <path 
        d="M50 5 L88 20 V50 C88 72 71 88 50 95 C29 88 12 72 12 50 V20 L50 5 Z" 
        fill="#0F2C59" 
        stroke="#2563EB" 
        strokeWidth="3"
      />
      {/* Inner Shield Gold Accent */}
      <path 
        d="M50 12 L80 24 V48 C80 66 66 80 50 86 C34 80 20 66 20 48 V24 L50 12 Z" 
        fill="#1E3E62" 
        stroke="#F59E0B" 
        strokeWidth="2"
      />
      {/* Five-Pointed Star (Pancasila Symbol) */}
      <polygon 
        points="50,22 53,30 62,30 55,35 57,43 50,38 43,43 45,35 38,30 47,30" 
        fill="#F59E0B"
      />
      {/* Wreath / Padi & Kapas Emblem */}
      <path 
        d="M32 65 C38 72 62 72 68 65 M35 55 C42 62 58 62 65 55" 
        stroke="#10B981" 
        strokeWidth="3" 
        strokeLinecap="round"
      />
      {/* Center Pillar / Monumen Symbol */}
      <rect x="46" y="44" width="8" height="20" rx="1" fill="#FFFFFF" />
      <polygon points="50,38 44,44 56,44" fill="#FFFFFF" />
      <rect x="42" y="64" width="16" height="4" rx="1" fill="#2563EB" />
    </svg>
  );
}
