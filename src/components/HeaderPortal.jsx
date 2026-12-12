import React from 'react';
import { Bell, Search, UserCircle, Sun, Moon } from 'lucide-react';
import './HeaderPortal.css';

export default function HeaderPortal({
  title = 'Dashboard',
  user = null,
  theme = 'light',
  onToggleTheme,
}) {
  const isDark = theme === 'dark';

  return (
    <header
      className={`header-portal ${isDark ? 'theme-dark' : 'theme-light'}`}
      data-theme={isDark ? 'dark' : 'light'}
    >
      <div className="header-portal-heading">
        <h2>{title}</h2>
        <p>Portal SI PENGMAS Kota Depok</p>
      </div>

      <div className="header-portal-actions">
        <div className="header-portal-search">
          <Search size={18} />
          <input
            type="search"
            placeholder="Cari informasi..."
            aria-label="Cari informasi"
          />
        </div>

        {typeof onToggleTheme === 'function' && (
          <button
            type="button"
            onClick={onToggleTheme}
            className="header-portal-theme-toggle"
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        )}

        <button
          type="button"
          className="header-portal-notification"
          aria-label="Notifikasi"
        >
          <Bell size={20} />
          <span className="notification-indicator"></span>
        </button>

        <div className="header-portal-user">
          {user?.foto ? (
            <img
              src={user.foto}
              alt="Foto profil"
              className="header-portal-avatar"
            />
          ) : (
            <UserCircle size={38} />
          )}

          <div className="header-portal-user-info">
            <strong>
              {user?.nama || 'Administrator'}
            </strong>
            <small>
              {user?.role === 'admin'
                ? 'Administrator'
                : user?.role === 'dinas'
                ? 'Petugas Dinas'
                : user?.role || 'Petugas SI PENGMAS'}
            </small>
          </div>
        </div>
      </div>
    </header>
  );
}