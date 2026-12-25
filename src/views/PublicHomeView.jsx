import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  LogIn,
  MapPin,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  UserPlus,
  X,
} from "lucide-react";
import "./PublicHomeView.css";

const SERVICES = [
  {
    id: "infrastruktur",
    number: "01",
    variant: "service-red",
    icon: Building2,
    title: "Infrastruktur & Fasilitas Publik",
    description:
      "Laporkan jalan rusak, drainase tersumbat, penerangan jalan mati, atau fasilitas umum yang membutuhkan perbaikan.",
    actionLabel: "Buat Aduan Infrastruktur",
  },
  {
    id: "layanan",
    number: "02",
    variant: "service-blue",
    icon: ClipboardCheck,
    title: "Pelayanan & Administrasi",
    description:
      "Sampaikan kendala alur layanan, transparansi informasi, maupun kebutuhan tindak lanjut perangkat daerah.",
    actionLabel: "Pantau Alur Layanan",
  },
  {
    id: "lingkungan",
    number: "03",
    variant: "service-green",
    icon: ShieldCheck,
    title: "Ketertiban & Lingkungan",
    description:
      "Dokumentasikan titik rawan kebersihan, penumpukan sampah, atau gangguan ketertiban agar cepat ditangani.",
    actionLabel: "Laporkan Kondisi Lingkungan",
  },
];

const WORKFLOW = [
  {
    number: "01",
    icon: FileText,
    title: "Kirim Pengaduan",
    description: "Isi rincian lokasi, kategori, dan bukti foto secara ringkas.",
  },
  {
    number: "02",
    icon: Search,
    title: "Verifikasi Data",
    description: "Admin memvalidasi laporan dan meneruskan ke unit terkait.",
  },
  {
    number: "03",
    icon: Clock,
    title: "Proses Tindak Lanjut",
    description: "Status penanganan diperbarui bertahap hingga selesai di lapangan.",
  },
  {
    number: "04",
    icon: CheckCircle2,
    title: "Selesai & Terarsip",
    description: "Hasil penanganan tercatat sebagai riwayat evaluasi layanan.",
  },
];

