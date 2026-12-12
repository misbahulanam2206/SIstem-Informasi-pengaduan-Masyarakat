import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  History,
  ClipboardList,
  User,
  LogOut,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Send,
  Save,
  Menu,
  X,
  Upload,
  Paperclip,
  Trash2,
  Sun,
  Moon,
  Camera,
} from "lucide-react";
import {
  getCurrentUser,
  getDinasComplaints,
  getWorkReports,
  updateComplaint,
  createWorkReport,
  updateUserProfile,
  logoutUser,
  normalizeRole,
} from "../services/api.js";
import "./DinasDashboardView.css";

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "pengaduan", label: "Pengaduan Masyarakat", icon: FileText },
  { id: "riwayat", label: "Riwayat Pekerjaan", icon: History },
  { id: "laporan", label: "Laporan Pekerjaan", icon: ClipboardList },
  { id: "profil", label: "Profil Dinas", icon: User },
];

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB untuk keamanan localStorage demo

const EMPTY_REPORT_FORM = {
  complaintId: "",
  title: "",
  description: "",
  result: "",
  fileName: "",
  fileType: "",
  fileSize: 0,
  fileDataUrl: "",
};

const EMPTY_PROFILE_FORM = {
  name: "",
  phone: "",
  address: "",
  photo: "",
};

const getId = (item) =>
  item?.id || item?.complaint_id || item?.complaintId || "";

const getTitle = (item) =>
  item?.title || item?.judul || item?.kategori || "Pengaduan masyarakat";

const getReporter = (item) =>
  item?.nama_pelapor || item?.nama || item?.name || item?.user_name || "Pelapor";

const getAdminInstruction = (item) =>
  item?.catatan_admin ||
  item?.admin_note ||
  item?.catatan_penugasan ||
  item?.instruksi_admin ||
  item?.catatan_penolakan ||
  item?.rejection_reason ||
  "";

const getReportFile = (report) =>
  report?.file || report?.attachment || report?.lampiran || null;

const getApprovalStatus = (report) => {
  const value = String(
    report?.approval_status ||
      report?.status_persetujuan ||
      report?.approvalStatus ||
      report?.status ||
      ""
  )
    .toLowerCase()
    .trim();

  if (["approved", "disetujui"].includes(value)) return "Disetujui";
  if (["rejected", "ditolak"].includes(value)) return "Ditolak";
  return "Menunggu Persetujuan";
};

const getStatusClass = (status) => {
  const value = String(status || "").toLowerCase();
  if (value.includes("selesai") || value.includes("disetujui")) return "done";
  if (value.includes("tolak")) return "rejected";
  if (value.includes("proses")) return "process";
  return "waiting";
};

const dateLabel = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
};

const formatFileSize = (bytes = 0) => {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Gagal membaca file lampiran."));
    reader.readAsDataURL(file);
  });

