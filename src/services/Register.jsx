import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  Building2,
  Users,
  User,
  Mail,
  Lock,
  Phone,
  MapPin,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import {
  registerUser,
  ensureDefaultAccounts,
  normalizeRole,
} from "./api";

const ROLE_CONFIG = {
  admin: {
    key: "admin",
    label: "Admin",
    title: "Registrasi Akun Admin",
    subtitle: "Buat akun administrator sistem pengaduan.",
    loginPath: "/admin/login",
    accentColor: "#1e3a8a",
    badgeBg: "#eff6ff",
    Icon: Shield,
  },
  dinas: {
    key: "dinas",
    label: "Dinas",
    title: "Registrasi Akun Petugas Dinas",
    subtitle: "Buat akun petugas dinas perangkat daerah terkait.",
    loginPath: "/dinas/login",
    accentColor: "#0e7490",
    badgeBg: "#ecfeff",
    Icon: Building2,
  },
  masyarakat: {
    key: "masyarakat",
    label: "Masyarakat",
    title: "Registrasi Akun Masyarakat",
    subtitle: "Daftar untuk membuat dan memantau pengaduan.",
    loginPath: "/masyarakat/login",
    accentColor: "#1d4ed8",
    badgeBg: "#eff6ff",
    Icon: Users,
  },
};

function resolveRoleKey(role) {
  const normalized = normalizeRole(role);
  return ["admin", "dinas", "masyarakat"].includes(normalized)
    ? normalized
    : "masyarakat";
}

const initialForm = {
  nama: "",
  email: "",
  telepon: "",
  alamat: "",
  instansi: "",
  password: "",
  konfirmasiPassword: "",
};

