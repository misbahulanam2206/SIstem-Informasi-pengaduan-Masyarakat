import React from 'react';
import { PhoneCall, Clock, ShieldCheck, Globe } from 'lucide-react';

export default function TopBar() {
  return (
    <div className="topbar">
      <div className="container topbar-content">
        <div className="topbar-left">
          <span className="topbar-item topbar-badge">
            <ShieldCheck size={14} /> Portal Resmi Pemerintah Kota 
          </span>
          <span className="topbar-item">
            <Clock size={14} /> Jam Layanan: Sen - Jum (08:00 - 16:00 WIB)
          </span>
        </div>
        <div className="topbar-right">
          <span className="topbar-item">
            <PhoneCall size={14} /> Call Center Darurat: <strong>112</strong>
          </span>
          <span className="topbar-item">
            <Globe size={14} /> Bahasa Indonesia
            <span className="topbar-item">
              <Globe size={13}/> Bahasa Inggris 
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
