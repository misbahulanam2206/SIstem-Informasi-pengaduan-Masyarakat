import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Shield,
  Building2,
  Users,
  Mail,
  Lock,
  LogIn,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";
import {
  loginUser,
  ensureDefaultAccounts,
  normalizeRole,
} from "./api";
import balaikotaBg from "../assets/balaikota-depok.png";

const ROLE_CONFIG = {
  admin: {
    key: "admin",
    label: "Admin",
    title: "Login Administrator",
    subtitle: "Masuk ke panel kontrol sistem SI PENGMAS.",
    dashboardPath: "/admin/dashboard",
    demoEmail: "admin@sipengmas.local",
    accentColor: "#1e3a8a",
    badgeBg: "#eff6ff",
    Icon: Shield,
  },
  dinas: {
    key: "dinas",
    label: "Dinas",
    title: "Login Petugas Dinas",
    subtitle: "Masuk untuk menangani pengaduan dan membuat laporan pekerjaan.",
    dashboardPath: "/dinas/dashboard",
    demoEmail: "dinas@sipengmas.local",
    accentColor: "#0e7490",
    badgeBg: "#ecfeff",
    Icon: Building2,
  },
  masyarakat: {
    key: "masyarakat",
    label: "Masyarakat",
    title: "Login Masyarakat",
    subtitle: "Masuk untuk membuat dan memantau status pengaduan.",
    dashboardPath: "/masyarakat/dashboard",
    demoEmail: "masyarakat@sipengmas.local",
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

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.5-1.14 2.77-2.4 3.62v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.26v3.1C3.23 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28c-.24-.72-.38-1.49-.38-2.28s.14-1.56.38-2.28V6.62H1.26A11.97 11.97 0 0 0 0 12c0 1.93.46 3.76 1.26 5.38l4.02-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.23 2.7 1.26 6.62l4.02 3.1c.95-2.85 3.6-4.97 6.72-4.97z"
      />
    </svg>
  );
}

export default function Login({ role = "masyarakat" }) {
  const navigate = useNavigate();
  const activeRoleKey = resolveRoleKey(role);
  const config = ROLE_CONFIG[activeRoleKey];
  const RoleIcon = config.Icon;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    ensureDefaultAccounts();
    setError("");
  }, [activeRoleKey]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const loggedInUser = await loginUser({
        email: email.trim(),
        password,
        role: activeRoleKey,
      });

      const userRole = resolveRoleKey(loggedInUser?.role || activeRoleKey);
      navigate(ROLE_CONFIG[userRole].dashboardPath, { replace: true });
    } catch (err) {
      setError(err?.message || "Email atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (loading || googleLoading) return;
    setError("");
    setGoogleLoading(true);

    try {
      const googleEmail =
        email.trim() ||
        (activeRoleKey === "masyarakat"
          ? "masyarakat.google@gmail.com"
          : config.demoEmail);
      const googleName =
        activeRoleKey === "admin"
          ? "Administrator Google"
          : activeRoleKey === "dinas"
          ? "Petugas Dinas Google"
          : "Pengguna Google";

      const googleUser = {
        id: `google-${activeRoleKey}-${Date.now()}`,
        nama: googleName,
        name: googleName,
        email: googleEmail,
        role: activeRoleKey,
        provider: "google",
      };

      localStorage.setItem("user", JSON.stringify(googleUser));
      localStorage.setItem("sipengmas_current_user", JSON.stringify(googleUser));
      window.dispatchEvent(new Event("sipengmas-data-change"));

      navigate(config.dashboardPath, { replace: true });
    } catch (err) {
      setError(err?.message || "Gagal masuk dengan akun Google.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const isBusy = loading || googleLoading;

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.52), rgba(15, 23, 42, 0.62)), url(${balaikotaBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        fontFamily: '"Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: "440px",
          background: "rgba(255, 255, 255, 0.96)",
          backdropFilter: "blur(8px)",
          borderRadius: "18px",
          border: "1px solid rgba(226, 232, 240, 0.9)",
          boxShadow: "0 20px 45px rgba(15, 23, 42, 0.28)",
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
                onClick={() => navigate(`/${item.key}/login`)}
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

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "14px" }}>
            <label
              htmlFor="login-email"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "6px",
              }}
            >
              Email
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
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={config.demoEmail}
                required
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  background: "#ffffff",
                  color: "#0f172a",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label
              htmlFor="login-password"
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 600,
                color: "#334155",
                marginBottom: "6px",
              }}
            >
              Password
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
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                required
                style={{
                  width: "100%",
                  padding: "10px 12px 10px 38px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  background: "#ffffff",
                  color: "#0f172a",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isBusy}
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
              cursor: isBusy ? "not-allowed" : "pointer",
              opacity: isBusy ? 0.7 : 1,
            }}
          >
            <LogIn size={17} />
            {loading ? "Memproses masuk..." : `Masuk sebagai ${config.label}`}
          </button>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isBusy}
            style={{
              width: "100%",
              marginTop: "10px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              padding: "11px 16px",
              borderRadius: "10px",
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              color: "#0f172a",
              fontSize: "14px",
              fontWeight: 600,
              cursor: isBusy ? "not-allowed" : "pointer",
              opacity: isBusy ? 0.7 : 1,
              boxShadow: "0 1px 2px rgba(15, 23, 42, 0.05)",
            }}
          >
            <GoogleIcon />
            {googleLoading
              ? "Menghubungkan ke Google..."
              : "Masuk dengan Akun Google"}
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
          Belum punya akun?{" "}
          <Link
            to={`/${activeRoleKey}/register`}
            style={{
              color: config.accentColor,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Daftar akun {config.label}
          </Link>
        </div>
      </div>
    </div>
  );
}