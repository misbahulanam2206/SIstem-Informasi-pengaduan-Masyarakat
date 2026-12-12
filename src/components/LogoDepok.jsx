import React from 'react';
// Import foto logo dari folder src/assets
import logoDepokImg from '../assets/depok.png';

export default function LogoDepok({ size = 36 }) {
  return (
    <img
      src={logoDepokImg}
      alt="Logo Kota Depok"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        objectFit: 'contain',
        flexShrink: 0,
      }}
    />
  );
}