import React, { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Folder,
  Clock,
  ClipboardList,
  RefreshCw,
  CheckCircle2,
  XCircle,
  UserPlus,
  Search,
  AlertCircle,
  X,
  Users,
  RotateCcw,
  MapPin,
  User,
  Calendar,
  Tag,
  FileText,
  Building2,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";

import SidebarPortal from "../components/SidebarPortal.jsx";
import HeaderPortal from "../components/HeaderPortal.jsx";

import {
  getCurrentUser,
  logoutUser,
  normalizeRole,
  getAllComplaints,
  getDinasUsers,
  assignComplaintToDinas,
  unassignComplaint,
  deleteComplaint,
  getAllWorkReports,
  approveWorkReport,
  rejectWorkReport,
  deleteWorkReport,
  createStaffUser,
  resetDemoData,
} from "../services/api";

import "./AdminDashboardView.css";

const PAGE_TITLES = {
  dashboard: "Dashboard Admin",
  "pengaduan-masuk": "Pengaduan Masuk",
  "penugasan-dinas": "Penugasan Dinas",
  monitoring: "Monitoring Pengaduan",
  laporan: "Verifikasi Laporan Pekerjaan",
  pengaturan: "Kelola Akun Dinas & Pengaturan",
};

const THEME_STORAGE_KEY = "sipengmas-admin-theme";

function formatDate(date) {
  if (!date) return "-";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function getComplaintId(item) {
  return item?.id ?? item?.id_pengaduan ?? item?.complaint_id ?? null;
}

function getReportId(report) {
  return report?.id ?? report?.id_laporan ?? report?.report_id ?? null;
}

function getComplaintTitle(item) {
  return (
    item?.judul ||
    item?.title ||
    item?.nama_pengaduan ||
    "Pengaduan Masyarakat"
  );
}

function getComplaintDescription(item) {
  return (
    item?.deskripsi ||
    item?.description ||
    item?.isi_pengaduan ||
    item?.uraian ||
    "Tidak ada deskripsi rinci pada pengaduan ini."
  );
}

function getComplaintAttachments(item) {
  const candidates = [
    item?.foto,
    item?.photo,
    item?.lampiran,
    item?.attachments,
    item?.images,
  ];

  const list = [];
  candidates.forEach((entry) => {
    if (!entry) return;
    if (Array.isArray(entry)) {
      entry.forEach((val) => {
        if (typeof val === "string" && val.trim()) list.push(val.trim());
        else if (val?.url) list.push(val.url);
      });
    } else if (typeof entry === "string" && entry.trim()) {
      list.push(entry.trim());
    }
  });

  return [...new Set(list)];
}

function getApprovalLabel(report) {
  const raw = String(
    report?.approval_status ||
      report?.status_persetujuan ||
      report?.status ||
      ""
  )
    .toLowerCase()
    .trim();

  if (["disetujui", "approved"].includes(raw)) return "Disetujui";
  if (["ditolak", "rejected"].includes(raw)) return "Ditolak";
  return "Menunggu";
}

export default function AdminDashboardView() {
  const navigate = useNavigate();

  const [theme, setTheme] = useState(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const [activePage, setActivePage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [dinasUsers, setDinasUsers] = useState([]);
  const [reports, setReports] = useState([]);

  const [selectedDinas, setSelectedDinas] = useState({});
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [staffForm, setStaffForm] = useState({
    nama: "",
    email: "",
    password: "",
    telepon: "",
    alamat: "",
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Abaikan error penyimpanan lokal
    }

    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("theme-dark", theme === "dark");
    document.documentElement.classList.toggle("theme-light", theme === "light");
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const loadData = useCallback(() => {
    setLoading(true);
    setError("");

    try {
      const currentUser = getCurrentUser();
      if (!currentUser || normalizeRole(currentUser.role) !== "admin") {
        setUser(null);
        navigate("/admin/login", { replace: true });
        return;
      }

      setUser(currentUser);

      const allComplaints = getAllComplaints();
      const allDinas = getDinasUsers();
      const allReports = getAllWorkReports();

      setComplaints(Array.isArray(allComplaints) ? allComplaints : []);
      setDinasUsers(Array.isArray(allDinas) ? allDinas : []);
      setReports(Array.isArray(allReports) ? allReports : []);

      setSelectedDinas((prev) => {
        const next = { ...prev };
        (allComplaints || []).forEach((item) => {
          const cid = getComplaintId(item);
          if (cid !== null && item.dinas_id && !next[cid]) {
            next[cid] = item.dinas_id;
          }
        });
        return next;
      });
    } catch (err) {
      setError(err?.message || "Gagal memuat data admin.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadData();

    const handleSync = () => loadData();
    window.addEventListener("storage", handleSync);
    window.addEventListener("sipengmas-data-change", handleSync);

    return () => {
      window.removeEventListener("storage", handleSync);
      window.removeEventListener("sipengmas-data-change", handleSync);
    };
  }, [loadData]);

  const selectedComplaint = useMemo(
    () =>
      selectedComplaintId === null
        ? null
        : complaints.find(
            (item) =>
              String(getComplaintId(item)) === String(selectedComplaintId)
          ) || null,
    [complaints, selectedComplaintId]
  );

  useEffect(() => {
    if (!selectedComplaint) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedComplaintId(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedComplaint]);

  const stats = useMemo(() => {
    const countBy = (statuses) =>
      complaints.filter((item) =>
        statuses.includes(String(item.status || "").toLowerCase().trim())
      ).length;

    const pendingReports = reports.filter(
      (r) => getApprovalLabel(r) === "Menunggu"
    ).length;

    return {
      total: complaints.length,
      menunggu: countBy(["menunggu", "baru"]),
      ditugaskan: countBy(["ditugaskan", "assigned"]),
      diproses: countBy(["diproses", "dalam proses", "menunggu persetujuan"]),
      selesai: countBy(["selesai", "completed", "approved", "disetujui"]),
      pendingReports,
      totalDinas: dinasUsers.length,
    };
  }, [complaints, reports, dinasUsers]);

  const filteredComplaints = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return complaints.filter((item) => {
      const currentStatus = String(item.status || "").toLowerCase().trim();
      const matchesStatus =
        statusFilter === "semua" || currentStatus === statusFilter;

      if (!matchesStatus) return false;
      if (!keyword) return true;

      const haystack = [
        getComplaintTitle(item),
        getComplaintDescription(item),
        item.nama_pelapor,
        item.kategori,
        item.lokasi,
        item.nama_dinas,
        item.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [complaints, search, statusFilter]);

  const handleAssign = (complaintId) => {
    setError("");
    setSuccess("");

    const dinasId = selectedDinas[complaintId];
    if (!dinasId) {
      setError("Pilih akun Dinas terlebih dahulu sebelum menugaskan.");
      return;
    }

    try {
      assignComplaintToDinas(complaintId, dinasId);
      setSuccess("Pengaduan berhasil ditugaskan ke Dinas.");
      loadData();
    } catch (err) {
      setError(err?.message || "Gagal menugaskan pengaduan.");
    }
  };

  const handleUnassign = (complaintId) => {
    setError("");
    setSuccess("");

    try {
      unassignComplaint(complaintId);
      setSelectedDinas((prev) => ({ ...prev, [complaintId]: "" }));
      setSuccess("Penugasan Dinas dibatalkan. Status kembali Menunggu.");
      loadData();
    } catch (err) {
      setError(err?.message || "Gagal membatalkan penugasan.");
    }
  };

  const handleDeleteComplaint = (complaintId) => {
    setError("");
    setSuccess("");

    if (!complaintId) {
      setError("ID pengaduan tidak valid.");
      return;
    }

    const confirmed = window.confirm(
      "Yakin ingin menghapus pengaduan ini? Tindakan ini tidak dapat dibatalkan."
    );
    if (!confirmed) return;

    try {
      deleteComplaint(complaintId);

      setSelectedDinas((prev) => {
        const next = { ...prev };
        delete next[complaintId];
        return next;
      });

      if (String(selectedComplaintId) === String(complaintId)) {
        setSelectedComplaintId(null);
      }

      setSuccess("Pengaduan berhasil dihapus.");
      loadData();
    } catch (err) {
      setError(err?.message || "Gagal menghapus pengaduan.");
    }
  };

  const handleApproveReport = (reportId) => {
    setError("");
    setSuccess("");

    try {
      approveWorkReport(reportId);
      setSuccess(
        "Laporan pekerjaan disetujui. Status pengaduan otomatis menjadi Selesai."
      );
      loadData();
    } catch (err) {
      setError(err?.message || "Gagal menyetujui laporan.");
    }
  };

  const handleRejectReport = (reportId) => {
    setError("");
    setSuccess("");

    const reason = window.prompt(
      "Masukkan catatan atau alasan penolakan laporan pekerjaan:"
    );
    if (reason === null) return;

    try {
      rejectWorkReport(reportId, reason.trim());
      setSuccess(
        "Laporan ditolak. Status pengaduan dikembalikan menjadi Diproses."
      );
      loadData();
    } catch (err) {
      setError(err?.message || "Gagal menolak laporan.");
    }
  };

  const handleDeleteReport = (reportId) => {
    setError("");
    setSuccess("");

    if (!reportId) {
      setError("ID laporan pekerjaan tidak valid.");
      return;
    }

    const confirmed = window.confirm(
      "Yakin ingin menghapus laporan pekerjaan ini? Tindakan ini tidak dapat dibatalkan."
    );
    if (!confirmed) return;

    try {
      deleteWorkReport(reportId);
      setSuccess(
        "Laporan pekerjaan berhasil dihapus. Status pengaduan terkait dikembalikan ke Diproses jika sebelumnya Menunggu Persetujuan."
      );
      loadData();
    } catch (err) {
      setError(err?.message || "Gagal menghapus laporan pekerjaan.");
    }
  };

  const handleCreateStaff = (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !staffForm.nama.trim() ||
      !staffForm.email.trim() ||
      !staffForm.password.trim()
    ) {
      setError("Nama, email, dan password petugas Dinas wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      createStaffUser({
        nama: staffForm.nama.trim(),
        email: staffForm.email.trim(),
        password: staffForm.password,
        telepon: staffForm.telepon.trim(),
        alamat: staffForm.alamat.trim(),
      });

      setStaffForm({
        nama: "",
        email: "",
        password: "",
        telepon: "",
        alamat: "",
      });
      setSuccess("Akun Petugas Dinas baru berhasil dibuat.");
      loadData();
    } catch (err) {
      setError(err?.message || "Gagal membuat akun Dinas.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetDemo = () => {
    if (
      !window.confirm(
        "Reset seluruh data demo pengaduan, laporan, dan akun ke kondisi awal?"
      )
    ) {
      return;
    }
    resetDemoData();
    setSelectedDinas({});
    setSelectedComplaintId(null);
    setSuccess("Data demo berhasil direset ke kondisi awal.");
    loadData();
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/admin/login", { replace: true });
  };

  const openPage = (pageId) => {
    setActivePage(pageId);
    setError("");
    setSuccess("");
  };

  const openComplaintDetail = (item) => {
    setSelectedComplaintId(getComplaintId(item));
  };

  const closeComplaintDetail = () => setSelectedComplaintId(null);

  const renderDetailModal = () => {
    if (!selectedComplaint) return null;

    const complaintId = getComplaintId(selectedComplaint);
    const attachments = getComplaintAttachments(selectedComplaint);
    const currentDinasValue =
      selectedDinas[complaintId] ?? selectedComplaint.dinas_id ?? "";

    return (
      <div
        className={`admin-dash__modal-backdrop ${
          theme === "dark" ? "theme-dark" : "theme-light"
        }`}
        data-theme={theme}
        role="dialog"
        aria-modal="true"
        aria-labelledby="complaint-detail-title"
        onClick={closeComplaintDetail}
      >
        <div
          className="admin-dash__modal"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="admin-dash__modal-head">
            <div>
              <span className="admin-dash__badge">
                {selectedComplaint.status || "Menunggu"}
              </span>
              <h3
                id="complaint-detail-title"
                className="admin-dash__modal-title"
              >
                {getComplaintTitle(selectedComplaint)}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeComplaintDetail}
              aria-label="Tutup detail pengaduan"
              className="admin-dash__modal-close"
            >
              <X size={18} />
            </button>
          </div>

          <div className="admin-dash__modal-body">
            <div className="admin-dash__meta-grid">
              <div className="admin-dash__meta-item">
                <span className="admin-dash__meta-label">
                  <User size={14} /> Pelapor
                </span>
                <strong className="admin-dash__meta-value">
                  {selectedComplaint.nama_pelapor ||
                    selectedComplaint.nama ||
                    "-"}
                </strong>
              </div>

              <div className="admin-dash__meta-item">
                <span className="admin-dash__meta-label">
                  <Calendar size={14} /> Tanggal Masuk
                </span>
                <strong className="admin-dash__meta-value">
                  {formatDate(selectedComplaint.created_at)}
                </strong>
              </div>

              <div className="admin-dash__meta-item">
                <span className="admin-dash__meta-label">
                  <Tag size={14} /> Kategori
                </span>
                <strong className="admin-dash__meta-value">
                  {selectedComplaint.kategori ||
                    selectedComplaint.category ||
                    "-"}
                </strong>
              </div>

              <div className="admin-dash__meta-item">
                <span className="admin-dash__meta-label">
                  <Building2 size={14} /> Dinas Ditugaskan
                </span>
                <strong className="admin-dash__meta-value">
                  {selectedComplaint.nama_dinas || "Belum ditugaskan"}
                </strong>
              </div>

              <div className="admin-dash__meta-item admin-dash__meta-item--full">
                <span className="admin-dash__meta-label">
                  <MapPin size={14} /> Lokasi Kejadian
                </span>
                <strong className="admin-dash__meta-value">
                  {selectedComplaint.lokasi ||
                    selectedComplaint.location ||
                    "-"}
                </strong>
              </div>
            </div>

            <div className="admin-dash__detail-section">
              <div className="admin-dash__meta-label">
                <FileText size={14} /> Uraian / Deskripsi Pengaduan
              </div>
              <p className="admin-dash__detail-desc">
                {getComplaintDescription(selectedComplaint)}
              </p>
            </div>

            {attachments.length > 0 && (
              <div className="admin-dash__detail-section">
                <div className="admin-dash__meta-label">
                  <ImageIcon size={14} /> Lampiran / Foto Bukti
                </div>
                <div className="admin-dash__attachments">
                  {attachments.map((src, i) => (
                    <a
                      key={`${src}-${i}`}
                      href={src}
                      target="_blank"
                      rel="noreferrer"
                      className="admin-dash__attachment-link"
                    >
                      <img
                        src={src}
                        alt={`Lampiran pengaduan ${i + 1}`}
                        className="admin-dash__attachment-img"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="admin-dash__detail-section">
              <div className="admin-dash__meta-label">
                <Building2 size={14} /> Penugasan Dinas
              </div>
              <div className="admin-dash__action-group">
                <select
                  value={currentDinasValue}
                  onChange={(e) =>
                    setSelectedDinas((prev) => ({
                      ...prev,
                      [complaintId]: e.target.value,
                    }))
                  }
                  className="admin-dash__select"
                >
                  <option value="">-- Pilih Dinas --</option>
                  {dinasUsers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nama || d.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => handleAssign(complaintId)}
                  className="admin-dash__btn admin-dash__btn--primary"
                >
                  Tugaskan
                </button>

                {selectedComplaint.dinas_id && (
                  <button
                    type="button"
                    onClick={() => handleUnassign(complaintId)}
                    className="admin-dash__btn admin-dash__btn--cancel"
                  >
                    Batalkan
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDeleteComplaint(complaintId)}
                  className="admin-dash__btn admin-dash__btn--danger-outline"
                >
                  <Trash2 size={14} /> Hapus
                </button>
              </div>
            </div>
          </div>

          <div className="admin-dash__modal-foot">
            <button
              type="button"
              onClick={closeComplaintDetail}
              className="admin-dash__btn admin-dash__btn--outline"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderComplaintsTable = (items) => {
    if (loading) {
      return (
        <div className="admin-dash__empty">
          <RefreshCw size={22} className="admin-dash__spinner" />
          <p>Memuat data pengaduan...</p>
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div className="admin-dash__empty">
          <p>Belum ada data pengaduan yang sesuai.</p>
        </div>
      );
    }

    return (
      <div className="admin-dash__table-wrap">
        <table className="admin-dash__table">
          <thead>
            <tr>
              <th>No</th>
              <th>Judul &amp; Lokasi</th>
              <th>Pelapor</th>
              <th>Tanggal</th>
              <th>Status</th>
              <th>Dinas Ditugaskan</th>
              <th>Aksi Penugasan</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => {
              const itemId = getComplaintId(item);

              return (
                <tr
                  key={itemId ?? idx}
                  tabIndex={0}
                  onClick={() => openComplaintDetail(item)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openComplaintDetail(item);
                    }
                  }}
                  className="admin-dash__row--clickable"
                  title="Klik baris untuk melihat detail pengaduan"
                >
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{getComplaintTitle(item)}</strong>
                    <div className="admin-dash__cell-sub">
                      {item.lokasi || item.location || "-"}
                    </div>
                  </td>
                  <td>{item.nama_pelapor || item.nama || "-"}</td>
                  <td>{formatDate(item.created_at)}</td>
                  <td>
                    <span className="admin-dash__badge">
                      {item.status || "Menunggu"}
                    </span>
                  </td>
                  <td>{item.nama_dinas || "-"}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="admin-dash__action-group">
                      <select
                        value={selectedDinas[itemId] ?? item.dinas_id ?? ""}
                        onChange={(e) =>
                          setSelectedDinas((prev) => ({
                            ...prev,
                            [itemId]: e.target.value,
                          }))
                        }
                        className="admin-dash__select admin-dash__select--compact"
                      >
                        <option value="">-- Pilih Dinas --</option>
                        {dinasUsers.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.nama || d.name}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleAssign(itemId)}
                        className="admin-dash__btn admin-dash__btn--primary"
                      >
                        Tugaskan
                      </button>

                      {item.dinas_id && (
                        <button
                          type="button"
                          onClick={() => handleUnassign(itemId)}
                          className="admin-dash__btn admin-dash__btn--cancel"
                        >
                          Batalkan
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteComplaint(itemId)}
                        className="admin-dash__btn admin-dash__btn--danger-outline"
                        title="Hapus pengaduan"
                      >
                        <Trash2 size={14} /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderReportsTable = () => {
    if (reports.length === 0) {
      return (
        <div className="admin-dash__empty">
          <p>Belum ada laporan pekerjaan dari Dinas.</p>
        </div>
      );
    }

    return (
      <div className="admin-dash__table-wrap">
        <table className="admin-dash__table">
          <thead>
            <tr>
              <th>No</th>
              <th>Pengaduan</th>
              <th>Petugas Dinas</th>
              <th>Hasil Pekerjaan</th>
              <th>Status</th>
              <th>Verifikasi</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((rep, idx) => {
              const reportId = getReportId(rep);
              const approval = getApprovalLabel(rep);
              const isPending = approval === "Menunggu";

              return (
                <tr key={reportId ?? idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <strong>{rep.complaint_title || rep.title || "-"}</strong>
                    <div className="admin-dash__cell-sub">
                      {formatDate(rep.created_at)}
                    </div>
                  </td>
                  <td>{rep.nama_dinas || "Petugas Dinas"}</td>
                  <td>{rep.hasil || rep.result || rep.description || "-"}</td>
                  <td>
                    <strong>{approval}</strong>
                  </td>
                  <td>
                    <div className="admin-dash__action-group">
                      {isPending && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApproveReport(reportId)}
                            className="admin-dash__btn admin-dash__btn--approve"
                          >
                            <CheckCircle2 size={14} /> Setujui
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRejectReport(reportId)}
                            className="admin-dash__btn admin-dash__btn--reject"
                          >
                            <XCircle size={14} /> Tolak
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteReport(reportId)}
                        className="admin-dash__btn admin-dash__btn--danger-outline"
                        title="Hapus laporan pekerjaan"
                      >
                        <Trash2 size={14} /> Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="admin-dash__stack">
      <section className="admin-dash__card">
        <h3 className="admin-dash__panel-title">Tambah Akun Petugas Dinas</h3>
        <p className="admin-dash__panel-sub">
          Akun Dinas yang dibuat akan muncul di pilihan penugasan pengaduan.
        </p>

        <form onSubmit={handleCreateStaff} className="admin-dash__form-grid">
          <input
            type="text"
            placeholder="Nama Dinas / Petugas *"
            value={staffForm.nama}
            onChange={(e) =>
              setStaffForm((prev) => ({ ...prev, nama: e.target.value }))
            }
            required
            className="admin-dash__input"
          />
          <input
            type="email"
            placeholder="Email Dinas *"
            value={staffForm.email}
            onChange={(e) =>
              setStaffForm((prev) => ({ ...prev, email: e.target.value }))
            }
            required
            className="admin-dash__input"
          />
          <input
            type="password"
            placeholder="Password *"
            value={staffForm.password}
            onChange={(e) =>
              setStaffForm((prev) => ({ ...prev, password: e.target.value }))
            }
            required
            className="admin-dash__input"
          />
          <input
            type="text"
            placeholder="No. Telepon"
            value={staffForm.telepon}
            onChange={(e) =>
              setStaffForm((prev) => ({ ...prev, telepon: e.target.value }))
            }
            className="admin-dash__input"
          />
          <input
            type="text"
            placeholder="Alamat / Bidang"
            value={staffForm.alamat}
            onChange={(e) =>
              setStaffForm((prev) => ({ ...prev, alamat: e.target.value }))
            }
            className="admin-dash__input"
          />
          <button
            type="submit"
            disabled={submitting}
            className="admin-dash__btn admin-dash__btn--submit"
          >
            <UserPlus size={16} />
            {submitting ? "Menyimpan..." : "Buat Akun Dinas"}
          </button>
        </form>
      </section>

      <section className="admin-dash__card admin-dash__reset-row">
        <div>
          <h3 className="admin-dash__panel-title">Reset Data Demo</h3>
          <p className="admin-dash__panel-sub">
            Kembalikan akun default dan kosongkan data lokal uji coba.
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetDemo}
          className="admin-dash__btn admin-dash__btn--danger-outline"
        >
          <RotateCcw size={15} /> Reset Data Demo
        </button>
      </section>
    </div>
  );

  const renderBody = () => {
    if (activePage === "laporan") {
      return (
        <section className="admin-dash__panel">
          <div className="admin-dash__panel-head">
            <div>
              <h3 className="admin-dash__panel-title">
                Verifikasi Laporan Pekerjaan Dinas
              </h3>
              <p className="admin-dash__panel-sub">
                Setujui atau tolak laporan hasil pekerjaan yang dikirim Dinas.
              </p>
            </div>
            <button
              type="button"
              onClick={loadData}
              className="admin-dash__btn admin-dash__btn--outline"
            >
              <RefreshCw size={15} /> Refresh
            </button>
          </div>
          {renderReportsTable()}
        </section>
      );
    }

    if (activePage === "pengaturan") {
      return renderSettings();
    }

    const visibleComplaints =
      activePage === "dashboard"
        ? filteredComplaints.slice(0, 8)
        : filteredComplaints;

    return (
      <div className="admin-dash__stack">
        {activePage === "dashboard" && (
          <div className="admin-dash__stats">
            <button
              type="button"
              onClick={() => setStatusFilter("semua")}
              className={`admin-dash__stat-card admin-dash__stat-card--clickable ${
                statusFilter === "semua" ? "is-active" : ""
              }`}
            >
              <div className="admin-dash__stat-head">
                <span>Total Pengaduan</span>
                <Folder size={18} className="admin-dash__stat-icon" />
              </div>
              <strong className="admin-dash__stat-value">{stats.total}</strong>
            </button>

            <button
              type="button"
              onClick={() => setStatusFilter("menunggu")}
              className={`admin-dash__stat-card admin-dash__stat-card--clickable ${
                statusFilter === "menunggu" ? "is-active" : ""
              }`}
            >
              <div className="admin-dash__stat-head">
                <span>Menunggu</span>
                <Clock size={18} className="admin-dash__stat-icon" />
              </div>
              <strong className="admin-dash__stat-value">
                {stats.menunggu}
              </strong>
            </button>

            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) =>
                  prev === "diproses" ? "ditugaskan" : "diproses"
                )
              }
              className={`admin-dash__stat-card admin-dash__stat-card--clickable ${
                ["diproses", "ditugaskan"].includes(statusFilter)
                  ? "is-active"
                  : ""
              }`}
            >
              <div className="admin-dash__stat-head">
                <span>Ditugaskan / Diproses</span>
                <ClipboardList size={18} className="admin-dash__stat-icon" />
              </div>
              <strong className="admin-dash__stat-value">
                {stats.ditugaskan + stats.diproses}
              </strong>
            </button>

            <button
              type="button"
              onClick={() => openPage("laporan")}
              className="admin-dash__stat-card admin-dash__stat-card--clickable"
            >
              <div className="admin-dash__stat-head">
                <span>Laporan Menunggu</span>
                <Users size={18} className="admin-dash__stat-icon" />
              </div>
              <strong className="admin-dash__stat-value">
                {stats.pendingReports}
              </strong>
            </button>
          </div>
        )}

        <section className="admin-dash__panel">
          <div className="admin-dash__panel-head">
            <div>
              <h3 className="admin-dash__panel-title">
                {PAGE_TITLES[activePage] || "Daftar Pengaduan Masyarakat"}
              </h3>
              <p className="admin-dash__panel-sub">
                Klik baris pengaduan untuk melihat detail lengkap, atau tugaskan
                ke akun Dinas terkait.
              </p>
            </div>

            <div className="admin-dash__toolbar">
              <div className="admin-dash__search-box">
                <Search size={15} className="admin-dash__stat-icon" />
                <input
                  type="text"
                  placeholder="Cari pengaduan..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="admin-dash__search-input"
                />
              </div>

              <button
                type="button"
                onClick={loadData}
                className="admin-dash__btn admin-dash__btn--outline"
              >
                <RefreshCw size={15} /> Refresh
              </button>
            </div>
          </div>

          {renderComplaintsTable(visibleComplaints)}
        </section>
      </div>
    );
  };

  return (
    <div
      className={`admin-dash ${
        theme === "dark" ? "theme-dark" : "theme-light"
      }`}
      data-theme={theme}
    >
      <SidebarPortal
        role="admin"
        activePage={activePage}
        onSelectPage={openPage}
        onLogout={handleLogout}
        user={user}
        theme={theme}
        pendingReportsCount={stats.pendingReports}
      />

      <div className="admin-dash__main">
        <HeaderPortal
          title={PAGE_TITLES[activePage] || "Dashboard Admin"}
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={handleLogout}
        />

        <main className="admin-dash__content">
          {error && (
            <div className="admin-dash__alert admin-dash__alert--error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="admin-dash__alert admin-dash__alert--success" role="status">
              <CheckCircle2 size={16} />
              <span>{success}</span>
            </div>
          )}

          {renderBody()}
        </main>
      </div>

      {typeof document !== "undefined" &&
        createPortal(renderDetailModal(), document.body)}
    </div>
  );
}