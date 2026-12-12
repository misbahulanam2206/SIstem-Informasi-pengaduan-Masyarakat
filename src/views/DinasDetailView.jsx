import React, { useState } from 'react';
import SidebarPortal from '../components/SidebarPortal';
import HeaderPortal from '../components/HeaderPortal';
import { ArrowLeft, Edit3, Camera, CheckCircle, RotateCcw, X, Upload } from 'lucide-react';

export default function DinasDetailView({ onViewChange }) {
  const [activeTab, setActiveTab] = useState('detail');
  const [status, setStatus] = useState('Dalam Proses');
  const [updateModalOpen, setUpdateModalOpen] = useState(false);
  const [progressNote, setProgressNote] = useState('Tim teknis Dinas PUPR sedang mengecor dan meratakan bahu jalan.');

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      <SidebarPortal role="dinas" activeItem="tugas-penanganan" onItemClick={(id) => {
        if (id === 'dashboard') onViewChange('dinas-dash');
      }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <HeaderPortal userAvatar="DP" userName="Dinas PUPR" userRole="Dinas Teknis" showCreateBtn={false} onViewChange={onViewChange} />

        <main style={{ padding: '2rem' }}>
          <button
            onClick={() => onViewChange('dinas-dash')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', border: 'none', background: 'none', color: '#64748b', fontWeight: '600', fontSize: '0.875rem', cursor: 'pointer', marginBottom: '0.75rem' }}
          >
            <ArrowLeft size={16} /> Kembali
          </button>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
            <div>
              <h1 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f2c59', margin: '0 0 0.2rem' }}>
                Jalan berlubang di Jl. Melati
              </h1>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                #UP-20250612-001 • 📍 Jl. Melati, Kec. Cimanggis, Kota Depok • 🕒 12 Jun 2025 10:34
              </div>
            </div>
            <span className={`badge ${status === 'Selesai' ? 'badge-success' : 'badge-warning'}`}>
              {status}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.8fr', gap: '1.5rem' }}>
            {/* Left Content Pane with Tabs */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              {/* Tabs */}
              <div style={{ display: 'flex', gap: '1.5rem', borderBottom: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
                <button
                  onClick={() => setActiveTab('detail')}
                  style={{
                    padding: '0.6rem 0',
                    fontSize: '0.9rem',
                    fontWeight: activeTab === 'detail' ? '800' : '600',
                    color: activeTab === 'detail' ? '#2563eb' : '#64748b',
                    border: 'none',
                    background: 'none',
                    borderBottom: activeTab === 'detail' ? '2px solid #2563eb' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  Detail Laporan
                </button>
                <button
                  onClick={() => setActiveTab('riwayat')}
                  style={{
                    padding: '0.6rem 0',
                    fontSize: '0.9rem',
                    fontWeight: activeTab === 'riwayat' ? '800' : '600',
                    color: activeTab === 'riwayat' ? '#2563eb' : '#64748b',
                    border: 'none',
                    background: 'none',
                    borderBottom: activeTab === 'riwayat' ? '2px solid #2563eb' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  Riwayat Penanganan
                </button>
                <button
                  onClick={() => setActiveTab('bukti')}
                  style={{
                    padding: '0.6rem 0',
                    fontSize: '0.9rem',
                    fontWeight: activeTab === 'bukti' ? '800' : '600',
                    color: activeTab === 'bukti' ? '#2563eb' : '#64748b',
                    border: 'none',
                    background: 'none',
                    borderBottom: activeTab === 'bukti' ? '2px solid #2563eb' : 'none',
                    cursor: 'pointer'
                  }}
                >
                  Unggah Bukti
                </button>
              </div>

              {/* Tab Content */}
              {activeTab === 'detail' && (
                <div>
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', marginBottom: '0.2rem' }}>Kategori</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: '700', color: '#0f2c59' }}>Infrastruktur</div>
                  </div>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', marginBottom: '0.2rem' }}>Deskripsi</div>
                    <div style={{ fontSize: '0.9rem', color: '#334155', lineHeight: '1.6' }}>
                      Terdapat jalan berlubang di Jl. Melati, tepatnya di depan SMP 3. Kondisi ini cukup membahayakan pengguna jalan, terutama saat hujan.
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '1rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#2563eb', marginBottom: '0.2rem' }}>Catatan Progres Terbaru Dinas PUPR:</div>
                    <div style={{ fontSize: '0.875rem', color: '#334155' }}>"{progressNote}"</div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#64748b', marginBottom: '0.4rem' }}>Foto Kerusakan</div>
                    <div style={{ width: '100%', height: '180px', borderRadius: '8px', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1', fontWeight: '700' }}>
                      Foto Kerusakan Jalan di Lapangan
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'riwayat' && (
                <div style={{ padding: '1rem 0' }}>
                  <div className="tracking-timeline">
                    <div className="timeline-item completed">
                      <div className="timeline-node" />
                      <div className="timeline-title">Laporan Diterima & Disposisi</div>
                      <div className="timeline-date">12 Jun 2025 - 10:34</div>
                    </div>
                    <div className={`timeline-item ${status === 'Selesai' ? 'completed' : 'active'}`}>
                      <div className="timeline-node" />
                      <div className="timeline-title">Tim Dinas PUPR Meluncur ke Lokasi</div>
                      <div className="timeline-date">13 Jun 2025 - 09:15</div>
                    </div>
                    {status === 'Selesai' && (
                      <div className="timeline-item completed active">
                        <div className="timeline-node" />
                        <div className="timeline-title">Penanganan Selesai 100%</div>
                        <div className="timeline-date">13 Jun 2025 - 15:00</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'bukti' && (
                <div style={{ border: '2px dashed #cbd5e1', borderRadius: '10px', padding: '2rem', textAlign: 'center', background: '#f8fafc', cursor: 'pointer' }}>
                  <Upload size={32} style={{ color: '#2563eb', marginBottom: '0.5rem' }} />
                  <div style={{ fontSize: '0.9rem', fontWeight: '700', color: '#0f2c59' }}>Unggah Foto Hasil Perbaikan</div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Format JPG, PNG (Maks 5MB)</div>
                </div>
              )}
            </div>

            {/* Right Action Panel (100% Clickable Buttons) */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', height: 'fit-content', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0f2c59', marginBottom: '1.25rem' }}>
                Aksi Dinas
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <button
                  onClick={() => setUpdateModalOpen(true)}
                  style={{ width: '100%', padding: '0.75rem', background: '#2563eb', color: '#ffffff', border: 'none', borderRadius: '8px', fontWeight: '700', fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                >
                  <Edit3 size={16} /> Update Progres
                </button>

                <button
                  onClick={() => setActiveTab('bukti')}
                  style={{ width: '100%', padding: '0.75rem', background: '#ffffff', color: '#2563eb', border: '1.5px solid #2563eb', borderRadius: '8px', fontWeight: '700', fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                >
                  <Camera size={16} /> Unggah Bukti
                </button>

                <button
                  onClick={() => {
                    setStatus('Selesai');
                    alert('Berhasil! Status pengaduan telah diperbarui menjadi SELESAI.');
                  }}
                  style={{ width: '100%', padding: '0.75rem', background: '#d1fae5', color: '#059669', border: '1.5px solid #059669', borderRadius: '8px', fontWeight: '700', fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
                >
                  <CheckCircle size={16} /> Tandai Selesai
                </button>

                <button
                  onClick={() => {
                    if (window.confirm('Apakah Anda yakin ingin mengembalikan tugas ini ke Admin Pemda?')) {
                      onViewChange('admin-dash');
                    }
                  }}
                  style={{ width: '100%', padding: '0.75rem', background: '#ffffff', color: '#dc2626', border: '1.5px solid #fca5a5', borderRadius: '8px', fontWeight: '700', fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.5rem' }}
                >
                  <RotateCcw size={16} /> Kembalikan ke Admin
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Update Progres Modal */}
      {updateModalOpen && (
        <div className="modal-overlay" onClick={() => setUpdateModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Update Catatan Progres Dinas</h3>
              <button className="modal-close-btn" onClick={() => setUpdateModalOpen(false)}><X size={20} /></button>
            </div>
            <div className="modal-body">
              <form onSubmit={(e) => { e.preventDefault(); setUpdateModalOpen(false); }}>
                <label className="form-label">Tulis Catatan Progres Penanganan</label>
                <textarea
                  rows={4}
                  className="form-textarea"
                  value={progressNote}
                  onChange={(e) => setProgressNote(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                  Simpan Catatan Progres
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
