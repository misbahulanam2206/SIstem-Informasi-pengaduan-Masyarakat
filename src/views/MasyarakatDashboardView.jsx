import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./MasyarakatDashboardView.css";

import SidebarPortal from "../components/SidebarPortal.jsx";
import HeaderPortal from "../components/HeaderPortal.jsx";
import FormPengaduan from "../components/FormPengaduan.jsx";
import NomorTiketPengaduan, {
  getTicketNumber,
} from "../components/NomorTiketPengaduan.jsx";

import {
  Folder,
  RefreshCw,
  Clock,
  CheckCircle2,
  Plus,
  X,
  MapPin,
  AlertCircle,
  ClipboardList,
  User,
  ChevronRight,
  ShieldCheck,
  Sun,
  Moon,
  MessageCircle,
} from "lucide-react";

import {
  getComplaints,
  createComplaint,
  getCurrentUser,
  logoutUser,
} from "../services/api";

const PAGE_TITLES = {
  beranda: "Dashboard Masyarakat",
  "buat-pengaduan": "Buat Pengaduan",
  "pengaduan-saya": "Pengaduan Saya",
  riwayat: "Riwayat Pengaduan",
  profil: "Profil Saya",
};

function generateTicketCode() {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `DPK-${y}${m}${d}-${rand}`;
}

function normalizeStatus(status = "") {
  const value = String(status).toLowerCase().trim();

  if (
    ["selesai", "completed", "complete", "approved", "disetujui"].includes(value)
  ) {
    return "selesai";
  }

  if (
    ["diproses", "dalam proses", "in progress", "processing"].includes(value)
  ) {
    return "diproses";
  }

  if (["ditolak", "rejected"].includes(value)) {
    return "ditolak";
  }

  if (["ditugaskan", "assigned"].includes(value)) {
    return "ditugaskan";
  }

  return "menunggu";
}

function getStatusLabel(status) {
  const labels = {
    menunggu: "Menunggu",
    ditugaskan: "Ditugaskan",
    diproses: "Diproses",
    selesai: "Selesai",
    ditolak: "Ditolak",
  };

  return labels[normalizeStatus(status)] || "Menunggu";
}

