import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  FileText,
  Clock,
  CheckCircle2,
  Users,
  MapPin,
  ClipboardList,
  LogIn,
  Sun,
  Moon,
  ShieldCheck,
  Building2,
  Sparkles,
  LayoutDashboard,
} from 'lucide-react';

import LOGO_DEPOK from '../assets/depok.png';
import BALAI_KOTA from '../assets/balaikota-depok.png';
import './PublicHomeView.css';

const SERVICES = [
  {
    icon: FileText,
    tone: 'service-red',
    number: '01',
    title: 'Pengaduan Online',
    description:
      'Sampaikan laporan dan pengaduan masyarakat secara online dengan detail lokasi dan kronologi yang terstruktur.',
  },
  {
    icon: Clock,
    tone: 'service-blue',
    number: '02',
    title: 'Pantau Proses',
    description:
      'Pantau perkembangan tindak lanjut dan status penanganan laporan secara transparan dan berkala.',
  },
  {
    icon: CheckCircle2,
    tone: 'service-green',
    number: '03',
    title: 'Penyelesaian',
    description:
      'Lihat hasil tindak lanjut dan klarifikasi resmi dari petugas Dinas terkait di Kota Depok.',
  },
];

const STEPS = [
  {
    icon: Users,
    number: '01',
    title: 'Buat Akun',
    description: 'Daftarkan dan masuk ke akun masyarakat terlebih dahulu.',
  },
  {
    icon: FileText,
    number: '02',
    title: 'Kirim Pengaduan',
    description: 'Isi judul, kategori, tanggal, lokasi, dan uraian laporan.',
  },
  {
    icon: Building2,
    number: '03',
    title: 'Proses Dinas',
    description: 'Pengaduan diteruskan kepada Dinas terkait untuk ditindaklanjuti.',
  },
  {
    icon: CheckCircle2,
    number: '04',
    title: 'Pantau Hasil',
    description: 'Lihat perkembangan status hingga laporan dinyatakan selesai.',
  },
];

const NAV_ITEMS = [
  { label: 'Beranda', id: 'beranda' },
  { label: 'Layanan', id: 'layanan' },
  { label: 'Alur Pengaduan', id: 'alur' },
  { label: 'Tentang', id: 'tentang' },
];

