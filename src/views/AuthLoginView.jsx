import React, { useState } from 'react';
import LogoDepok from '../components/LogoDepok';
import { ArrowRight, UserCheck, ShieldAlert, HardHat, Check, X, Loader2 } from 'lucide-react';
import { loginUser, registerUser } from '../services/api'; // Pastikan ada registerUser di api.js

export default function AuthLoginView({ onViewChange }) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('andi@gmail.com');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('Andi Saputra');
  const [phone, setPhone] = useState('081234567890');
  const [selectedRole, setSelectedRole] = useState('user');
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setErrorMsg('');
    setSuccessMsg('');
    if (role === 'user') {
      setEmail('andi@gmail.com');
      setFullName('Andi Saputra');
    } else if (role === 'admin') {
      setEmail('admin@depok.go.id');
      setFullName('Admin Depok');
    } else if (role === 'dinas') {
      setEmail('dinas.pupr@depok.go.id');
      setFullName('Dinas PUPR');
    }
  };

  const toggleRegisterMode = (mode) => {
    setIsRegisterMode(mode);
    setErrorMsg('');
    setSuccessMsg('');
    if (mode) {
      // Reset form jika masuk ke mode pendaftaran
      setPassword('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isRegisterMode) {
        // --- PROSES REGISTRASI (PENDAFTARAN AKUN BARU) ---
        const res = await registerUser({
          nama_lengkap: fullName,
          email: email,
          no_whatsapp: phone,
          password: password,
          role: selectedRole
        });

        if (res.success) {
          setSuccessMsg('Pendaftaran berhasil! Silakan masuk dengan akun Anda.');
          setIsRegisterMode(false); // Pindahkan tampilan ke form Login
          setPassword('');
        } else {
          setErrorMsg(res.message || 'Gagal mendaftar. Silakan coba lagi.');
        }
      } else {
        // --- PROSES LOGIN ---
        const res = await loginUser(email, password, selectedRole);
        if (res.success && res.user) {
          if (res.user.role === 'user') onViewChange('user-dash');
          else if (res.user.role === 'admin') onViewChange('admin-dash');
          else if (res.user.role === 'dinas') onViewChange('dinas-dash');
        } else {
          setErrorMsg(res.message || 'Gagal masuk. Periksa email dan kata sandi.');
        }
      }
    } catch (err) {
      setErrorMsg('Terjadi kesalahan pada server. Coba beberapa saat lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #F1F5F9 0%, #E2E8F0 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        background: '#ffffff',
        borderRadius: '16px',
        width: '100%',
        maxWidth: '460px',
        padding: '2.5rem 2rem',
        boxShadow: '0 20px 25px -5px rgba(15, 23, 42, 0.1)',
        border: '1px solid #e2e8f0',
        position: 'relative',
        zIndex: 10
      }}>
        {/* Header Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem', cursor: 'pointer' }} onClick={() => onViewChange('public-home')}>
          <div style={{ display: 'inline-flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
            <LogoDepok size={52} />
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f2c59' }}>Sistem Pengaduan Masyarakat</div>
          <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '600' }}>Pemerintah Kota Depok</div>
        </div>

        <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: '#0f2c59', textAlign: 'center', marginBottom: '0.3rem' }}>
          {isRegisterMode ? 'Daftar Akun Baru' : 'Masuk ke Akun Anda'}
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b', textAlign: 'center', marginBottom: '1.5rem' }}>
          {isRegisterMode ? 'Lengkapi data Anda untuk mendaftar akun.' : 'Untuk melanjutkan, silakan login terlebih dahulu.'}
        </p>

        {/* Notifikasi Pesan Error / Sukses */}
        {errorMsg && (
          <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.25rem', textAlign: 'center' }}>
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', padding: '0.75rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.25rem', textAlign: 'center' }}>
            {successMsg}
          </div>
        )}

        {/* Demo Quick Role Selector */}
        {!isRegisterMode && (
          <div style={{ background: '#f8fafc', padding: '0.4rem', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', gap: '0.3rem', marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => handleRoleSelect('user')}
              style={{
                flex: 1, padding: '0.45rem', fontSize: '0.75rem', fontWeight: '700', borderRadius: '6px', border: 'none', cursor: 'pointer',
                background: selectedRole === 'user' ? '#0f2c59' : 'transparent',
                color: selectedRole === 'user' ? '#ffffff' : '#64748b',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem'
              }}
            >
              <UserCheck size={14} /> Masyarakat
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('admin')}
              style={{
                flex: 1, padding: '0.45rem', fontSize: '0.75rem', fontWeight: '700', borderRadius: '6px', border: 'none', cursor: 'pointer',
                background: selectedRole === 'admin' ? '#0f2c59' : 'transparent',
                color: selectedRole === 'admin' ? '#ffffff' : '#64748b',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem'
              }}
            >
              <ShieldAlert size={14} /> Admin
            </button>
            <button
              type="button"
              onClick={() => handleRoleSelect('dinas')}
              style={{
                flex: 1, padding: '0.45rem', fontSize: '0.75rem', fontWeight: '700', borderRadius: '6px', border: 'none', cursor: 'pointer',
                background: selectedRole === 'dinas' ? '#0f2c59' : 'transparent',
                color: selectedRole === 'dinas' ? '#ffffff' : '#64748b',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem'
              }}
            >
              <HardHat size={14} /> Dinas PUPR
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {isRegisterMode && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.4rem' }}>
                Nama Lengkap *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Masukkan nama lengkap sesuai KTP"
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                required
              />
            </div>
          )}

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.4rem' }}>
              Email / Nomor Telepon *
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Masukkan email atau nomor telepon"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
              required
            />
          </div>

          {isRegisterMode && (
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.4rem' }}>
                Nomor WhatsApp *
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                required
              />
            </div>
          )}

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.4rem' }}>
              Password *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
              required
            />
          </div>

          {!isRegisterMode && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', fontSize: '0.825rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#475569', cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked /> Ingat saya
              </label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                style={{ color: '#2563eb', fontWeight: '600', border: 'none', background: 'none', cursor: 'pointer' }}
              >
                Lupa password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ width: '100%', padding: '0.85rem', background: '#0f2c59', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '1rem', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', opacity: loading ? 0.7 : 1 }}
          >
            {loading ? (
              <span>Memproses...</span>
            ) : (
              <>
                {isRegisterMode ? 'Daftar Sekarang' : 'Masuk'} <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', color: '#64748b' }}>
          {isRegisterMode ? (
            <>Sudah punya akun? <button type="button" onClick={() => toggleRegisterMode(false)} style={{ color: '#2563eb', fontWeight: '700', border: 'none', background: 'none', cursor: 'pointer' }}>Masuk di sini</button></>
          ) : (
            <>Belum punya akun? <button type="button" onClick={() => toggleRegisterMode(true)} style={{ color: '#2563eb', fontWeight: '700', border: 'none', background: 'none', cursor: 'pointer' }}>Daftar di sini</button></>
          )}
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotModalOpen && (
        <div className="modal-overlay" onClick={() => setForgotModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Reset Password</h3>
              <button className="modal-close-btn" onClick={() => setForgotModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              {resetSent ? (
                <div style={{ textAlign: 'center', padding: '1rem' }}>
                  <Check size={32} style={{ color: '#059669', marginBottom: '0.5rem' }} />
                  <div style={{ fontWeight: '700', color: '#0f2c59' }}>Link Reset Terkirim!</div>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.2rem' }}>Instruksi pemulihan password telah dikirimkan ke {email}.</p>
                  <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setForgotModalOpen(false)}>Tutup</button>
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); setResetSent(true); }}>
                  <label className="form-label">Email Terdaftar</label>
                  <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Kirim Link Reset</button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}