export default function PublicHomeView({
  onOpenLogin,
  onOpenRegister,
  onNavigateSection,
  logoSrc = "/logo-depok-lapor.png",
  heroBgSrc = "/hero-depok.jpg",
  aboutImgSrc = "/diskominfo-depok.jpg",
}) {
  const [activeNav, setActiveNav] = useState("beranda");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  const footerRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const target = footerRef.current;
    if (!target) return;

    if (typeof IntersectionObserver === "undefined") {
      setIsFooterVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsFooterVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.12 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const handleScrollTo = (sectionId) => {
    setActiveNav(sectionId);
    setIsMobileMenuOpen(false);

    if (typeof onNavigateSection === "function") {
      onNavigateSection(sectionId);
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleLoginClick = () => {
    setIsMobileMenuOpen(false);
    if (typeof onOpenLogin === "function") {
      onOpenLogin();
    }
  };

  const handleRegisterClick = () => {
    setIsMobileMenuOpen(false);
    if (typeof onOpenRegister === "function") {
      onOpenRegister();
    }
  };

  return (
    <div className={`public-home ${isDarkTheme ? "theme-dark" : ""}`}>
      {/* NAVBAR */}
      <header className={`public-navbar ${isScrolled ? "navbar-scrolled" : ""}`}>
        <div className="navbar-container">
          <button
            type="button"
            className="brand"
            onClick={() => handleScrollTo("beranda")}
          >
            <span className="brand-logo">
              <img src={logoSrc} alt="Logo Depok Lapor / SI-PENGMAS" />
            </span>
            <span className="brand-text">
              <strong>DEPOK LAPOR</strong>
              <span>SI-PENGMAS · Diskominfo Kota Depok</span>
            </span>
          </button>

          <nav className="desktop-nav" aria-label="Navigasi Utama">
            {[
              { id: "beranda", label: "Beranda" },
              { id: "layanan", label: "Layanan" },
              { id: "alur", label: "Alur Proses" },
              { id: "tentang", label: "Tentang" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-link ${activeNav === item.id ? "active" : ""}`}
                onClick={() => handleScrollTo(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="navbar-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setIsDarkTheme((prev) => !prev)}
              aria-label="Ganti tema gelap atau terang"
            >
              {isDarkTheme ? <Sun size={15} /> : <Moon size={15} />}
              <span>{isDarkTheme ? "Terang" : "Gelap"}</span>
            </button>
            <button type="button" className="btn-login" onClick={handleLoginClick}>
              <LogIn size={15} />
              <span>Masuk</span>
            </button>
            <button
              type="button"
              className="btn-register"
              onClick={handleRegisterClick}
            >
              <UserPlus size={15} />
              <span>Daftar</span>
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-button"
            aria-label="Buka menu navigasi"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="mobile-menu" role="menu">
            <button
              type="button"
              className={activeNav === "beranda" ? "active" : ""}
              onClick={() => handleScrollTo("beranda")}
            >
              Beranda
            </button>
            <button
              type="button"
              className={activeNav === "layanan" ? "active" : ""}
              onClick={() => handleScrollTo("layanan")}
            >
              Layanan
            </button>
            <button
              type="button"
              className={activeNav === "alur" ? "active" : ""}
              onClick={() => handleScrollTo("alur")}
            >
              Alur Proses
            </button>
            <button
              type="button"
              className={activeNav === "tentang" ? "active" : ""}
              onClick={() => handleScrollTo("tentang")}
            >
              Tentang
            </button>

            <div className="mobile-menu-divider" />

            <button
              type="button"
              className="mobile-theme-toggle"
              onClick={() => setIsDarkTheme((prev) => !prev)}
            >
              {isDarkTheme ? <Sun size={16} /> : <Moon size={16} />}
              <span>{isDarkTheme ? "Mode Terang" : "Mode Gelap"}</span>
            </button>
            <button
              type="button"
              className="mobile-login"
              onClick={handleLoginClick}
            >
              Masuk
            </button>
            <button
              type="button"
              className="mobile-register"
              onClick={handleRegisterClick}
            >
              Daftar Akun
            </button>
          </div>
        )}
      </header>

      {/* HERO */}
      <section id="beranda" className="hero-section">
        <div
          className="hero-background"
          style={{ backgroundImage: `url(${heroBgSrc})` }}
        />
        <div className="hero-overlay" />

        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              <span>Sistem Informasi Pengaduan Masyarakat Kota Depok</span>
            </div>

            <h1>
              Sampaikan Aspirasi, <span>Kawal Perubahan</span> Kota
            </h1>

            <p>
              SI-PENGMAS memudahkan warga Kota Depok mengirim laporan layanan
              publik, melacak status verifikasi, dan memantau tindak lanjut secara
              terstruktur dalam satu portal.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="hero-primary"
                onClick={handleRegisterClick}
              >
                <span>Ajukan Pengaduan</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="hero-secondary"
                onClick={() => handleScrollTo("alur")}
              >
                <span>Lihat Alur Proses</span>
              </button>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <CheckCircle2 size={15} />
                <span>Pelacakan Status Real-Time</span>
              </div>
              <div className="trust-item">
                <CheckCircle2 size={15} />
                <span>Arsip Laporan Terdokumentasi</span>
              </div>
            </div>
          </div>

          <div className="hero-info-card">
            <div className="hero-card-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <span>Layanan Terintegrasi</span>
              <strong>SI-PENGMAS</strong>
              <small>Kota Depok · Jawa Barat</small>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="scroll-down"
          aria-label="Gulir ke informasi layanan"
          onClick={() => handleScrollTo("layanan")}
        >
          <ArrowDown size={17} />
        </button>
      </section>

      {/* QUICK INFO */}
      <section className="quick-info-section" aria-label="Ringkasan Layanan">
        <div className="quick-info-container">
          <div className="quick-info-card">
            <div className="quick-icon red">
              <FileText size={20} />
            </div>
            <div>
              <strong>Pelaporan Cepat</strong>
              <span>Unggah lokasi & bukti langsung dari browser</span>
            </div>
          </div>

          <div className="quick-info-card">
            <div className="quick-icon blue">
              <Search size={20} />
            </div>
            <div>
              <strong>Transparan</strong>
              <span>Riwayat verifikasi & disposisi jelas</span>
            </div>
          </div>

          <div className="quick-info-card">
            <div className="quick-icon green">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <strong>Terukur</strong>
              <span>Mendukung evaluasi kualitas pelayanan publik</span>
            </div>
          </div>
        </div>
      </section>

      {/* LAYANAN */}
      <section id="layanan" className="section layanan-section">
        <div className="section-container">
          <div className="section-heading">
            <span className="section-label">KATEGORI LAYANAN</span>
            <h2>
              Fokus Pengaduan <span>Warga Depok</span>
            </h2>
            <p>
              Pilih kategori yang paling sesuai agar laporan dapat diarahkan ke
              unit penanganan yang tepat.
            </p>
          </div>

          <div className="service-grid">
            {SERVICES.map((service) => {
              const IconComponent = service.icon;
              return (
                <article
                  key={service.id}
                  className={`service-card ${service.variant}`}
                >
                  <span className="service-number">{service.number}</span>
                  <div className="service-icon">
                    <IconComponent size={24} />
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                  <button
                    type="button"
                    className="service-link"
                    onClick={handleLoginClick}
                  >
                    <span>{service.actionLabel}</span>
                    <ArrowRight size={14} />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ALUR */}
      <section id="alur" className="section workflow-section">
        <div className="section-container">
          <div className="section-heading center">
            <span className="section-label">ALUR PENANGANAN</span>
            <h2>
              Empat Tahap <span>Tindak Lanjut</span>
            </h2>
            <p>
              Setiap laporan diproses secara bertahap mulai dari pengiriman
              hingga pengarsipan hasil.
            </p>
          </div>

          <div className="workflow-grid">
            {WORKFLOW.map((step, index) => {
              const IconComponent = step.icon;
              return (
                <div key={step.number} className="workflow-item">
                  <div className="workflow-number">{step.number}</div>
                  <div className="workflow-icon">
                    <IconComponent size={24} />
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  {index < WORKFLOW.length - 1 && (
                    <span className="workflow-line" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-container">
          <div className="cta-content">
            <span className="cta-label">MULAI SEKARANG</span>
            <h2>Punya Laporan di Lingkungan Sekitar?</h2>
            <p>
              Masuk atau daftar akun untuk mengirim aduan baru dan memantau
              perkembangannya kapan saja.
            </p>
            <button
              type="button"
              className="cta-button"
              onClick={handleRegisterClick}
            >
              <span>Daftar & Buat Laporan</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="cta-decoration" aria-hidden="true">
            <span className="cta-circle circle-one" />
            <span className="cta-circle circle-two" />
            <div className="cta-icon">
              <ClipboardCheck size={34} />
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
                src={aboutImgSrc}
                alt="Diskominfo Kota Depok"
                className="about-image"
              />
              <div className="about-image-overlay">
                <Building2 size={20} />
                <div>
                  <strong>Dinas Komunikasi dan Informatika</strong>
                  <span>Pemerintah Kota Depok</span>
                </div>
              </div>
            </div>

            <div className="about-content">
              <span className="section-label">TENTANG APLIKASI</span>
              <h2>
                Jembatan Komunikasi <span>Warga & Instansi</span>
              </h2>
              <p>
                SI-PENGMAS dirancang untuk menyederhanakan pencatatan,
                pemantauan, dan pelaporan tindak lanjut pengaduan masyarakat di
                lingkungan Kota Depok.
              </p>

              <div className="about-features">
                <div className="about-feature">
                  <div className="about-feature-icon">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <strong>Struktur Data Terkelola</strong>
                    <span>
                      Memudahkan rekap status aduan berdasarkan kategori dan
                      waktu.
                    </span>
                  </div>
                </div>
                <div className="about-feature">
                  <div className="about-feature-icon">
                    <Clock size={18} />
                  </div>
                  <div>
                    <strong>Akses Responsif</strong>
                    <span>
                      Nyaman dibuka dari perangkat desktop maupun ponsel.
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="about-button"
                onClick={handleLoginClick}
              >
                <span>Masuk ke Portal</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        ref={footerRef}
        className={`public-footer ${isFooterVisible ? "is-visible" : ""}`}
      >
        <div className="footer-container">
          <div className="footer-main">
            <div className="footer-brand">
              <div className="footer-brand-icon">
                <Building2 size={20} />
              </div>
              <div>
                <strong>DEPOK LAPOR · SI-PENGMAS</strong>
                <span>Sistem Informasi Pengaduan Masyarakat</span>
              </div>
            </div>

            <div className="footer-location">
              <MapPin size={15} />
              <span>Kota Depok, Jawa Barat</span>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 SI-PENGMAS · Diskominfo Kota Depok</span>
            <div className="footer-links">
              <button type="button" onClick={() => handleScrollTo("beranda")}>
                Beranda
              </button>
              <button type="button" onClick={() => handleScrollTo("layanan")}>
                Layanan
              </button>
              <button type="button" onClick={() => handleScrollTo("alur")}>
                Alur Proses
              </button>
              <button type="button" onClick={() => handleScrollTo("tentang")}>
                Tentang
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
