import React from 'react';
import LogoBalaikotadepok from '../assets/Balaikota-depok.png';

export default function CityHallGraphic() {
  return (
    <div className="relative w-full h-[360px] overflow-hidden rounded-r-2xl bg-blue-50">
      {/* 1. Foto Utama sebagai Element HTML */}
      <img
        src={cityHallImg}
        alt="Balai Kota Depok"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* 2. SVG Wave Overlay di atas foto */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 800 450"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="heroOverlay"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#EFF6FF" stopOpacity="1" />
            <stop offset="55%" stopColor="#DBEAFE" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#BFDBFE" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Path Wave */}
        <path
          d="
            M 0 0
            L 260 0
            C 230 120 200 180 270 300
            C 310 370 240 450 180 450
            L 0 450
            Z
          "
          fill="url(#heroOverlay)"
        />
      </svg>
    </div>
  );
}