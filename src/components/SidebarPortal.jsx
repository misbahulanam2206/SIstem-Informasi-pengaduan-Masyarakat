import React from "react";
import { useNavigate } from "react-router-dom";
import LogoDepok from "./LogoDepok.jsx";
import { logoutUser } from "../services/api";

import {
  Home,
  PlusCircle,
  FolderKanban,
  History,
  User,
  Inbox,
  Users,
  BarChart3,
  Settings,
  HardHat,
  FileCheck,
  LogOut,
} from "lucide-react";

import "./SidebarPortal.css";

const THEME_STORAGE_KEY = "sipengmas-admin-theme";

function resolveTheme(themeProp) {
  if (themeProp === "dark" || themeProp === "light") return themeProp;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    // Abaikan error penyimpanan lokal
  }
  return "light";
}

export default function SidebarPortal({
  role = "masyarakat",
  activeItem,
  activePage = "dashboard",
  onItemClick,
  onSelectPage,
  onViewChange,
  onNavigate,
  onLogout,
  theme,
}) {
  const navigate = useNavigate();
  const resolvedTheme = resolveTheme(theme);
  const currentActive = activeItem ?? activePage ?? "dashboard";

  /* =========================================
     NORMALISASI ROLE
  ========================================= */

  const normalizedRole = String(role || "masyarakat")
    .toLowerCase()
    .trim();

  const currentRole = normalizedRole.includes("admin")
    ? "admin"
    : normalizedRole.includes("dinas")
    ? "dinas"
    : "masyarakat";

  /* =========================================
     MENU MASYARAKAT
  ========================================= */

  const userMenus = [
    { id: "beranda", label: "Beranda", icon: Home },
    { id: "buat-pengaduan", label: "Buat Pengaduan", icon: PlusCircle },
    { id: "pengaduan-saya", label: "Pengaduan Saya", icon: FolderKanban },
    { id: "riwayat", label: "Riwayat", icon: History },
    { id: "profil", label: "Profil", icon: User },
  ];

  /* =========================================
     MENU ADMIN
  ========================================= */

  const adminMenus = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "pengaduan-masuk", label: "Pengaduan Masuk", icon: Inbox },
    { id: "penugasan-dinas", label: "Penugasan Dinas", icon: Users },
    { id: "monitoring", label: "Monitoring", icon: BarChart3 },
    { id: "laporan", label: "Laporan", icon: FileCheck },
    { id: "pengaturan", label: "Pengaturan", icon: Settings },
  ];

  /* =========================================
     MENU DINAS
  ========================================= */

  const dinasMenus = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "tugas-penanganan", label: "Tugas Penanganan", icon: HardHat },
    { id: "laporan-hasil", label: "Laporan Hasil", icon: FileCheck },
    { id: "profil-dinas", label: "Profil Dinas", icon: User },
  ];

  const menus =
    currentRole === "admin"
      ? adminMenus
      : currentRole === "dinas"
      ? dinasMenus
      : userMenus;

  /* =========================================
     NAVIGASI MENU & LOGOUT
  ========================================= */

  const handleClick = (menuId) => {
    if (typeof onItemClick === "function") {
      onItemClick(menuId);
      return;
    }

    if (typeof onSelectPage === "function") {
      onSelectPage(menuId);
      return;
    }

    if (typeof onViewChange === "function") {
      onViewChange(menuId);
      return;
    }

    if (typeof onNavigate === "function") {
      onNavigate(menuId);
      return;
    }

    console.warn("SidebarPortal: fungsi navigasi belum diberikan.", menuId);
  };

  const handleLogoutClick = () => {
    if (typeof onLogout === "function") {
      onLogout();
      return;
    }

    logoutUser();
    navigate(`/${currentRole}/login`, { replace: true });
  };

  /* =========================================
     ACTIVE MENU
  ========================================= */

  const isActiveMenu = (menuId) => {
    if (currentActive === menuId) return true;

    const aliases = {
      beranda: ["dashboard", "home"],
      dashboard: ["beranda", "home"],
      "buat-pengaduan": ["form-pengaduan", "pengaduan-baru"],
      "pengaduan-saya": ["pengaduan"],
      "tugas-penanganan": ["tugas"],
      "laporan-hasil": ["riwayat-hasil-pengerjaan"],
    };

    return aliases[menuId]?.includes(currentActive) || false;
  };

  /* =========================================
     RENDER
  ========================================= */

  return (
    <aside
      className={`sidebar-portal ${
        resolvedTheme === "dark" ? "theme-dark" : "theme-light"
      }`}
      data-theme={resolvedTheme}
    >
      {/* BRAND */}
      <div className="sidebar-portal__brand">
        <LogoDepok size={38} />

        <div className="sidebar-portal__brand-text">
          Sistem Pengaduan
          <br />
          Masyarakat
          <small className="sidebar-portal__brand-sub">KOTA DEPOK</small>
        </div>
      </div>

      {/* ROLE LABEL */}
      <div className="sidebar-portal__section-label sidebar-portal__section-label--role">
        {currentRole === "admin"
          ? "ADMINISTRATOR"
          : currentRole === "dinas"
          ? "PORTAL PETUGAS DINAS"
          : "PORTAL MASYARAKAT"}
      </div>

      {/* MENU LABEL */}
      <div className="sidebar-portal__section-label">MENU UTAMA</div>

      {/* NAVIGASI */}
      <nav aria-label="Navigasi dashboard" className="sidebar-portal__nav">
        {menus.map((item) => {
          const isActive = isActiveMenu(item.id);
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleClick(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`sidebar-portal__item ${isActive ? "is-active" : ""}`}
            >
              <Icon size={19} strokeWidth={2} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TOMBOL KELUAR & FOOTER */}
      <div className="sidebar-portal__footer">
        <button
          type="button"
          onClick={handleLogoutClick}
          className="sidebar-portal__logout"
        >
          <LogOut size={18} strokeWidth={2} />
          <span>Keluar Dashboard</span>
        </button>

        <div className="sidebar-portal__copyright">
          SI PENGMAS
          <br />© {new Date().getFullYear()} Kota Depok
        </div>
      </div>
    </aside>
  );
}