export default function Register({ role = "masyarakat" }) {
  const navigate = useNavigate();
  const activeRoleKey = resolveRoleKey(role);
  const config = ROLE_CONFIG[activeRoleKey];
  const RoleIcon = config.Icon;

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    ensureDefaultAccounts();
    setError("");
    setSuccess("");
  }, [activeRoleKey]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.nama.trim() || !form.email.trim() || !form.password) {
      setError("Nama, email, dan password wajib diisi.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    if (form.password !== form.konfirmasiPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    if (activeRoleKey === "dinas" && !form.instansi.trim()) {
      setError("Nama instansi / dinas wajib diisi untuk role Dinas.");
      return;
    }

    setLoading(true);
    try {
      const nama = form.nama.trim();
      const payload = {
        nama,
        name: nama,
        email: form.email.trim(),
        telepon: form.telepon.trim(),
        phone: form.telepon.trim(),
        alamat: form.alamat.trim(),
        address: form.alamat.trim(),
        instansi: form.instansi.trim(),
        password: form.password,
        role: activeRoleKey,
      };

      await registerUser(payload);

      // Pastikan role akun yang tersimpan di localStorage sesuai role yang dipilih
      const storageKey = "sipengmas_demo_users";
      const storedUsers = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const updatedUsers = storedUsers.map((u) =>
        String(u.email).toLowerCase() === payload.email.toLowerCase()
          ? {
              ...u,
              role: activeRoleKey,
              instansi: payload.instansi || u.instansi || "",
            }
          : u
      );
      localStorage.setItem(storageKey, JSON.stringify(updatedUsers));

      setSuccess(
        `Akun ${config.label} berhasil dibuat. Mengalihkan ke halaman login...`
      );
      setForm(initialForm);

      setTimeout(() => {
        navigate(config.loginPath, { replace: true });
      }, 900);
    } catch (err) {
      setError(err?.message || "Gagal mendaftarkan akun.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background: "#f1f5f9",
        fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "480px",
          background: "#ffffff",
          borderRadius: "18px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 10px 25px rgba(15, 23, 42, 0.06)",
          padding: "28px",
        }}
      >
        <div style={{ marginBottom: "18px" }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "#64748b",
              fontSize: "13px",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            <ArrowLeft size={15} />
            Kembali ke Beranda
          </Link>
        </div>

        {/* Switcher 3 Role */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "6px",
            background: "#f1f5f9",
            padding: "4px",
            borderRadius: "12px",
            marginBottom: "22px",
          }}
        >
          {Object.values(ROLE_CONFIG).map((item) => {
            const isActive = item.key === activeRoleKey;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(`/${item.key}/register`)}
                style={{
                  padding: "8px 10px",
                  border: 0,
                  borderRadius: "9px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  background: isActive ? "#ffffff" : "transparent",
                  color: isActive ? item.accentColor : "#64748b",
                  boxShadow: isActive
                    ? "0 1px 3px rgba(15, 23, 42, 0.1)"
                    : "none",
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Header Role */}
        <div style={{ marginBottom: "20px" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 10px",
              borderRadius: "999px",
              background: config.badgeBg,
              color: config.accentColor,
              fontSize: "12px",
              fontWeight: 700,
              marginBottom: "10px",
            }}
          >
            <RoleIcon size={14} />
            Role: {config.label}
          </span>
          <h1 style={{ margin: "0 0 6px", fontSize: "22px", color: "#0f172a" }}>
            {config.title}
          </h1>
          <p style={{ margin: 0, fontSize: "13.5px", color: "#64748b" }}>
            {config.subtitle}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 14px",
              borderRadius: "10px",
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#b91c1c",
              fontSize: "13.5px",
              marginBottom: "16px",
            }}
          >
            <AlertCircle size={17} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "12px 14px",
              borderRadius: "10px",
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#15803d",
              fontSize: "13.5px",
              marginBottom: "16px",
            }}
          >
            <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "13px" }}>
            <label
              htmlFor="reg-nama"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "5px",
              }}
            >
              Nama Lengkap *
            </label>
            <div style={{ position: "relative" }}>
              <User
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                id="reg-nama"
                name="nama"
                type="text"
                value={form.nama}
                onChange={handleChange}
                placeholder="Masukkan nama lengkap"
                required
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "13px" }}>
            <label
              htmlFor="reg-email"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "5px",
              }}
            >
              Email *
            </label>
            <div style={{ position: "relative" }}>
              <Mail
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                id="reg-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="nama@email.com"
                required
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          {activeRoleKey === "dinas" && (
            <div style={{ marginBottom: "13px" }}>
              <label
                htmlFor="reg-instansi"
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#334155",
                  marginBottom: "5px",
                }}
              >
                Nama Dinas / Instansi *
              </label>
              <div style={{ position: "relative" }}>
                <Building2
                  size={16}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#94a3b8",
                  }}
                />
                <input
                  id="reg-instansi"
                  name="instansi"
                  type="text"
                  value={form.instansi}
                  onChange={handleChange}
                  placeholder="Contoh: Dinas Pekerjaan Umum dan Penataan Ruang"
                  required
                  style={{
                    width: "100%",
                    padding: "10px 12px 10px 38px",
                    borderRadius: "10px",
                    border: "1px solid #cbd5e1",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>
          )}

          <div style={{ marginBottom: "13px" }}>
            <label
              htmlFor="reg-telepon"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "5px",
              }}
            >
              Nomor Telepon
            </label>
            <div style={{ position: "relative" }}>
              <Phone
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                id="reg-telepon"
                name="telepon"
                type="tel"
                value={form.telepon}
                onChange={handleChange}
                placeholder="08xxxxxxxxxx"
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "13px" }}>
            <label
              htmlFor="reg-alamat"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "5px",
              }}
            >
              Alamat
            </label>
            <div style={{ position: "relative" }}>
              <MapPin
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                id="reg-alamat"
                name="alamat"
                type="text"
                value={form.alamat}
                onChange={handleChange}
                placeholder="Alamat domisili / kantor"
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "13px" }}>
            <label
              htmlFor="reg-password"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "5px",
              }}
            >
              Password *
            </label>
            <div style={{ position: "relative" }}>
              <Lock
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                id="reg-password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Minimal 6 karakter"
                required
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "18px" }}>
            <label
              htmlFor="reg-konfirmasi"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "5px",
              }}
            >
              Konfirmasi Password *
            </label>
            <div style={{ position: "relative" }}>
              <Lock
                size={16}
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#94a3b8",
                }}
              />
              <input
                id="reg-konfirmasi"
                name="konfirmasiPassword"
                type="password"
                value={form.konfirmasiPassword}
                onChange={handleChange}
                placeholder="Ulangi password"
                required
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "11px 16px",
              borderRadius: "10px",
              border: 0,
              background: config.accentColor,
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            <UserPlus size={17} />
            {loading ? "Mendaftarkan..." : `Daftar sebagai ${config.label}`}
          </button>
        </form>

        <div
          style={{
            marginTop: "18px",
            paddingTop: "16px",
            borderTop: "1px solid #e2e8f0",
            textAlign: "center",
            fontSize: "13.5px",
            color: "#64748b",
          }}
        >
          Sudah punya akun?{" "}
          <Link
            to={config.loginPath}
            style={{
              color: config.accentColor,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Masuk ke akun {config.label}
          </Link>
        </div>
      </div>
    </div>
  );
}