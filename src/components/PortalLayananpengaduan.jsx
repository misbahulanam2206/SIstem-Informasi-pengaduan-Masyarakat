import React from 'react';
import { Send, Search, ShieldCheck, CheckCircle2, Lock, Sparkles } from 'lucide-react';

export default function Hero({ onOpenCreate, onOpenTrack }) {
  return (
    <section id="beranda" className="hero-section">
      <div className="container">
        <div className="hero-grid">
          {/* Left Column Text & Actions */}
          <div>
            <div className="hero-badge">
              <Sparkles size={16} /> Portal Layanan Aspirasi & Pengaduan Resmi
            </div>
            <h1 className="hero-title">
              Bersama Wujudkan <span>Pelayanan Publik</span> yang Lebih Baik
            </h1>
            <p className="hero-description">
              Sampaikan aspirasi, pengaduan jalan rusak, kebersihan lingkungan, dan kendala pelayanan publik secara resmi, cepat, transparan, serta terintegrasi langsung dengan Dinas Pemerintah Daerah.
            </p>

            <div className="hero-actions">
              <button 
                className="btn btn-primary btn-lg"
                onClick={onOpenCreate}
              >
                <Send size={20} /> Buat Pengaduan
              </button>
              <button 
                className="btn btn-secondary btn-lg"
                onClick={onOpenTrack}
              >
                <Search size={20} /> Lacak Pengaduan
              </button>
            </div>

            <div className="hero-guarantee">
              <span className="guarantee-item">
                <ShieldCheck size={16} style={{ color: '#60a5fa' }} /> 100% Identitas Dilindungi
              </span>
              <span className="guarantee-item">
                <CheckCircle2 size={16} style={{ color: '#34d399' }} /> Gratis Tanpa Biaya
              </span>
              <span className="guarantee-item">
                <Lock size={16} style={{ color: '#fbbf24' }} /> Opsi Laporan Anonim / Rahasia
              </span>
            </div>
          </div>

          {/* Right Column Interactive Widget Preview */}
          <div className="hero-card-widget">
            <div className="widget-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span className="widget-pulse"></span>
                <span className="widget-title">Status Penanganan Pengaduan</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Update Hari Ini</span>
            </div>

            <div className="widget-stats-mini">
              <div className="mini-stat">
                <div className="mini-stat-val" style={{ color: '#60a5fa' }}>4.892+</div>
                <div className="mini-stat-lbl">Laporan Masuk</div>
              </div>
              <div className="mini-stat">
                <div className="mini-stat-val" style={{ color: '#34d399' }}>96.8%</div>
                <div className="mini-stat-lbl">Selesai Ditindaklanjuti</div>
              </div>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between' }}>
                <span>Pengaduan Terakhir: #ADP-2026-8942</span>
                <span style={{ color: '#34d399', fontWeight: 'bold' }}>SELESAI</span>
              </div>
              <div style={{ fontSize: '0.9rem', color: '#ffffff', fontWeight: '600', marginBottom: '0.25rem' }}>
                Perbaikan Penerangan Jalan Umum di Jl. Pemuda
              </div>
              <div style={{ fontSize: '0.775rem', color: '#cbd5e1' }}>
                Ditangani oleh Dinas Perhubungan • 2 jam yang lalu
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
