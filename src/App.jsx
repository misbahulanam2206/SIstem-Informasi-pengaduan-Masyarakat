import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  Link,
} from "react-router-dom";

// HALAMAN PUBLIK
import PublicHomeView from "./views/PublicHomeView.jsx";
import Login from "./services/Login.jsx";
import Register from "./services/Register.jsx";

// DASHBOARD
import AdminDashboardView from "./views/AdminDashboardView.jsx";
import DinasDashboardView from "./views/DinasDashboardView.jsx";
import MasyarakatDashboardView from "./views/MasyarakatDashboardView.jsx";

// API / AUTHENTICATION
import { getCurrentUser, isLoggedIn, normalizeRole } from "./services/api";

/* =====================================================
   HELPER PATH ROLE
===================================================== */

const ROLE_ROUTES = {
  admin: {
    login: "/admin/login",
    register: "/admin/register",
    dashboard: "/admin/dashboard",
  },
  dinas: {
    login: "/dinas/login",
    register: "/dinas/register",
    dashboard: "/dinas/dashboard",
  },
  masyarakat: {
    login: "/masyarakat/login",
    register: "/masyarakat/register",
    dashboard: "/masyarakat/dashboard",
  },
};

const toValidRole = (role) => {
  const normalized = normalizeRole(role);
  return ROLE_ROUTES[normalized] ? normalized : "";
};

const getDashboardPath = (role) => {
  const valid = toValidRole(role);
  return valid ? ROLE_ROUTES[valid].dashboard : ROLE_ROUTES.masyarakat.login;
};

const getLoginPath = (role) => {
  const valid = toValidRole(role);
  return valid ? ROLE_ROUTES[valid].login : ROLE_ROUTES.masyarakat.login;
};

/* =====================================================
   MENGAMBIL USER LOGIN
===================================================== */

const getAuthenticatedUser = () => {
  try {
    if (!isLoggedIn()) return null;

    const user = getCurrentUser();
    if (!user) return null;

    const validRole = toValidRole(user.role);
    if (!validRole) return null;

    return { ...user, role: validRole };
  } catch (error) {
    console.error("Gagal mengambil data autentikasi:", error);
    return null;
  }
};

/* =====================================================
   ROUTE GUARDS
===================================================== */

function ProtectedRoute({ allowedRole, children }) {
  const location = useLocation();
  const user = getAuthenticatedUser();
  const targetRole = toValidRole(allowedRole) || "masyarakat";

  if (!user) {
    return (
      <Navigate
        to={getLoginPath(targetRole)}
        replace
        state={{ from: location }}
      />
    );
  }

  if (user.role !== targetRole) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
}

function PublicOnlyRoute({ children }) {
  const user = getAuthenticatedUser();
  const location = useLocation();

  if (user) {
    const fromPath = location.state?.from?.pathname;
    const isSameRolePath =
      typeof fromPath === "string" && fromPath.startsWith(`/${user.role}/`);

    return (
      <Navigate
        to={isSameRolePath ? fromPath : getDashboardPath(user.role)}
        replace
      />
    );
  }

  return children;
}

function DashboardRedirect() {
  const user = getAuthenticatedUser();
  if (!user) {
    return <Navigate to={ROLE_ROUTES.masyarakat.login} replace />;
  }
  return <Navigate to={getDashboardPath(user.role)} replace />;
}

/* =====================================================
   HALAMAN 404
===================================================== */

function NotFoundView() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        textAlign: "center",
        fontFamily: '"Inter", Arial, sans-serif',
        background: "#f8fafc",
      }}
    >
      <h1
        style={{
          fontSize: "72px",
          fontWeight: 800,
          color: "#dc2626",
          margin: 0,
        }}
      >
        404
      </h1>
      <h2 style={{ margin: "8px 0", color: "#0f172a" }}>
        Halaman Tidak Ditemukan
      </h2>
      <p style={{ color: "#64748b", marginBottom: "24px" }}>
        Halaman atau akses role yang kamu cari tidak tersedia.
      </p>
      <Link
        to="/"
        style={{
          padding: "12px 24px",
          background: "#1d4ed8",
          color: "#ffffff",
          textDecoration: "none",
          borderRadius: "8px",
          fontWeight: 600,
        }}
      >
        Kembali ke Beranda
      </Link>
    </div>
  );
}

/* =====================================================
   ROUTES UTAMA
===================================================== */

function AppRoutes() {
  return (
    <Routes>
      {/* HALAMAN PUBLIK */}
      <Route path="/" element={<PublicHomeView />} />

      {/* LOGIN PER ROLE */}
      <Route
        path="/admin/login"
        element={
          <PublicOnlyRoute>
            <Login key="login-admin" role="admin" />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/dinas/login"
        element={
          <PublicOnlyRoute>
            <Login key="login-dinas" role="dinas" />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/masyarakat/login"
        element={
          <PublicOnlyRoute>
            <Login key="login-masyarakat" role="masyarakat" />
          </PublicOnlyRoute>
        }
      />

      {/* REGISTER PER ROLE */}
      <Route
        path="/admin/register"
        element={
          <PublicOnlyRoute>
            <Register key="register-admin" role="admin" />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/dinas/register"
        element={
          <PublicOnlyRoute>
            <Register key="register-dinas" role="dinas" />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/masyarakat/register"
        element={
          <PublicOnlyRoute>
            <Register key="register-masyarakat" role="masyarakat" />
          </PublicOnlyRoute>
        }
      />

      {/* ALIAS LOGIN & REGISTER DEFAULT */}
      <Route
        path="/login"
        element={<Navigate to="/masyarakat/login" replace />}
      />
      <Route
        path="/register"
        element={<Navigate to="/masyarakat/register" replace />}
      />

      {/* DASHBOARD PER ROLE */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRole="admin">
            <AdminDashboardView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dinas/dashboard"
        element={
          <ProtectedRoute allowedRole="dinas">
            <DinasDashboardView />
          </ProtectedRoute>
        }
      />
      <Route
        path="/masyarakat/dashboard"
        element={
          <ProtectedRoute allowedRole="masyarakat">
            <MasyarakatDashboardView />
          </ProtectedRoute>
        }
      />

      {/* ALIAS DASHBOARD */}
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/dinas" element={<Navigate to="/dinas/dashboard" replace />} />
      <Route
        path="/masyarakat"
        element={<Navigate to="/masyarakat/dashboard" replace />}
      />

      {/* FALLBACK 404 */}
      <Route path="*" element={<NotFoundView />} />
    </Routes>
  );
}

/* =====================================================
   ROOT APP
===================================================== */

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}