export default function PublicHomeView({ onViewChange }) {
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('beranda');
  const [footerVisible, setFooterVisible] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('sipengmas-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const footerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem('sipengmas-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, [darkMode]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 30);

      const offset = scrollY + 140;
      let current = 'beranda';

      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= offset) {
          current = item.id;
        }
      }

      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const target = footerRef.current;
    if (!target) return;

    if (typeof IntersectionObserver === 'undefined') {
      setFooterVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setFooterVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    setDarkMode((prev) => !prev);
  };

  const handleLogin = () => {
    setMobileMenu(false);
    if (typeof onViewChange === 'function') {
      onViewChange('auth-login');
    }
    navigate('/login');
  };

  const handleDashboardMasyarakat = ({ openForm = false } = {}) => {
    setMobileMenu(false);
    if (typeof onViewChange === 'function') {
      onViewChange(openForm ? 'buat-pengaduan' : 'user-dash');
    }
    navigate('/masyarakat/dashboard', {
      state: { openForm },
    });
  };

  const handleSection = (section) => {
    setMobileMenu(false);
    setActiveSection(section);

    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }, 300);
      return;
    }

    document.getElementById(section)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  return (
    <div className={`public-home ${darkMode ? 'theme-dark' : 'theme-light'}`}>
      {/* NAVBAR */}
      <header className={`public-navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="navbar-container">
          <button
            type="button"
            className="brand"
            onClick={() => handleSection('beranda')}
          >
            <span className="brand-logo">
              <img src={LOGO_DEPOK} alt="Logo Kota Depok" />
            </span>
            <span className="brand-text">
              <strong>SI-PENGMAS</strong>
              <span>Sistem Informasi Pengaduan Masyarakat</span>
            </span>
          </button>

          <nav className="desktop-nav" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${activeSection === item.id ? 'active' : ''}`}
                onClick={() => handleSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="navbar-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              <span>{darkMode ? 'Terang' : 'Gelap'}</span>
            </button>

            <button
              type="button"
              className="btn-login"
              onClick={() => handleDashboardMasyarakat({ openForm: false })}
            >
              <LayoutDashboard size={15} />
              <span>Dashboard</span>
            </button>

            <button
              type="button"
              className="btn-register"
              onClick={handleLogin}
            >
              <LogIn size={15} />
              <span>Masuk</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-button"
            onClick={() => setMobileMenu((prev) => !prev)}
            aria-label={mobileMenu ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileMenu}
          >
            {mobileMenu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {mobileMenu && (
          <div className="mobile-menu">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={activeSection === item.id ? 'active' : ''}
                onClick={() => handleSection(item.id)}
              >
                {item.label}
              </button>
            ))}

            <div className="mobile-menu-divider" />

            <button
              type="button"
              className="mobile-theme-toggle"
              onClick={() => {
                toggleTheme();
                setMobileMenu(false);
              }}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
              <span>{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>

            <button
              type="button"
              className="mobile-login"
              onClick={() => handleDashboardMasyarakat({ openForm: false })}
            >
              <LayoutDashboard size={16} />
              <span>Dashboard Masyarakat</span>
            </button>

            <button
              type="button"
              className="mobile-register"
              onClick={handleLogin}
            >
              <LogIn size={16} />
              <span>Masuk Akun</span>
            </button>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section id="beranda" className="hero-section">
        <div
          className="hero-background"
          style={{ backgroundImage: `url(${BALAI_KOTA})` }}
          aria-hidden="true"
        />
        <div className="hero-overlay" aria-hidden="true" />

        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              <span>PEMERINTAH KOTA DEPOK • DISKOMINFO</span>
            </div>

            <h1>
              Suara Anda,
              <br />
              <span>Perubahan Untuk Depok</span>
            </h1>

            <p>
              Sampaikan aspirasi, laporan, dan pengaduan Anda untuk mewujudkan
              Kota Depok yang lebih baik. Pantau proses tindak lanjut secara
              mudah, cepat, dan transparan.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="hero-primary"
                onClick={() => handleDashboardMasyarakat({ openForm: true })}
              >
                <span>Buat Pengaduan</span>
                <ArrowRight size={17} />
              </button>

              <button
                type="button"
                className="hero-secondary"
                onClick={() => handleDashboardMasyarakat({ openForm: false })}
              >
                <span>Buka Dashboard Masyarakat</span>
              </button>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <ShieldCheck size={15} />
                <span>Terintegrasi Dinas Terkait</span>
              </div>
              <div className="trust-item">
                <Clock size={15} />
                <span>Pemantauan Status Real-Time</span>
              </div>
              <div className="trust-item">
                <MapPin size={15} />
                <span>Layanan Wilayah Kota Depok</span>
              </div>
            </div>
          </div>

          <div className="hero-info-card">
            <div className="hero-card-icon">
              <Building2 size={22} />
            </div>
            <div>
              <span>PUSAT LAYANAN</span>
              <strong>Balai Kota Depok</strong>
              <small>SI-PENGMAS • Depok Lapor</small>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="scroll-down"
          onClick={() => handleSection('layanan')}
          aria-label="Gulir ke bagian layanan"
        >
          <ChevronDown size={18} />
        </button>
      </section>

      {/* QUICK INFO */}
      <section className="quick-info-section" aria-label="Informasi Singkat">
        <div className="quick-info-container">
          <div className="quick-info-card">
            <div className="quick-icon red">
              <Users size={20} />
            </div>
            <div>
              <strong>Masyarakat</strong>
              <span>Partisipasi aktif warga Kota Depok</span>
            </div>
          </div>

          <div className="quick-info-card">
            <div className="quick-icon blue">
              <FileText size={20} />
            </div>
            <div>
              <strong>Pengaduan</strong>
              <span>Pelaporan terstruktur secara online</span>
            </div>
          </div>

          <div className="quick-info-card">
            <div className="quick-icon green">
              <Clock size={20} />
            </div>
            <div>
              <strong>Transparan</strong>
              <span>Pantau perkembangan tiap tahap</span>
            </div>
          </div>
        </div>
      </section>

      {/* LAYANAN */}
      <section id="layanan" className="section layanan-section">
        <div className="section-container">
          <div className="section-heading">
            <span className="section-label">LAYANAN KAMI</span>
            <h2>
              Layanan <span>Pengaduan Masyarakat</span>
            </h2>
            <p>
              Gunakan layanan Depok Lapor untuk menyampaikan permasalahan dan
              aspirasi publik secara resmi dan terpantau.
            </p>
          </div>

          <div className="service-grid">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.title}
                  className={`service-card ${service.tone}`}
                >
                  <div className="service-icon">
                    <Icon size={23} />
                  </div>
                  <span className="service-number">{service.number}</span>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <button
                    type="button"
                    className="service-link"
                    onClick={() => handleDashboardMasyarakat({ openForm: false })}
                  >
                    <span>Mulai Layanan</span>
                    <ArrowRight size={14} />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ALUR PENGADUAN */}
      <section id="alur" className="section workflow-section">
        <div className="section-container">
          <div className="section-heading center">
            <span className="section-label">ALUR PENGADUAN</span>
            <h2>
              Cara Menggunakan <span>Depok Lapor</span>
            </h2>
            <p>
              Empat langkah mudah untuk menyampaikan pengaduan hingga memperoleh
              tindak lanjut.
            </p>
          </div>

          <div className="workflow-grid">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="workflow-item">
                  <div className="workflow-number">{step.number}</div>
                  <div className="workflow-icon">
                    <Icon size={24} />
                  </div>
                  {index < STEPS.length - 1 && (
                    <div className="workflow-line" aria-hidden="true" />
                  )}
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section">
        <div className="cta-container">
          <div className="cta-content">
            <span className="cta-label">SIAP MENYAMPAIKAN ASPIRASI?</span>
            <h2>Laporkan Kendala Lingkungan &amp; Layanan</h2>
            <p>
              Setiap laporan membantu pemerintah daerah merespons kebutuhan warga
              dengan lebih tepat sasaran dan terukur.
            </p>
            <button
              type="button"
              className="cta-button"
              onClick={() => handleDashboardMasyarakat({ openForm: true })}
            >
              <span>Ajukan Pengaduan Sekarang</span>
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="cta-decoration" aria-hidden="true">
            <div className="cta-circle circle-one" />
            <div className="cta-circle circle-two" />
            <div className="cta-icon">
              <Sparkles size={34} />
            </div>
          </div>
        </div>
      </section>

      {/* TENTANG */}
      <section id="tentang" className="section about-section">
        <div className="section-container">
          <div className="about-grid">
            <div className="about-image-wrapper">
              <img
                src={BALAI_KOTA}
                alt="Gedung Balai Kota Depok"
                className="about-image"
              />
              <div className="about-image-overlay">
                <MapPin size={18} />
                <div>
                  <strong>Balai Kota Depok</strong>
                  <span>Pusat Koordinasi Pelayanan &amp; Aspirasi Warga</span>
                </div>
              </div>
            </div>

            <div className="about-content">
              <span className="section-label">TENTANG APLIKASI</span>
              <h2>
                Tentang <span>Depok Lapor</span>
              </h2>
              <p>
                Depok Lapor (SI-PENGMAS) merupakan sistem informasi pengaduan
                masyarakat untuk membantu warga Kota Depok menyampaikan laporan,
                memantau proses penanganan, dan melihat hasil tindak lanjut dari
                perangkat daerah terkait.
              </p>

              <div className="about-features">
                <div className="about-feature">
                  <div className="about-feature-icon">
                    <ClipboardList size={17} />
                  </div>
                  <div>
                    <strong>Pencatatan Terpusat</strong>
                    <span>Setiap pengaduan terdokumentasi rapi beserta lokasi dan statusnya.</span>
                  </div>
                </div>

                <div className="about-feature">
                  <div className="about-feature-icon">
                    <ShieldCheck size={17} />
                  </div>
                  <div>
                    <strong>Transparansi Tindak Lanjut</strong>
                    <span>Warga dapat memantau progres penanganan tanpa prosedur berbelit.</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="about-button"
                onClick={() => handleDashboardMasyarakat({ openForm: false })}
              >
                <span>Masuk ke Dashboard Masyarakat</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        ref={footerRef}
        className={`public-footer${footerVisible ? ' is-visible' : ''}`}
      >
        <div className="footer-container">
          <div className="footer-main">
            <div className="footer-brand">
              <div className="footer-brand-icon">
                <img
                  src={LOGO_DEPOK}
                  alt="Logo Kota Depok"
                  style={{ width: 28, height: 28, objectFit: 'contain' }}
                />
              </div>
              <div>
                <strong>SI-PENGMAS</strong>
                <span>Sistem Informasi Pengaduan Masyarakat Kota Depok</span>
              </div>
            </div>

            <div className="footer-location">
              <MapPin size={15} />
              <span>Kota Depok, Jawa Barat</span>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              © {new Date().getFullYear()} SI-PENGMAS by Diskominfo KOTA DEPOK.
              All rights reserved.
            </span>

            <div className="footer-links">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSection(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
