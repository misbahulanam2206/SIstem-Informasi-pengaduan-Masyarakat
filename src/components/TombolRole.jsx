import React from 'react';
import { Layout, KeyRound, User, PlusCircle, FileText, Shield, HardHat, Wrench } from 'lucide-react';

export default function TombolRole({ activeView, onViewChange }) {
  const views = [
    { id: 'public-home', label: '1. Beranda Publik', icon: <Layout size={15} /> },
    { id: 'auth-login', label: '2. Login / Masuk', icon: <KeyRound size={15} /> },
    { id: 'user-dash', label: '3. Dashboard User', icon: <User size={15} /> },
    { id: 'create-wizard', label: '4. Form Wizard', icon: <PlusCircle size={15} /> },
    { id: 'user-detail', label: '5. Detail Pengaduan', icon: <FileText size={15} /> },
    { id: 'admin-dash', label: '6. Dashboard Admin Pemda', icon: <Shield size={15} /> },
    { id: 'dinas-dash', label: '7. Dashboard Dinas PUPR', icon: <HardHat size={15} /> },
    { id: 'dinas-detail', label: '8. Detail Dinas PUPR', icon: <Wrench size={15} /> },
  ];

  return (
    <div className="sticky top-0 z-[1000] bg-[#0B1E36] border-b border-white/15 px-4 py-2 text-white flex items-center justify-between gap-4 shadow-lg overflow-x-auto scrollbar-none">
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-[11px] font-extrabold bg-blue-600 px-2 py-0.5 rounded uppercase tracking-wider">
          Mockup Demo 8 Screens
        </span>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {views.map((v) => {
          const isActive = activeView === v.id;
          return (
            <button
              key={v.id}
              onClick={() => onViewChange(v.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md whitespace-nowrap transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 font-bold text-white shadow-sm'
                  : 'bg-white/10 font-medium text-slate-300 hover:bg-white/20 hover:text-white'
              }`}
            >
              {v.icon} {v.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}