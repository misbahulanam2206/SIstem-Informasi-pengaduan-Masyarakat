import React, { useState, useEffect } from 'react';
import Logo from './Logo';
import { Menu, X, PlusCircle, Search } from 'lucide-react';

export default function Navbar({ onOpenCreate, onOpenTrack }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('beranda');

  const navItems = [
    { id: 'beranda', label: 'Beranda', href: '#beranda' },
    { id: 'layanan', label: 'Layanan', href: '#layanan' },
    { id: 'fitur', label: 'Keunggulan', href: '#fitur' },
    { id: 'alur', label: 'Alur Pengaduan', href: '#alur' },
    { id: 'pengaduan', label: 'Laporan Publik', href: '#pengaduan' },
    { id: 'faq', label: 'Panduan & FAQ', href: '#faq' },
  ];

  // Tutup menu mobile saat menekan tombol Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Smooth scroll handler dengan offset tinggi Navbar
  const handleNavClick = (e, id) => {
    e.preventDefault();
    setActiveNav(id);
    setMobileMenuOpen(false);

    const targetElement = document.getElementById(id);
    if (targetElement) {
      const navbarHeight = 80; // Sesuaikan dengan tinggi CSS navbar Anda
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const handleCreate = () => {
    onOpenCreate?.();
    setMobileMenuOpen(false);
  };

  const handleTrack = () => {
    onOpenTrack?.();
    setMobileMenuOpen(false);
  };

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        {/* =========================
            BRAND
        ========================== */}
        <a
          href="#beranda"
          className="navbar-brand"
          onClick={(e) => handleNavClick(e, 'beranda')}
        >
          <div className="logo-wrapper">
            <Logo size={44} />
          </div>

          <div className="brand-text">
            <span className="brand-title">Sistem Pengaduan Masyarakat</span>
            <span className="brand-subtitle">
              Pemerintah Daerah Kota / Kabupaten
            </span>
          </div>
        </a>

        {/* =========================
            DESKTOP NAVIGATION
        ========================== */}
        <nav className="desktop-nav" aria-label="Navigasi utama">
          <ul className="nav-menu">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={`nav-link ${
                    activeNav === item.id ? 'active' : ''
                  }`}
                  onClick={(e) => handleNavClick(e, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* =========================
            ACTION BUTTONS
        ========================== */}
        <div className="navbar-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm track-button"
            onClick={handleTrack}
          >
            <Search size={16} />
            <span>Lacak Laporan</span>
          </button>

          <button
            type="button"
            className="btn btn-primary navbar-create-btn"
            onClick={handleCreate}
          >
            <PlusCircle size={18} />
            <span>Buat Pengaduan</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={
              mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* =========================
          MOBILE MENU
      ========================== */}
      <div
        id="mobile-navigation"
        className={`mobile-menu ${mobileMenuOpen ? 'mobile-menu-open' : ''}`}
      >
        <div className="mobile-menu-inner">
          <nav aria-label="Navigasi mobile">
            <ul className="mobile-nav-list">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={`mobile-nav-link ${
                      activeNav === item.id ? 'active' : ''
                    }`}
                    onClick={(e) => handleNavClick(e, item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Mobile Actions */}
          <div className="mobile-actions">
            <button
              type="button"
              className="btn btn-secondary mobile-action-btn"
              onClick={handleTrack}
            >
              <Search size={18} />
              Lacak Laporan
            </button>

            <button
              type="button"
              className="btn btn-primary mobile-action-btn"
              onClick={handleCreate}
            >
              <PlusCircle size={18} />
              Buat Pengaduan
            </button>
          </div>
        </div>
      </div>
    </header>
  );
} 