function formatDate(date) {
  if (!date) return "-";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getComplaintTitle(item) {
  return (
    item?.judul ||
    item?.title ||
    item?.nama_pengaduan ||
    item?.subject ||
    "Pengaduan masyarakat"
  );
}

function getComplaintWhatsapp(item, fallbackUser = null) {
  return (
    item?.no_whatsapp ||
    item?.whatsapp ||
    item?.no_wa ||
    item?.wa ||
    item?.telepon_pelapor ||
    item?.telepon ||
    item?.phone ||
    item?.no_hp ||
    fallbackUser?.no_whatsapp ||
    fallbackUser?.whatsapp ||
    fallbackUser?.wa ||
    fallbackUser?.telepon ||
    fallbackUser?.phone ||
    fallbackUser?.no_hp ||
    "-"
  );
}

function getComplaintDate(item) {
  return (
    item?.tanggal_pengaduan ||
    item?.tanggal ||
    item?.created_at ||
    item?.createdAt ||
    item?.tanggal_kejadian ||
    ""
  );
}

function getComplaintStatus(item) {
  return item?.status || item?.status_pengaduan || "Menunggu";
}

function MasyarakatDashboardView() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [activePage, setActivePage] = useState("beranda");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [lastCreatedTicket, setLastCreatedTicket] = useState("");
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const [search, setSearch] = useState("");
  const [historyFilter, setHistoryFilter] = useState("semua");
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("sipengmas-theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("sipengmas-theme", darkMode ? "dark" : "light");
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }, [darkMode]);

  const toggleTheme = () => {
    setDarkMode((prev) => !prev);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const currentUser = getCurrentUser();
      setUser(currentUser || null);

      if (!currentUser) {
        setComplaints([]);
        navigate("/masyarakat/login");
        return;
      }

      const result = await getComplaints();

      const data = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result?.complaints)
        ? result.complaints
        : [];

      const currentUserId = String(currentUser.id || currentUser.user_id || "");
      const currentEmail = String(currentUser.email || "").toLowerCase();
      const currentName = String(
        currentUser.nama || currentUser.name || currentUser.username || ""
      ).toLowerCase();

      const filtered = data.filter((item) => {
        const ownerId = String(
          item.user_id ||
            item.userId ||
            item.masyarakat_id ||
            item.pelapor_id ||
            item.created_by ||
            ""
        );

        const ownerEmail = String(
          item.email || item.email_pelapor || item.user_email || ""
        ).toLowerCase();

        const ownerName = String(
          item.nama_pelapor || item.nama || item.name || item.user_name || ""
        ).toLowerCase();

        if (ownerId && currentUserId) {
          return ownerId === currentUserId;
        }

        if (ownerEmail && currentEmail) {
          return ownerEmail === currentEmail;
        }

        if (ownerName && currentName) {
          return ownerName === currentName;
        }

        return false;
      });

      setComplaints(filtered);
    } catch (err) {
      console.error("Gagal memuat pengaduan:", err);
      setError("Gagal memuat data pengaduan. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();

    const handleRefresh = () => loadData();

    window.addEventListener("storage", handleRefresh);
    window.addEventListener("sipengmas-data-change", handleRefresh);

    return () => {
      window.removeEventListener("storage", handleRefresh);
      window.removeEventListener("sipengmas-data-change", handleRefresh);
    };
  }, [loadData]);

  const stats = useMemo(() => {
    const result = {
      total: complaints.length,
      menunggu: 0,
      ditugaskan: 0,
      diproses: 0,
      selesai: 0,
    };

    complaints.forEach((item) => {
      const status = normalizeStatus(getComplaintStatus(item));

      if (status === "menunggu") result.menunggu += 1;
      else if (status === "ditugaskan") result.ditugaskan += 1;
      else if (status === "diproses") result.diproses += 1;
      else if (status === "selesai") result.selesai += 1;
    });

    return result;
  }, [complaints]);

  const filteredComplaints = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    if (!keyword) return complaints;

    return complaints.filter((item) => {
      const ticket = getTicketNumber(item).toLowerCase();
      const title = getComplaintTitle(item).toLowerCase();
      const whatsapp = getComplaintWhatsapp(item, user).toLowerCase();
      const category = String(item.kategori || item.category || "").toLowerCase();
      const location = String(item.lokasi || item.location || "").toLowerCase();

      return (
        ticket.includes(keyword) ||
        title.includes(keyword) ||
        whatsapp.includes(keyword) ||
        category.includes(keyword) ||
        location.includes(keyword)
      );
    });
  }, [complaints, search, user]);

  const historyComplaints = useMemo(() => {
    return complaints.filter((item) => {
      const status = normalizeStatus(getComplaintStatus(item));
      if (historyFilter === "selesai") return status === "selesai";
      if (historyFilter === "ditolak") return status === "ditolak";
      return status === "selesai" || status === "ditolak";
    });
  }, [complaints, historyFilter]);

  const handleCreateComplaint = async (formValues) => {
    setError("");
    setSuccess("");
    setLastCreatedTicket("");

    const cleanTitle = String(formValues?.judul || formValues?.title || "").trim();
    const cleanWhatsapp = String(
      formValues?.no_whatsapp ||
        formValues?.whatsapp ||
        formValues?.no_wa ||
        formValues?.telepon ||
        ""
    ).trim();
    const cleanCategory = String(
      formValues?.kategori || formValues?.category || ""
    ).trim();
    const cleanDescription = String(
      formValues?.deskripsi || formValues?.description || ""
    ).trim();
    const cleanLocation = String(
      formValues?.lokasi || formValues?.location || formValues?.alamat || ""
    ).trim();
    const cleanIncidentDate =
      formValues?.tanggal_kejadian ||
      formValues?.tanggalKejadian ||
      new Date().toISOString().slice(0, 10);

    if (
      !cleanTitle ||
      !cleanWhatsapp ||
      !cleanCategory ||
      !cleanDescription ||
      !cleanLocation
    ) {
      setError("Mohon lengkapi seluruh data pengaduan termasuk nomor WhatsApp.");
      return;
    }

    setSubmitting(true);

    try {
      const reporterName =
        user?.nama || user?.name || user?.username || "Masyarakat";
      const generatedTicket = generateTicketCode();

      const payload = {
        nomor_tiket: generatedTicket,
        no_tiket: generatedTicket,
        judul: cleanTitle,
        title: cleanTitle,
        no_whatsapp: cleanWhatsapp,
        whatsapp: cleanWhatsapp,
        no_wa: cleanWhatsapp,
        telepon: cleanWhatsapp,
        kategori: cleanCategory,
        category: cleanCategory,
        deskripsi: cleanDescription,
        description: cleanDescription,
        lokasi: cleanLocation,
        location: cleanLocation,
        tanggal_kejadian: cleanIncidentDate,
        tanggalKejadian: cleanIncidentDate,
        nama_pelapor: reporterName,
        nama: reporterName,
        email: user?.email || "",
        user_id: user?.id || user?.user_id || "",
        userId: user?.id || user?.user_id || "",
        status: "Menunggu",
      };

      const result = await createComplaint(payload);

      if (result === false || result?.success === false) {
        throw new Error(result?.message || "Pengaduan gagal disimpan.");
      }

      const returnedTicket =
        getTicketNumber(result?.data || result?.complaint || result) !== "-"
          ? getTicketNumber(result?.data || result?.complaint || result)
          : generatedTicket;

      setLastCreatedTicket(returnedTicket);
      setSuccess("Pengaduan berhasil dikirim.");
      setActivePage("pengaduan-saya");
      await loadData();
    } catch (err) {
      console.error("Gagal membuat pengaduan:", err);
      setError(
        err?.message || "Pengaduan gagal dikirim. Silakan coba kembali."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/masyarakat/login");
  };

  const openPage = (page) => {
    setActivePage(page);
    setError("");
    setSuccess("");
    setLastCreatedTicket("");
  };

  const renderStatus = (status) => {
    const normalized = normalizeStatus(status);
    return (
      <span className={`mas-status mas-status-${normalized}`}>
        {getStatusLabel(status)}
      </span>
    );
  };

  const renderComplaintTable = (data) => {
    if (loading) {
      return (
        <div className="mas-empty">
          <div className="mas-empty-icon">
            <RefreshCw className="mas-spin" size={28} />
          </div>
          <h3>Memuat data pengaduan...</h3>
          <p>Mohon tunggu sebentar, data sedang diambil.</p>
        </div>
      );
    }

    if (data.length === 0) {
      return (
        <div className="mas-empty">
          <div className="mas-empty-icon">
            <Folder size={32} />
          </div>
          <h3>Belum ada pengaduan</h3>
          <p>Pengaduan yang kamu buat akan muncul di halaman ini.</p>

          <button
            type="button"
            className="mas-primary-button"
            onClick={() => openPage("buat-pengaduan")}
          >
            <Plus size={17} />
            Buat Pengaduan
          </button>
        </div>
      );
    }

    return (
      <div className="mas-table-wrapper">
        <table className="mas-table">
          <thead>
            <tr>
              <th>No.</th>
              <th>No. Tiket</th>
              <th>Pengaduan &amp; Lokasi</th>
              <th>Kategori</th>
              <th>Tanggal</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {data.map((item, index) => {
              const whatsapp = getComplaintWhatsapp(item, user);

              return (
                <tr
                  key={item.id || item.complaint_id || index}
                  onClick={() => setSelectedComplaint(item)}
                  style={{ cursor: "pointer" }}
                >
                  <td>{index + 1}</td>
                  <td>
                    <NomorTiketPengaduan complaint={item} compact />
                  </td>
                  <td>
                    <strong>{getComplaintTitle(item)}</strong>
                    <span
                      className="mas-table-location"
                      style={{ color: "#15803d", fontWeight: 600 }}
                    >
                      <MessageCircle size={13} />
                      WA: {whatsapp}
                    </span>
                    <span className="mas-table-location">
                      <MapPin size={13} />
                      {item.lokasi || item.location || "-"}
                    </span>
                  </td>
                  <td>{item.kategori || item.category || "-"}</td>
                  <td>{formatDate(getComplaintDate(item))}</td>
                  <td>{renderStatus(getComplaintStatus(item))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderDashboard = () => {
    const displayName =
      user?.nama || user?.name || user?.username || "Masyarakat";

    return (
      <>
        <section className="mas-welcome-banner">
          <div className="mas-welcome-content">
            <span className="mas-welcome-label">
              <ShieldCheck size={14} />
              PORTAL MASYARAKAT KOTA DEPOK
            </span>
            <h1>Selamat datang, {displayName}!</h1>
            <p>
              Sampaikan aspirasi dan keluhan layanan publik secara transparan,
              lalu pantau progres penanganannya langsung dari dashboard ini.
            </p>
            <button
              type="button"
              className="mas-banner-button"
              onClick={() => openPage("buat-pengaduan")}
            >
              <Plus size={18} />
              Buat Pengaduan Baru
            </button>
          </div>

          <div className="mas-welcome-illustration" aria-hidden="true">
            <div className="mas-illustration-circle">
              <ClipboardList size={64} />
            </div>
            <div className="mas-illustration-check">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </section>

        <div className="mas-section-heading">
          <div>
            <span className="mas-section-eyebrow">RINGKASAN STATUS</span>
            <h2>Statistik Pengaduan Kamu</h2>
          </div>

          <button
            type="button"
            className="mas-refresh-link"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? "mas-spin" : ""} />
            Perbarui Data
          </button>
        </div>

        <div className="mas-stats-grid">
          <button
            type="button"
            className="mas-stat-card blue"
            onClick={() => openPage("pengaduan-saya")}
          >
            <div className="mas-stat-heading">
              <span>Total</span>
              <div className="mas-stat-icon">
                <Folder size={20} />
              </div>
            </div>
            <strong>{stats.total}</strong>
            <span className="mas-stat-detail">
              Lihat semua <ChevronRight size={14} />
            </span>
          </button>

          <button
            type="button"
            className="mas-stat-card gray"
            onClick={() => openPage("pengaduan-saya")}
          >
            <div className="mas-stat-heading">
              <span>Menunggu</span>
              <div className="mas-stat-icon">
                <Clock size={20} />
              </div>
            </div>
            <strong>{stats.menunggu}</strong>
            <span className="mas-stat-detail">
              Menunggu verifikasi <ChevronRight size={14} />
            </span>
          </button>

          <button
            type="button"
            className="mas-stat-card cyan"
            onClick={() => openPage("pengaduan-saya")}
          >
            <div className="mas-stat-heading">
              <span>Ditugaskan</span>
              <div className="mas-stat-icon">
                <ClipboardList size={20} />
              </div>
            </div>
            <strong>{stats.ditugaskan}</strong>
            <span className="mas-stat-detail">
              Ke dinas terkait <ChevronRight size={14} />
            </span>
          </button>

          <button
            type="button"
            className="mas-stat-card orange"
            onClick={() => openPage("pengaduan-saya")}
          >
            <div className="mas-stat-heading">
              <span>Diproses</span>
              <div className="mas-stat-icon">
                <RefreshCw size={20} />
              </div>
            </div>
            <strong>{stats.diproses}</strong>
            <span className="mas-stat-detail">
              Sedang ditangani <ChevronRight size={14} />
            </span>
          </button>

          <button
            type="button"
            className="mas-stat-card green"
            onClick={() => openPage("riwayat")}
          >
            <div className="mas-stat-heading">
              <span>Selesai</span>
              <div className="mas-stat-icon">
                <CheckCircle2 size={20} />
              </div>
            </div>
            <strong>{stats.selesai}</strong>
            <span className="mas-stat-detail">
              Lihat riwayat <ChevronRight size={14} />
            </span>
          </button>
        </div>

        <section className="mas-panel mas-latest-heading">
          <div className="mas-panel-heading">
            <div>
              <h2>Pengaduan Terbaru</h2>
              <p>5 pengaduan terakhir yang telah kamu sampaikan.</p>
            </div>

            <button
              type="button"
              className="mas-text-link"
              onClick={() => openPage("pengaduan-saya")}
            >
              Lihat Semua <ChevronRight size={16} />
            </button>
          </div>

          {renderComplaintTable(complaints.slice(0, 5))}
        </section>
      </>
    );
  };

  const renderCreateComplaint = () => (
    <FormPengaduan
      currentUser={user}
      submitting={submitting}
      onSubmit={handleCreateComplaint}
      onCancel={() => openPage("beranda")}
    />
  );

  const renderMyComplaints = () => (
    <section className="mas-panel">
      <div className="mas-panel-heading">
        <div>
          <h2>Pengaduan Saya</h2>
          <p>Pantau status seluruh pengaduan yang telah kamu buat.</p>
        </div>

        <div className="mas-history-controls">
          <input
            type="text"
            placeholder="Cari tiket, judul, WA, kategori, lokasi..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Cari pengaduan"
            style={{
              padding: "9px 12px",
              border: "1px solid var(--mas-border)",
              borderRadius: "10px",
              fontSize: "13.5px",
              background: "var(--mas-surface)",
              color: "var(--mas-text)",
            }}
          />

          <button
            type="button"
            className="mas-icon-button"
            onClick={loadData}
            disabled={loading}
            title="Refresh data"
            aria-label="Refresh data"
          >
            <RefreshCw size={16} className={loading ? "mas-spin" : ""} />
          </button>
        </div>
      </div>

      {renderComplaintTable(filteredComplaints)}

      {!loading && filteredComplaints.length > 0 && (
        <div className="mas-table-footer">
          Menampilkan {filteredComplaints.length} dari {complaints.length}{" "}
          pengaduan
        </div>
      )}
    </section>
  );

  const renderHistory = () => (
    <section className="mas-panel">
      <div className="mas-panel-heading">
        <div>
          <h2>Riwayat Pengaduan</h2>
          <p>Daftar pengaduan yang sudah selesai ditangani atau ditolak.</p>
        </div>

        <div className="mas-history-controls">
          <select
            value={historyFilter}
            onChange={(event) => setHistoryFilter(event.target.value)}
            aria-label="Filter riwayat pengaduan"
          >
            <option value="semua">Semua Riwayat</option>
            <option value="selesai">Selesai</option>
            <option value="ditolak">Ditolak</option>
          </select>
        </div>
      </div>

      {renderComplaintTable(historyComplaints)}
    </section>
  );

  const renderProfile = () => {
    const displayName = user?.nama || user?.name || user?.username || "-";

    return (
      <section className="mas-panel">
        <div className="mas-panel-heading">
          <div>
            <h2>Profil Masyarakat</h2>
            <p>Informasi akun yang sedang digunakan.</p>
          </div>
        </div>

        <div className="mas-profile">
          <div className="mas-profile-avatar">
            <User size={34} />
          </div>

          <div className="mas-profile-info">
            <h3>{displayName}</h3>
            <span>Masyarakat</span>
          </div>
        </div>

        <div className="mas-profile-grid">
          <div>
            <label>Nama Lengkap</label>
            <p>{displayName}</p>
          </div>

          <div>
            <label>Email</label>
            <p>{user?.email || "-"}</p>
          </div>

          <div>
            <label>Nomor Telepon / WhatsApp</label>
            <p>
              {user?.no_whatsapp ||
                user?.whatsapp ||
                user?.telepon ||
                user?.phone ||
                "-"}
            </p>
          </div>

          <div>
            <label>Alamat</label>
            <p>{user?.alamat || user?.address || "-"}</p>
          </div>
        </div>
      </section>
    );
  };

  const themeVars = darkMode
    ? {
        "--mas-bg": "#0b1324",
        "--mas-surface": "#111c33",
        "--mas-surface-alt": "#162442",
        "--mas-text": "#f1f5f9",
        "--mas-muted": "#94a3b8",
        "--mas-border": "#1e293b",
      }
    : {
        "--mas-bg": "#f5f8fc",
        "--mas-surface": "#ffffff",
        "--mas-surface-alt": "#f8fafc",
        "--mas-text": "#172033",
        "--mas-muted": "#64748b",
        "--mas-border": "#e2e8f0",
      };

  return (
    <div
      className={`mas-dashboard ${darkMode ? "mas-dark" : "mas-light"}`}
      data-theme={darkMode ? "dark" : "light"}
      style={{
        ...themeVars,
        backgroundColor: "var(--mas-bg)",
        color: "var(--mas-text)",
        transition: "background-color 0.2s ease, color 0.2s ease",
      }}
    >
      <SidebarPortal
        role="masyarakat"
        activeItem={activePage}
        onItemClick={openPage}
      />

      <div className="mas-dashboard-content">
        <HeaderPortal
          title={PAGE_TITLES[activePage] || "Dashboard Masyarakat"}
          user={user}
          onLogout={handleLogout}
        />

        <main className="mas-main">
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "14px",
            }}
          >
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                darkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"
              }
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 14px",
                borderRadius: "10px",
                border: "1px solid var(--mas-border)",
                background: "var(--mas-surface)",
                color: darkMode ? "#fbbf24" : "var(--mas-text)",
                fontSize: "12.5px",
                fontWeight: 700,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              <span>{darkMode ? "Mode Terang" : "Mode Gelap"}</span>
            </button>
          </div>

          {(error || success) && (
            <div
              className={`mas-alert ${
                error ? "mas-alert-error" : "mas-alert-success"
              }`}
              role="alert"
            >
              {error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "12px",
                }}
              >
                <span>{error || success}</span>
                {!error && lastCreatedTicket && (
                  <NomorTiketPengaduan ticketNumber={lastCreatedTicket} />
                )}
              </div>
              <button
                type="button"
                className="mas-icon-button"
                style={{
                  width: 28,
                  height: 28,
                  border: 0,
                  background: "transparent",
                }}
                onClick={() => {
                  setError("");
                  setSuccess("");
                  setLastCreatedTicket("");
                }}
                aria-label="Tutup pesan"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {activePage === "beranda" && renderDashboard()}
          {activePage === "buat-pengaduan" && renderCreateComplaint()}
          {activePage === "pengaduan-saya" && renderMyComplaints()}
          {activePage === "riwayat" && renderHistory()}
          {activePage === "profil" && renderProfile()}

          {selectedComplaint && (
            <div
              role="dialog"
              aria-modal="true"
              onClick={() => setSelectedComplaint(null)}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(15, 23, 42, 0.55)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
                zIndex: 50,
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: "100%",
                  maxWidth: "540px",
                  borderRadius: "16px",
                  padding: "22px",
                  background: "var(--mas-surface)",
                  color: "var(--mas-text)",
                  border: "1px solid var(--mas-border)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "12px",
                    marginBottom: "14px",
                  }}
                >
                  <div>
                    <NomorTiketPengaduan complaint={selectedComplaint} />
                    <h3 style={{ marginTop: "10px", marginBottom: "4px" }}>
                      {getComplaintTitle(selectedComplaint)}
                    </h3>
                  </div>

                  <button
                    type="button"
                    className="mas-icon-button"
                    onClick={() => setSelectedComplaint(null)}
                    aria-label="Tutup detail pengaduan"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div style={{ display: "grid", gap: "10px", fontSize: "13.5px" }}>
                  <div>
                    <strong>Nomor WhatsApp:</strong>{" "}
                    {getComplaintWhatsapp(selectedComplaint, user)}
                  </div>
                  <div>
                    <strong>Status:</strong>{" "}
                    {renderStatus(getComplaintStatus(selectedComplaint))}
                  </div>
                  <div>
                    <strong>Kategori:</strong>{" "}
                    {selectedComplaint.kategori ||
                      selectedComplaint.category ||
                      "-"}
                  </div>
                  <div>
                    <strong>Lokasi:</strong>{" "}
                    {selectedComplaint.lokasi ||
                      selectedComplaint.location ||
                      "-"}
                  </div>
                  <div>
                    <strong>Tanggal Kejadian:</strong>{" "}
                    {formatDate(
                      selectedComplaint.tanggal_kejadian ||
                        selectedComplaint.tanggalKejadian ||
                        getComplaintDate(selectedComplaint)
                    )}
                  </div>
                  <div>
                    <strong>Pelapor:</strong>{" "}
                    {selectedComplaint.nama_pelapor ||
                      selectedComplaint.nama ||
                      user?.nama ||
                      user?.name ||
                      "-"}
                  </div>
                  <div>
                    <strong>Deskripsi:</strong>
                    <p
                      style={{
                        marginTop: "6px",
                        marginBottom: 0,
                        lineHeight: 1.6,
                        color: "var(--mas-muted)",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {selectedComplaint.deskripsi ||
                        selectedComplaint.description ||
                        "-"}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    marginTop: "18px",
                  }}
                >
                  <button
                    type="button"
                    className="mas-secondary-button"
                    onClick={() => setSelectedComplaint(null)}
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default MasyarakatDashboardView;