import React, { useState } from 'react';
import SidebarPortal from '../components/SidebarPortal';
import HeaderPortal from '../components/HeaderPortal';
import OpenStreetMapPicker from '../components/OpenStreetMapPicker';
import { ArrowLeft, User, Mail, MapPin, CheckCircle2, ZoomIn, X, FileText, Download, ExternalLink } from 'lucide-react';

export default function UserComplaintDetailView({ onViewChange }) {
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [isPdfFile, setIsPdfFile] = useState(false); // Toggle demo gambar vs PDF

  const timelineData = [
    { date: '12 Jun 2025 10:34', title: 'Laporan diterima oleh sistem', role: '(Admin)', active: false },
    { date: '12 Jun 2025 11:05', title: 'Diverifikasi oleh admin', role: '(Admin)', active: false },
    { date: '12 Jun 2025 14:30', title: 'Diteruskan ke Dinas PUPR', role: '(Dinas PUPR)', active: false },
    { date: '13 Jun 2025 09:15', title: 'Dalam proses penanganan', role: '(Dinas PUPR)', active: true },
    { date: '15 Jun 2025 16:45', title: 'Pekerjaan perbaikan selesai', role: '(Dinas PUPR)', active: false },
    { date: '16 Jun 2025 10:00', title: 'Pengaduan selesai', role: '(Admin)', active: false }
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      <SidebarPortal role="user" activeItem="pengaduan-saya" onItemClick={(id) => {
        if (id === 'beranda') onViewChange('user-dash');
        if (id === 'buat-pengaduan') onViewChange('create-wizard');
        if (id === 'profil') alert('Halaman Profil Andi Saputra');
      }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <HeaderPortal userAvatar="AS" userName="Andi Saputra" userRole="Masyarakat" showCreateBtn={false} onViewChange={onViewChange} />

        <main style={{ padding: '2rem' }}>
          <button
            onClick={() => onViewChange('user-dash')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', border: 'none', background: 'none', color: '#64748b', fontWeight: '600', fontSize: '0.875rem', cursor: 'pointer', marginBottom: '0.75rem' }}
          >
            <ArrowLeft size={16} /> Kembali
          </button>

          <h1 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f2c59', marginBottom: '1.5rem' }}>
            Detail Pengaduan
          </h1>

          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 0.9fr', gap: '1.5rem' }}>
            {/* Left Main Card */}
            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.75rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0f2c59' }}>
                  Jalan rusak di Jl. Melati
                </h2>
                <span className="badge badge-warning">Dalam Proses</span>
              </div>

              <div style={{ fontSize: '0.775rem', color: '#64748b', marginBottom: '1rem' }}>
                #UP-20250612-001 • 12 Jun 2025 10:34
              </div>

              <p style={{ fontSize: '0.925rem', color: '#334155', lineHeight: '1.6', marginBottom: '1.25rem' }}>
                Terdapat jalan berlubang di Jl. Melati, tepatnya di depan SMP 3. Kondisi ini cukup membahayakan pengguna jalan, terutama saat hujan.
              </p>

              {/* Berkas Lampiran (Gambar atau PDF) */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: '700', color: '#0f2c59' }}>
                    Lampiran Bukti (Gambar / Dokumen PDF):
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPdfFile(!isPdfFile)}
                    style={{ fontSize: '0.75rem', color: '#2563eb', fontWeight: '700', border: 'none', background: 'none', cursor: 'pointer' }}
                  >
                    [Uji Tampilan: {isPdfFile ? 'PDF Mode' : 'Gambar Mode'}]
                  </button>
                </div>

                {!isPdfFile ? (
                  /* Mode Gambar Lightbox */
                  <div
                    onClick={() => setPhotoModalOpen(true)}
                    style={{ width: '100%', height: '220px', borderRadius: '10px', background: '#cbd5e1', overflow: 'hidden', position: 'relative', cursor: 'pointer' }}
                  >
                    <svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice">
                      <rect width="400" height="220" fill="#475569" />
                      <path d="M0 160 L400 120 L400 220 L0 220 Z" fill="#334155" />
                      <ellipse cx="200" cy="165" rx="55" ry="25" fill="#1e293b" />
                      <ellipse cx="200" cy="165" rx="45" ry="18" fill="#0f172a" />
                      <text x="200" y="170" fill="#cbd5e1" fontSize="12" textAnchor="middle" fontWeight="bold">Foto Kerusakan Jalan (Klik Untuk Perbesar)</text>
                    </svg>
                    <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'rgba(0,0,0,0.6)', color: '#ffffff', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <ZoomIn size={14} /> Klik Perbesar
                    </div>
                  </div>
                ) : (
                  /* Mode Dokumen PDF Viewer */
                  <div style={{
                    border: '1.5px solid #cbd5e1',
                    borderRadius: '10px',
                    padding: '1.25rem',
                    background: '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FileText size={24} />
                      </div>
                      <div>
                        <div style={{ fontWeight: '800', color: '#0f2c59', fontSize: '0.9rem' }}>
                          Laporan_Resmi_Kerusakan_Jalan.pdf
                        </div>
                        <div style={{ fontSize: '0.775rem', color: '#64748b' }}>
                          Dokumen PDF Resmi • 1.2 MB
                        </div>
                      </div>
                    </div>

                    <a
                      href="#download-pdf"
                      onClick={(e) => { e.preventDefault(); alert('Membuka file PDF di tab baru...'); }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.45rem 0.9rem',
                        background: '#0F2C59',
                        color: '#ffffff',
                        borderRadius: '6px',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        textDecoration: 'none'
                      }}
                    >
                      <Download size={14} /> Unduh PDF
                    </a>
                  </div>
                )}
              </div>

              {/* Timeline Riwayat Penanganan */}
              <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0f2c59', marginBottom: '1rem' }}>
                Riwayat Penanganan
              </h3>

              <div className="tracking-timeline">
                {timelineData.map((item, idx) => (
                  <div key={idx} className={`timeline-item ${item.active ? 'active' : 'completed'}`} style={{ cursor: 'pointer' }} onClick={() => alert(`Log: ${item.title} - ${item.date}`)}>
                    <div className="timeline-node" />
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className="timeline-date">{item.date}</span>
                    </div>
                    <div className="timeline-title" style={{ fontSize: '0.9rem' }}>
                      {item.title} <span style={{ color: '#64748b', fontWeight: '400' }}>{item.role}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Informasi Pelapor & Lokasi */}
              <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0f2c59', marginBottom: '1rem' }}>
                  Informasi Pelapor
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#334155' }}>
                    <User size={16} style={{ color: '#2563eb' }} />
                    <div>
                      <div style={{ fontWeight: '700', color: '#0f2c59' }}>Andi Saputra</div>
                      <div style={{ fontSize: '0.775rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <Mail size={12} /> andi****@gmail.com
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', color: '#334155', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9' }}>
                    <MapPin size={16} style={{ color: '#2563eb', flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <div style={{ fontWeight: '700', color: '#0f2c59' }}>Lokasi Kejadian</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        Jl. Melati, Kec. Cimanggis, Kota Depok
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tampilan OpenStreetMap Terintegrasi */}
                <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid #f1f5f9' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <MapPin size={14} style={{ color: '#2563eb' }} /> Titik Koordinat OpenStreetMap:
                  </div>
                  <OpenStreetMapPicker
                    latitude={-6.3688}
                    longitude={106.8456}
                    zoom={15}
                    height="200px"
                    readOnly={true}
                  />
                </div>
              </div>

              <div style={{ background: '#eff6ff', borderRadius: '12px', border: '1px solid #dbeafe', padding: '1.25rem' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#1e40af', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} /> Tindakan Selanjutnya
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#1e3a8a', lineHeight: '1.5' }}>
                  Dinas terkait sedang melakukan pengecekan lokasi dan perencanaan perbaikan fisik di lapangan.
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Photo Lightbox Modal */}
      {photoModalOpen && (
        <div className="modal-overlay" onClick={() => setPhotoModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px', background: '#0f172a', border: 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', color: '#ffffff' }}>
              <div style={{ fontWeight: '700' }}>Foto Bukti Laporan #UP-20250612-001</div>
              <button onClick={() => setPhotoModalOpen(false)} style={{ border: 'none', background: 'none', color: '#ffffff', cursor: 'pointer' }}><X size={24} /></button>
            </div>
            <div style={{ padding: '1rem', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1e293b' }}>
              <svg width="100%" height="100%" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
                <rect width="600" height="400" fill="#334155" />
                <ellipse cx="300" cy="220" rx="120" ry="60" fill="#0f172a" />
                <text x="300" y="225" fill="#94a3b8" fontSize="18" textAnchor="middle" fontWeight="bold">Foto Beresolusi Tinggi Kerusakan Jalan</text>
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
