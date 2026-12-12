import React from 'react';
import Logo from './Logo';
import { Phone, Mail, MapPin, Globe, Shield, ExternalLink } from 'lucide-react';

export default function Footer({ onOpenCreate, onOpenTrack }) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand & Identity Column */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.25rem' }}>
              <Logo size={42} />
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#ffffff' }}>Sistem Pengaduan Masyarakat</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Pemerintah Daerah Kota / Kabupaten</div>
              </div>
            </div>
            <p className="footer-brand-desc">
              Portal resmi pelayanan publik untuk menerima aspirasi, keluhan, dan pengaduan masyarakat secara cepat, transparan, dan terintegrasi langsung dengan jajaran Pemda.
            </p>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button className="btn btn-sm btn-primary" onClick={onOpenCreate}>
                Buat Pengaduan
              </button>
              <button className="btn btn-sm btn-secondary" onClick={onOpenTrack}>
                Lacak Tiket
              </button>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="footer-col-title">Navigasi Utama</h4>
            <ul className="footer-links">
              <li><a href="#beranda" className="footer-link">Beranda</a></li>
              <li><a href="#fitur" className="footer-link">Keunggulan Layanan</a></li>
              <li><a href="#alur" className="footer-link">Alur Pengaduan</a></li>
              <li><a href="#pengaduan" className="footer-link">Laporan Publik Terkini</a></li>
              <li><a href="#faq" className="footer-link">Panduan & FAQ</a></li>
            </ul>
          </div>

          {/* OPD / Dinas Links */}
          <div>
            <h4 className="footer-col-title">Dinas / Instansi</h4>
            <ul className="footer-links">
              <li><a href="#opd" className="footer-link">Dinas Pekerjaan Umum (PUPR)</a></li>
              <li><a href="#opd" className="footer-link">Dinas Lingkungan Hidup (DLH)</a></li>
              <li><a href="#opd" className="footer-link">Dinas Perhubungan (Dishub)</a></li>
              <li><a href="#opd" className="footer-link">Disdukcapil</a></li>
              <li><a href="#opd" className="footer-link">Satpol PP & Damkar</a></li>
            </ul>
          </div>

          {/* Contact & Address */}
          <div>
            <h4 className="footer-col-title">Kontak Layanan Publik</h4>
            <ul className="footer-links" style={{ fontSize: '0.875rem' }}>
              <li style={{ display: 'flex', gap: '0.5rem' }}>
                <MapPin size={18} style={{ color: '#60a5fa', flexShrink: 0 }} />
                <span>Gedung Balai Kota Depok, Jalan. Margonda No.54, Depok, Kec. Pancoran Mas, Kota Depok, Jawa Barat 16431 </span>
              </li>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Phone size={16} style={{ color: '#60a5fa', flexShrink: 0 }} />
                <span>Call Center: <strong>112</strong> / (021) 555-0199</span>
              </li>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Mail size={16} style={{ color: '#60a5fa', flexShrink: 0 }} />
                <span>pengaduan@pemkotdepok.go.id</span>
              </li>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Globe size={16} style={{ color: '#60a5fa', flexShrink: 0 }} />
                <span>www.pemkotDepok.go.id</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Footer Copyright & Badges */}
        <div className="footer-bottom">
          <div>
            © 2026 DISKOMINFO Kota Depok. Hak Cipta ini Dilindungi Undang-Undang.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Shield size={14} /> Keterbukaan Informasi Publik</span>
            <span>Syarat & Ketentuan</span>
            <span>Kebijakan Privasi</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