export default function DinasDashboardView() {
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("sipengmas-theme") === "dark";
    } catch {
      return false;
    }
  });

  const [reportForm, setReportForm] = useState(EMPTY_REPORT_FORM);
  const [profileForm, setProfileForm] = useState(EMPTY_PROFILE_FORM);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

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

  const refreshData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const currentUser = getCurrentUser();
      if (!currentUser || normalizeRole(currentUser.role) !== "dinas") {
        setUser(null);
        navigate("/dinas/login", { replace: true });
        return;
      }

      setUser(currentUser);

      const [complaintData, reportData] = await Promise.all([
        Promise.resolve(getDinasComplaints()),
        Promise.resolve(getWorkReports()),
      ]);

      setComplaints(Array.isArray(complaintData) ? complaintData : []);
      setReports(Array.isArray(reportData) ? reportData : []);

      setProfileForm({
        name: currentUser.name || currentUser.nama || "",
        phone: currentUser.phone || currentUser.telepon || "",
        address: currentUser.address || currentUser.alamat || "",
        photo: currentUser.foto || currentUser.photo || currentUser.avatar || "",
      });
    } catch (err) {
      setError(err?.message || "Gagal memuat data petugas.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    refreshData();

    const handleChange = () => refreshData();
    window.addEventListener("sipengmas-data-change", handleChange);
    window.addEventListener("storage", handleChange);

    return () => {
      window.removeEventListener("sipengmas-data-change", handleChange);
      window.removeEventListener("storage", handleChange);
    };
  }, [refreshData]);

  const pendingCount = useMemo(
    () =>
      reports.filter((item) => getApprovalStatus(item) === "Menunggu Persetujuan")
        .length,
    [reports]
  );

  const approvedCount = useMemo(
    () =>
      reports.filter((item) => getApprovalStatus(item) === "Disetujui").length,
    [reports]
  );

  const filteredComplaints = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return complaints;

    return complaints.filter((item) =>
      [
        item.title,
        item.judul,
        item.description,
        item.deskripsi,
        item.nama_pelapor,
        item.nama,
        item.kategori,
        item.lokasi,
        item.location,
        item.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(keyword)
    );
  }, [complaints, search]);

  const selectPage = (pageId) => {
    setActivePage(pageId);
    setMobileMenu(false);
    setError("");
    setSuccess("");
  };

  const openReportForm = (complaint = null) => {
    setReportForm({
      ...EMPTY_REPORT_FORM,
      complaintId: complaint ? String(getId(complaint)) : "",
      title: complaint ? `Laporan: ${getTitle(complaint)}` : "",
      description: complaint?.description || complaint?.deskripsi || "",
    });
    setSelectedComplaint(null);
    setActivePage("laporan");
    setError("");
    setSuccess("");
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("Ukuran file maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setReportForm((old) => ({
        ...old,
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        fileSize: file.size,
        fileDataUrl: String(dataUrl || ""),
      }));
    } catch (err) {
      setError(err?.message || "Gagal memproses file.");
    }
  };

  const clearUploadedFile = () => {
    setReportForm((old) => ({
      ...old,
      fileName: "",
      fileType: "",
      fileSize: 0,
      fileDataUrl: "",
    }));
  };

  const submitReport = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!reportForm.complaintId) {
      setError("Pilih pengaduan yang ditugaskan sebelum mengirim laporan.");
      return;
    }

    if (!reportForm.title.trim()) {
      setError("Judul laporan wajib diisi.");
      return;
    }

    if (!reportForm.description.trim() || !reportForm.result.trim()) {
      setError("Deskripsi dan hasil pekerjaan wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      const filePayload = reportForm.fileDataUrl
        ? {
            name: reportForm.fileName,
            type: reportForm.fileType,
            size: reportForm.fileSize,
            dataUrl: reportForm.fileDataUrl,
          }
        : null;

      await Promise.resolve(
        createWorkReport({
          complaintId: reportForm.complaintId,
          complaint_id: reportForm.complaintId,
          title: reportForm.title.trim(),
          description: reportForm.description.trim(),
          result: reportForm.result.trim(),
          file: filePayload,
          attachment: filePayload,
          lampiran: filePayload,
          file_name: reportForm.fileName || "",
          status: "Menunggu Persetujuan",
          approval_status: "Menunggu",
          status_persetujuan: "Menunggu",
        })
      );

      setReportForm(EMPTY_REPORT_FORM);
      setSuccess("Laporan dan lampiran berhasil dikirim ke Admin.");
      setActivePage("riwayat");
      await refreshData();
    } catch (err) {
      setError(err?.message || "Gagal mengirim laporan pekerjaan.");
    } finally {
      setSaving(false);
    }
  };

  const changeComplaintStatus = async (complaint, status) => {
    const id = getId(complaint);
    if (!id) return;

    setError("");
    setSuccess("");

    try {
      await Promise.resolve(updateComplaint(id, { status }));
      setSuccess(`Status pengaduan diubah menjadi "${status}".`);
      setSelectedComplaint(null);
      await refreshData();
    } catch (err) {
      setError(err?.message || "Gagal memperbarui status pengaduan.");
    }
  };

  const handleProfilePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError("Ukuran foto profil maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setProfileForm((old) => ({
        ...old,
        photo: String(dataUrl || ""),
      }));
    } catch (err) {
      setError(err?.message || "Gagal memproses foto profil.");
    }
  };

  const saveProfile = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!profileForm.name.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    setSaving(true);

    try {
      await Promise.resolve(
        updateUserProfile({
          name: profileForm.name.trim(),
          nama: profileForm.name.trim(),
          phone: profileForm.phone.trim(),
          telepon: profileForm.phone.trim(),
          address: profileForm.address.trim(),
          alamat: profileForm.address.trim(),
          foto: profileForm.photo,
          photo: profileForm.photo,
          avatar: profileForm.photo,
        })
      );

      setSuccess("Profil Dinas berhasil diperbarui.");
      await refreshData();
    } catch (err) {
      setError(err?.message || "Gagal memperbarui profil.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    if (!window.confirm("Apakah Anda yakin ingin keluar?")) return;
    logoutUser();
    navigate("/dinas/login", { replace: true });
  };

  const displayName = user?.name || user?.nama || "Petugas Dinas";
  const displayEmail = user?.email || "-";
  const displayPhoto =
    profileForm.photo || user?.foto || user?.photo || user?.avatar || "";
  const displayInitial = (
    profileForm.name ||
    displayName ||
    displayEmail ||
    "D"
  )
    .charAt(0)
    .toUpperCase();

  const renderDashboard = () => (
    <>
      <div className="dinas-heading">
        <div>
          <span className="dinas-eyebrow">PORTAL PETUGAS DINAS</span>
          <h1>Dashboard</h1>
          <p>Selamat datang, {displayName}.</p>
        </div>
        <button type="button" className="dinas-refresh" onClick={refreshData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="dinas-stats">
        <div className="dinas-stat-card">
          <div className="dinas-stat-icon blue">
            <FileText />
          </div>
          <span>Pekerjaan Masuk</span>
          <strong>{complaints.length}</strong>
        </div>
        <div className="dinas-stat-card">
          <div className="dinas-stat-icon orange">
            <Clock />
          </div>
          <span>Menunggu Persetujuan</span>
          <strong>{pendingCount}</strong>
        </div>
        <div className="dinas-stat-card">
          <div className="dinas-stat-icon green">
            <CheckCircle2 />
          </div>
          <span>Laporan Disetujui</span>
          <strong>{approvedCount}</strong>
        </div>
        <div className="dinas-stat-card">
          <div className="dinas-stat-icon purple">
            <ClipboardList />
          </div>
          <span>Total Laporan</span>
          <strong>{reports.length}</strong>
        </div>
      </div>

      <section className="dinas-panel">
        <div className="dinas-panel-heading">
          <div>
            <h2>Laporan Pekerjaan Masuk dari Admin</h2>
            <p>Daftar tugas pengaduan yang ditugaskan Admin untuk dikerjakan.</p>
          </div>
          <button
            type="button"
            className="dinas-link-button"
            onClick={() => selectPage("pengaduan")}
          >
            Lihat semua
          </button>
        </div>

        {complaints.length === 0 ? (
          <div className="dinas-empty">
            Belum ada laporan pekerjaan masuk dari Admin.
          </div>
        ) : (
          <div className="dinas-list">
            {complaints.slice(0, 5).map((item, index) => {
              const adminNote = getAdminInstruction(item);
              return (
                <div className="dinas-list-item" key={getId(item) || index}>
                  <div className="dinas-list-symbol">
                    <FileText size={19} />
                  </div>
                  <div className="dinas-list-info">
                    <strong>{getTitle(item)}</strong>
                    <span>
                      {getReporter(item)} ·{" "}
                      {dateLabel(item.created_at || item.createdAt)}
                    </span>
                    {adminNote ? (
                      <small className="dinas-admin-note">
                        Catatan Admin: {adminNote}
                      </small>
                    ) : null}
                  </div>
                  <span className={`dinas-status ${getStatusClass(item.status)}`}>
                    {item.status || "Ditugaskan"}
                  </span>
                  <button
                    type="button"
                    className="dinas-small-button"
                    onClick={() => setSelectedComplaint(item)}
                  >
                    Kerjakan
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );

  const renderComplaints = () => (
    <>
      <div className="dinas-heading">
        <div>
          <span className="dinas-eyebrow">PEKERJAAN MASUK DARI ADMIN</span>
          <h1>Pengaduan Masyarakat</h1>
          <p>
            Kerjakan tugas yang diberikan Admin lalu unggah laporan hasil
            pekerjaan.
          </p>
        </div>
        <button type="button" className="dinas-refresh" onClick={refreshData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="dinas-search">
        <Search size={18} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari pekerjaan masuk..."
        />
      </div>

      <section className="dinas-panel">
        {filteredComplaints.length === 0 ? (
          <div className="dinas-empty">
            Tidak ada pekerjaan masuk yang ditemukan.
          </div>
        ) : (
          <div className="dinas-list">
            {filteredComplaints.map((item, index) => {
              const adminNote = getAdminInstruction(item);
              return (
                <div className="dinas-list-item" key={getId(item) || index}>
                  <div className="dinas-list-symbol">
                    <FileText size={19} />
                  </div>
                  <div className="dinas-list-info">
                    <strong>{getTitle(item)}</strong>
                    <span>
                      {getReporter(item)} ·{" "}
                      {dateLabel(item.created_at || item.createdAt)}
                    </span>
                    <small>
                      {item.description ||
                        item.deskripsi ||
                        "Tidak ada deskripsi."}
                    </small>
                    {adminNote ? (
                      <small className="dinas-admin-note">
                        Arahan/Catatan Admin: {adminNote}
                      </small>
                    ) : null}
                  </div>
                  <span className={`dinas-status ${getStatusClass(item.status)}`}>
                    {item.status || "Ditugaskan"}
                  </span>
                  <button
                    type="button"
                    className="dinas-small-button"
                    onClick={() => openReportForm(item)}
                  >
                    Upload Laporan
                  </button>
                  <button
                    type="button"
                    className="dinas-small-button"
                    onClick={() => setSelectedComplaint(item)}
                  >
                    Detail
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );

  const renderHistory = () => (
    <>
      <div className="dinas-heading">
        <div>
          <span className="dinas-eyebrow">ARSIP PEKERJAAN</span>
          <h1>Riwayat Pekerjaan</h1>
          <p>Riwayat laporan pekerjaan dan file lampiran yang dikirim Dinas.</p>
        </div>
        <button type="button" className="dinas-refresh" onClick={refreshData}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <section className="dinas-panel">
        {reports.length === 0 ? (
          <div className="dinas-empty">Belum ada riwayat laporan pekerjaan.</div>
        ) : (
          <div className="dinas-list">
            {reports.map((item, index) => {
              const approval = getApprovalStatus(item);
              const fileObj = getReportFile(item);
              const fileName =
                fileObj?.name || item?.file_name || item?.fileName || "";
              const fileUrl = fileObj?.dataUrl || fileObj?.url || "";

              return (
                <article className="dinas-history-card" key={item.id || index}>
                  <div className="dinas-history-top">
                    <div className="dinas-list-symbol">
                      <History size={19} />
                    </div>
                    <div className="dinas-list-info">
                      <strong>
                        {item.title || item.judul || "Laporan pekerjaan"}
                      </strong>
                      <span>
                        Dikirim {dateLabel(item.created_at || item.createdAt)}
                      </span>
                    </div>
                    <span className={`dinas-status ${getStatusClass(approval)}`}>
                      {approval}
                    </span>
                  </div>
                  <p>
                    {item.result ||
                      item.hasil ||
                      item.hasil_pengerjaan ||
                      item.description ||
                      "-"}
                  </p>
                  {fileName ? (
                    <div className="dinas-attachment-info">
                      <Paperclip size={15} />
                      {fileUrl ? (
                        <a
                          href={fileUrl}
                          download={fileName}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {fileName}
                        </a>
                      ) : (
                        <span>{fileName}</span>
                      )}
                    </div>
                  ) : null}
                  {item.admin_note ||
                  item.catatan_admin ||
                  item.rejection_reason ||
                  item.catatan_penolakan ? (
                    <div className="dinas-admin-note">
                      <strong>Catatan Admin:</strong>{" "}
                      {item.admin_note ||
                        item.catatan_admin ||
                        item.rejection_reason ||
                        item.catatan_penolakan}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );

  const renderReports = () => (
    <>
      <div className="dinas-heading">
        <div>
          <span className="dinas-eyebrow">PELAPORAN HASIL KERJA</span>
          <h1>Laporan Pekerjaan</h1>
          <p>
            Kerjakan tugas dari Admin, unggah file bukti pekerjaan, lalu kirim
            untuk diverifikasi.
          </p>
        </div>
      </div>

      <section className="dinas-panel dinas-form-panel">
        <form onSubmit={submitReport} className="dinas-form">
          <div className="dinas-form-group">
            <label htmlFor="report-complaint">Pekerjaan masuk dari Admin *</label>
            <select
              id="report-complaint"
              value={reportForm.complaintId}
              onChange={(event) => {
                const selected = complaints.find(
                  (item) => String(getId(item)) === event.target.value
                );
                setReportForm((old) => ({
                  ...old,
                  complaintId: event.target.value,
                  title: selected
                    ? `Laporan: ${getTitle(selected)}`
                    : old.title,
                  description:
                    selected?.description || selected?.deskripsi || old.description,
                }));
              }}
              required
            >
              <option value="">Pilih pengaduan yang ditugaskan Admin</option>
              {complaints.map((item, index) => (
                <option key={getId(item) || index} value={getId(item)}>
                  {getTitle(item)} ({item.status || "Ditugaskan"})
                </option>
              ))}
            </select>
          </div>

          <div className="dinas-form-group">
            <label htmlFor="report-title">Judul laporan *</label>
            <input
              id="report-title"
              value={reportForm.title}
              onChange={(event) =>
                setReportForm((old) => ({ ...old, title: event.target.value }))
              }
              placeholder="Masukkan judul laporan pekerjaan"
              required
            />
          </div>

          <div className="dinas-form-group">
            <label htmlFor="report-description">Deskripsi pekerjaan *</label>
            <textarea
              id="report-description"
              rows={4}
              value={reportForm.description}
              onChange={(event) =>
                setReportForm((old) => ({
                  ...old,
                  description: event.target.value,
                }))
              }
              placeholder="Jelaskan langkah atau pekerjaan yang telah dilakukan..."
              required
            />
          </div>

          <div className="dinas-form-group">
            <label htmlFor="report-result">Hasil pekerjaan *</label>
            <textarea
              id="report-result"
              rows={4}
              value={reportForm.result}
              onChange={(event) =>
                setReportForm((old) => ({ ...old, result: event.target.value }))
              }
              placeholder="Tuliskan hasil akhir pekerjaan..."
              required
            />
          </div>

          <div className="dinas-form-group">
            <label htmlFor="report-file">
              <Upload size={15} /> Upload File Hasil / Bukti Pekerjaan (Maks. 2
              MB)
            </label>
            <input
              id="report-file"
              type="file"
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt"
              onChange={handleFileChange}
            />

            {reportForm.fileName && (
              <div className="dinas-file-preview">
                <Paperclip size={15} />
                <span>
                  {reportForm.fileName}{" "}
                  {reportForm.fileSize
                    ? `(${formatFileSize(reportForm.fileSize)})`
                    : ""}
                </span>
                <button
                  type="button"
                  onClick={clearUploadedFile}
                  aria-label="Hapus file lampiran"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}
          </div>

          <div className="dinas-info-box">
            <AlertCircle size={18} />
            <span>
              Laporan beserta file lampiran akan dikirim ke Admin untuk
              diverifikasi. Setelah disetujui, status pengaduan menjadi
              Selesai.
            </span>
          </div>

          <button
            className="dinas-submit-button"
            type="submit"
            disabled={saving || complaints.length === 0}
          >
            <Send size={17} />
            {saving ? "Mengirim..." : "Kirim Laporan"}
          </button>
        </form>
      </section>
    </>
  );

  const renderProfile = () => (
    <>
      <div className="dinas-heading">
        <div>
          <span className="dinas-eyebrow">PENGATURAN AKUN</span>
          <h1>Profil Dinas</h1>
          <p>Perbarui informasi akun petugas dinas.</p>
        </div>
      </div>

      <section className="dinas-panel dinas-form-panel">
        <div className="dinas-profile-summary">
          <div className="dinas-avatar">
            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt={`Foto ${profileForm.name || displayName}`}
                className="dinas-brand-avatar-img"
              />
            ) : (
              displayInitial
            )}
          </div>
          <div>
            <strong>{profileForm.name || displayName}</strong>
            <span>{displayEmail}</span>
            <small>Petugas Dinas</small>
            <div style={{ marginTop: "8px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <label
                htmlFor="profile-photo-input"
                className="dinas-small-button"
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", cursor: "pointer" }}
              >
                <Camera size={14} /> Ganti Foto
              </label>
              <input
                id="profile-photo-input"
                type="file"
                accept="image/*"
                onChange={handleProfilePhotoChange}
                style={{ display: "none" }}
              />
              {profileForm.photo && (
                <button
                  type="button"
                  className="dinas-small-button"
                  onClick={() =>
                    setProfileForm((old) => ({ ...old, photo: "" }))
                  }
                >
                  Hapus Foto
                </button>
              )}
            </div>
          </div>
        </div>

        <form className="dinas-form" onSubmit={saveProfile}>
          <div className="dinas-form-group">
            <label htmlFor="profile-name">Nama lengkap</label>
            <input
              id="profile-name"
              value={profileForm.name}
              onChange={(event) =>
                setProfileForm((old) => ({ ...old, name: event.target.value }))
              }
              required
            />
          </div>
          <div className="dinas-form-group">
            <label htmlFor="profile-email">Email</label>
            <input id="profile-email" value={displayEmail} disabled />
          </div>
          <div className="dinas-form-group">
            <label htmlFor="profile-phone">Nomor telepon</label>
            <input
              id="profile-phone"
              value={profileForm.phone}
              onChange={(event) =>
                setProfileForm((old) => ({ ...old, phone: event.target.value }))
              }
              placeholder="Masukkan nomor telepon"
            />
          </div>
          <div className="dinas-form-group">
            <label htmlFor="profile-address">Alamat</label>
            <textarea
              id="profile-address"
              rows={3}
              value={profileForm.address}
              onChange={(event) =>
                setProfileForm((old) => ({
                  ...old,
                  address: event.target.value,
                }))
              }
              placeholder="Masukkan alamat"
            />
          </div>
          <button
            className="dinas-submit-button"
            type="submit"
            disabled={saving}
          >
            <Save size={17} /> {saving ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </section>
    </>
  );

  const pageContent = {
    dashboard: renderDashboard,
    pengaduan: renderComplaints,
    riwayat: renderHistory,
    laporan: renderReports,
    profil: renderProfile,
  };

  return (
    <div
      className={`dinas-layout ${darkMode ? "theme-dark" : "theme-light"}`}
      data-theme={darkMode ? "dark" : "light"}
    >
      <aside className={`dinas-sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="dinas-brand">
          <button
            type="button"
            className="dinas-brand-logo dinas-brand-profile-btn"
            onClick={() => selectPage("profil")}
            title="Buka Profil Dinas"
            aria-label="Buka Profil Dinas"
          >
            {displayPhoto ? (
              <img
                src={displayPhoto}
                alt={`Profil ${displayName}`}
                className="dinas-brand-avatar-img"
              />
            ) : (
              <span>{displayInitial}</span>
            )}
          </button>
          <div>
            <strong>SI-PENGMAS DEPOK</strong>
            <span>{displayName}</span>
          </div>
          <button
            type="button"
            className="dinas-close-menu"
            onClick={() => setMobileMenu(false)}
            aria-label="Tutup menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="dinas-menu-label">MENU UTAMA</div>
        <nav className="dinas-nav" aria-label="Navigasi Petugas Dinas">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`dinas-nav-item ${
                  activePage === item.id ? "active" : ""
                }`}
                onClick={() => selectPage(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === "pengaduan" && complaints.length > 0 && (
                  <small>{complaints.length}</small>
                )}
              </button>
            );
          })}
        </nav>

        <div className="dinas-sidebar-bottom">
          <div className="dinas-user-mini">
            <div className="dinas-user-avatar">
              {displayPhoto ? (
                <img
                  src={displayPhoto}
                  alt={`Profil ${displayName}`}
                  className="dinas-brand-avatar-img"
                />
              ) : (
                displayInitial
              )}
            </div>
            <div>
              <strong>{displayName}</strong>
              <span>{displayEmail}</span>
            </div>
          </div>
          <button
            type="button"
            className="dinas-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} /> Keluar
          </button>
        </div>
      </aside>

      {mobileMenu && (
        <button
          type="button"
          className="dinas-mobile-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Tutup navigasi"
        />
      )}

      <main className="dinas-main">
        <header className="dinas-topbar">
          <button
            type="button"
            className="dinas-menu-toggle"
            onClick={() => setMobileMenu(true)}
            aria-label="Buka menu"
          >
            <Menu size={21} />
          </button>
          <div className="dinas-topbar-title">
            <strong>Portal Pengaduan Masyarakat</strong>
            <span>Pemerintah Kota Depok</span>
          </div>
          <div className="dinas-topbar-user">
            <button
              type="button"
              className="dinas-topbar-profile"
              onClick={() => selectPage("profil")}
              title="Buka Profil Dinas"
            >
              <span>{displayName}</span>
              <div className="dinas-topbar-avatar">
                {displayPhoto ? (
                  <img
                    src={displayPhoto}
                    alt={`Profil ${displayName}`}
                    className="dinas-brand-avatar-img"
                  />
                ) : (
                  displayInitial
                )}
              </div>
            </button>
            <button
              type="button"
              className="dinas-theme-toggle"
              onClick={toggleTheme}
              aria-label={darkMode ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
              title={darkMode ? "Mode Terang" : "Mode Gelap"}
            >
              {darkMode ? <Sun size={14} /> : <Moon size={14} />}
              <span>{darkMode ? "Terang" : "Gelap"}</span>
            </button>
          </div>
        </header>

        <div className="dinas-content">
          {error && (
            <div className="dinas-alert error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Tutup pesan error"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {success && (
            <div className="dinas-alert success" role="status">
              <CheckCircle2 size={18} />
              <span>{success}</span>
              <button
                type="button"
                onClick={() => setSuccess("")}
                aria-label="Tutup pesan sukses"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="dinas-panel">
              <div className="dinas-empty">Memuat data dashboard dinas...</div>
            </div>
          ) : (
            (pageContent[activePage] || renderDashboard)()
          )}
        </div>
      </main>

      {selectedComplaint && (
        <div
          className="dinas-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedComplaint(null)}
        >
          <div
            className="dinas-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dinas-modal-header">
              <div>
                <span className="dinas-eyebrow">DETAIL TUGAS PENGADUAN</span>
                <h2>{getTitle(selectedComplaint)}</h2>
              </div>
              <button
                type="button"
                className="dinas-close-menu"
                onClick={() => setSelectedComplaint(null)}
                aria-label="Tutup detail"
              >
                <X size={20} />
              </button>
            </div>

            <div className="dinas-modal-body">
              <p>
                <strong>Pelapor:</strong> {getReporter(selectedComplaint)}
              </p>
              <p>
                <strong>Tanggal Masuk:</strong>{" "}
                {dateLabel(
                  selectedComplaint.created_at || selectedComplaint.createdAt
                )}
              </p>
              <p>
                <strong>Status Saat Ini:</strong>{" "}
                <span
                  className={`dinas-status ${getStatusClass(
                    selectedComplaint.status
                  )}`}
                >
                  {selectedComplaint.status || "Ditugaskan"}
                </span>
              </p>
              {(selectedComplaint.lokasi || selectedComplaint.location) && (
                <p>
                  <strong>Lokasi:</strong>{" "}
                  {selectedComplaint.lokasi || selectedComplaint.location}
                </p>
              )}
              <p>
                <strong>Deskripsi Pengaduan:</strong>{" "}
                {selectedComplaint.description ||
                  selectedComplaint.deskripsi ||
                  "-"}
              </p>
              {getAdminInstruction(selectedComplaint) && (
                <p className="dinas-admin-note">
                  <strong>Catatan Admin:</strong>{" "}
                  {getAdminInstruction(selectedComplaint)}
                </p>
              )}
            </div>

            <div className="dinas-modal-actions">
              <button
                type="button"
                className="dinas-small-button"
                onClick={() =>
                  changeComplaintStatus(selectedComplaint, "Diproses")
                }
              >
                Tandai Diproses
              </button>
              <button
                type="button"
                className="dinas-submit-button"
                onClick={() => openReportForm(selectedComplaint)}
              >
                <Send size={16} /> Buat Laporan Pekerjaan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 