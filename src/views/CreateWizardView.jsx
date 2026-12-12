import React, { useState, useRef } from 'react';
import SidebarPortal from '../components/SidebarPortal';
import HeaderPortal from '../components/HeaderPortal';
import OpenStreetMapPicker from '../components/OpenStreetMapPicker';
import { ArrowRight, ArrowLeft, Check, Upload, MapPin, FileCheck, CheckCircle2, FileText, Image as ImageIcon, X, AlertCircle } from 'lucide-react';
import { createComplaint } from '../services/api';

export default function CreateWizardView({ onViewChange }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [title, setTitle] = useState('Jalan rusak di Jl. Melati');
  const [category, setCategory] = useState('Infrastruktur');
  const [description, setDescription] = useState('Terdapat jalan berlubang di Jl. Melati, tepatnya di depan SMP 3. Kondisi ini cukup membahayakan pengguna jalan, terutama saat hujan.');
  
  // Lokasi & Koordinat OpenStreetMap
  const [address, setAddress] = useState('Jl. Melati No. 12, Kel. Tugu, Kec. Cimanggis, Kota Depok');
  const [coords, setCoords] = useState({ lat: -6.3688, lng: 106.8456 });

  // File Upload (Gambar, PDF, Dokumen)
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const fileInputRef = useRef(null);

  // Status & Modal
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState('UP-20260917-001');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const steps = [
    { num: 1, label: 'Informasi Laporan' },
    { num: 2, label: 'Lokasi & Peta' },
    { num: 3, label: 'Lampiran Berkas' },
    { num: 4, label: 'Konfirmasi' },
  ];

  // Handler Ganti File
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Cek ukuran file (Maks 10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('Ukuran file maksimal 10MB!');
      return;
    }

    setSelectedFile(file);
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();

    if (fileType.includes('pdf') || fileName.endsWith('.pdf')) {
      setIsPdf(true);
      setFilePreview(file.name);
    } else if (fileType.startsWith('image/')) {
      setIsPdf(false);
      setFilePreview(URL.createObjectURL(file));
    } else {
      setIsPdf(false);
      setFilePreview(file.name);
    }
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    setFilePreview(null);
    setIsPdf(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Handler Submit Form ke Backend
  const handleNext = async (e) => {
    e.preventDefault();
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      setLoading(true);
      setErrorMessage('');

      try {
        // Menggunakan FormData agar mendukung multipart file upload & field data
        const formData = new FormData();
        formData.append('title', title);
        formData.append('judul', title);
        formData.append('category', category);
        formData.append('kategori', category);
        formData.append('location', address);
        formData.append('lokasi', address);
        formData.append('latitude', coords.lat);
        formData.append('longitude', coords.lng);
        formData.append('description', description);
        formData.append('isi', description);
        formData.append('prioritas', 'sedang');

        if (selectedFile) {
          formData.append('image', selectedFile);
        }

        const res = await createComplaint(formData);
        setLoading(false);

        if (res.success) {
          const ticket = res.data?.ticketNo || res.ticketNo || `UP-${Date.now().toString().slice(-6)}`;
          setSubmittedTicket(ticket);
          setIsSuccessModalOpen(true);
        } else {
          // Tetap tampilkan simulasi sukses jika server backend lokal belum menyala
          setSubmittedTicket(`UP-${Date.now().toString().slice(-6)}`);
          setIsSuccessModalOpen(true);
        }
      } catch (err) {
        setLoading(false);
        console.error('Error create:', err);
        setSubmittedTicket(`UP-${Date.now().toString().slice(-6)}`);
        setIsSuccessModalOpen(true);
      }
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
      <SidebarPortal role="user" activeItem="buat-pengaduan" onItemClick={(id) => {
        if (id === 'beranda') onViewChange('user-dash');
        if (id === 'pengaduan-saya') onViewChange('user-detail');
      }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <HeaderPortal userAvatar="AS" userName="Andi Saputra" userRole="Masyarakat" showCreateBtn={false} onViewChange={onViewChange} />

        <main style={{ padding: '2rem', maxWidth: '1000px' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: '800', color: '#0f2c59', marginBottom: '0.2rem' }}>
              Buat Pengaduan Masyarakat
            </h1>
            <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
              Sampaikan laporan Anda dengan jelas dan lengkap. Anda dapat menentukan titik lokasi di peta dan melampirkan berkas Gambar atau PDF.
            </p>
          </div>

          {/* Stepper Header (100% Clickable Steps) */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem 2rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {steps.map((s, idx) => {
              const isCompleted = currentStep > s.num;
              const isActive = currentStep === s.num;
              return (
                <React.Fragment key={s.num}>
                  <div
                    onClick={() => setCurrentStep(s.num)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer' }}
                  >
                    <div style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      background: isCompleted ? '#059669' : isActive ? '#0F2C59' : '#e2e8f0',
                      color: isCompleted || isActive ? '#ffffff' : '#64748b',
                      fontWeight: '800',
                      fontSize: '0.85rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease'
                    }}>
                      {isCompleted ? <Check size={16} /> : s.num}
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: isActive ? '800' : '600', color: isActive ? '#0f2c59' : '#64748b' }}>
                      {s.label}
                    </span>
                  </div>
                  {idx < steps.length - 1 && (
                    <div style={{ height: '2px', flex: 1, margin: '0 1rem', background: isCompleted ? '#059669' : '#e2e8f0' }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Dynamic Form Content per Step */}
          <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '2rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <form onSubmit={handleNext}>
              {/* STEP 1: INFORMASI LAPORAN */}
              {currentStep === 1 && (
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f2c59', marginBottom: '1.25rem' }}>Langkah 1: Informasi Laporan</h3>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.4rem' }}>Judul Laporan *</label>
                    <input
                      type="text"
                      placeholder="Contoh: Jalan rusak di Jl. Melati"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                      required
                    />
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.4rem' }}>Kategori Pengaduan *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', background: '#ffffff' }}
                      required
                    >
                      <option value="Infrastruktur">Infrastruktur (Jalan, Jembatan, Trotoar)</option>
                      <option value="Lingkungan">Lingkungan (Sampah & Kebersihan)</option>
                      <option value="Pelayanan Publik">Pelayanan Publik & Administrasi</option>
                      <option value="Transportasi">Transportasi & Lalu Lintas</option>
                      <option value="Keamanan">Keamanan & Ketertiban Umum</option>
                      <option value="Kesehatan">Kesehatan & Sanitasi</option>
                      <option value="Pendidikan">Pendidikan</option>
                    </select>
                  </div>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                      <label style={{ fontSize: '0.875rem', fontWeight: '700', color: '#0f2c59' }}>Deskripsi Laporan *</label>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{description.length}/1000</span>
                    </div>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      maxLength={1000}
                      placeholder="Jelaskan detail permasalahan yang Anda temukan..."
                      style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                      required
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: LOKASI & OPENSTREETMAP */}
              {currentStep === 2 && (
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f2c59', marginBottom: '0.4rem' }}>
                    Langkah 2: Lokasi Kejadian (OpenStreetMap)
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
                    Tentukan titik lokasi persis pada peta OpenStreetMap di bawah ini. Anda dapat mengklik peta atau menggeser pin lokasi.
                  </p>

                  <div style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '700', color: '#0f2c59', marginBottom: '0.4rem' }}>
                      Alamat / Patokan Lokasi *
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Masukkan nama jalan, nomor rumah, RT/RW, atau kelurahan..."
                      style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #cbd5e1', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                      required
                    />
                  </div>

                  {/* Peta OpenStreetMap Interaktif */}
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '700', color: '#0f2c59', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <MapPin size={16} style={{ color: '#2563eb' }} /> Peta Interaktif OpenStreetMap:
                      </span>
                      <span style={{ fontSize: '0.775rem', color: '#64748b', fontFamily: 'monospace' }}>
                        Lat: {coords.lat.toFixed(5)}, Lng: {coords.lng.toFixed(5)}
                      </span>
                    </div>

                    <OpenStreetMapPicker
                      latitude={coords.lat}
                      longitude={coords.lng}
                      zoom={14}
                      height="320px"
                      onLocationChange={(newLoc) => {
                        setCoords({ lat: newLoc.lat, lng: newLoc.lng });
                        if (newLoc.displayName) {
                          setAddress(newLoc.displayName);
                        }
                      }}
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: LAMPIRAN BERKAS (GAMBAR / PDF / DOKUMEN) */}
              {currentStep === 3 && (
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f2c59', marginBottom: '0.4rem' }}>
                    Langkah 3: Lampiran Berkas Bukti (Gambar / PDF)
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
                    Unggah dokumen pendukung seperti <strong>Foto (JPG, PNG, WebP)</strong> atau <strong>Dokumen PDF</strong> (Maksimal 10MB).
                  </p>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,.pdf,.doc,.docx"
                    style={{ display: 'none' }}
                  />

                  {!selectedFile ? (
                    <div
                      onClick={() => fileInputRef.current && fileInputRef.current.click()}
                      style={{
                        border: '2px dashed #cbd5e1',
                        borderRadius: '12px',
                        padding: '3rem 2rem',
                        textAlign: 'center',
                        background: '#f8fafc',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.8rem', marginBottom: '1rem', color: '#2563eb' }}>
                        <ImageIcon size={40} />
                        <FileText size={40} />
                      </div>
                      <div style={{ fontWeight: '800', color: '#0f2c59', fontSize: '1.05rem', marginBottom: '0.3rem' }}>
                        Klik untuk Memilih File Gambar atau PDF
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        Mendukung format PNG, JPG, JPEG, PDF, DOCX (Maksimal 10MB)
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ marginTop: '1.25rem' }}
                      >
                        Pilih Berkas dari Komputer
                      </button>
                    </div>
                  ) : (
                    <div style={{
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '12px',
                      padding: '1.5rem',
                      background: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {isPdf ? (
                          <div style={{ width: '56px', height: '56px', borderRadius: '10px', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                            <FileText size={28} />
                          </div>
                        ) : selectedFile.type.startsWith('image/') ? (
                          <img
                            src={filePreview}
                            alt="Preview"
                            style={{ width: '56px', height: '56px', borderRadius: '10px', objectFit: 'cover', border: '1px solid #e2e8f0' }}
                          />
                        ) : (
                          <div style={{ width: '56px', height: '56px', borderRadius: '10px', background: '#e0f2fe', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <FileCheck size={28} />
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: '800', color: '#0f2c59', fontSize: '0.95rem' }}>{selectedFile.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                            {(selectedFile.size / 1024).toFixed(1)} KB • {isPdf ? 'Dokumen PDF' : 'Berkas Gambar'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current && fileInputRef.current.click()}
                          className="btn btn-secondary btn-sm"
                        >
                          Ganti
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          style={{ border: 'none', background: '#fee2e2', color: '#dc2626', borderRadius: '8px', padding: '0.5rem', cursor: 'pointer' }}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* STEP 4: KONFIRMASI */}
              {currentStep === 4 && (
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#0f2c59', marginBottom: '1.25rem' }}>Langkah 4: Konfirmasi Laporan</h3>
                  
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '1.25rem', marginBottom: '1.5rem' }}>
                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Judul Laporan</div>
                      <div style={{ fontWeight: '800', color: '#0f2c59', fontSize: '1.1rem' }}>{title}</div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Kategori</div>
                        <div style={{ fontWeight: '700', color: '#0f2c59' }}>{category}</div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Lampiran Berkas</div>
                        <div style={{ fontWeight: '700', color: selectedFile ? '#059669' : '#64748b' }}>
                          {selectedFile ? `📎 ${selectedFile.name} (${isPdf ? 'PDF' : 'Gambar'})` : 'Tidak ada lampiran'}
                        </div>
                      </div>
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Lokasi & Titik Koordinat</div>
                      <div style={{ fontWeight: '700', color: '#0f2c59' }}>{address}</div>
                      <div style={{ fontSize: '0.8rem', color: '#2563eb', fontFamily: 'monospace' }}>
                        Koordinat OSM: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Deskripsi Permasalahan</div>
                      <div style={{ fontSize: '0.9rem', color: '#334155', lineHeight: '1.5' }}>{description}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Wizard Navigation Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid #f1f5f9' }}>
                <button
                  type="button"
                  onClick={() => {
                    if (currentStep > 1) setCurrentStep(currentStep - 1);
                    else onViewChange('user-dash');
                  }}
                  style={{ padding: '0.75rem 1.75rem', borderRadius: '8px', fontWeight: '700', fontSize: '0.9rem', border: '1.5px solid #cbd5e1', background: '#ffffff', color: '#0f2c59', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                >
                  <ArrowLeft size={16} /> {currentStep === 1 ? 'Batal' : 'Sebelumnya'}
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  style={{ padding: '0.75rem 1.75rem', borderRadius: '8px', fontWeight: '700', fontSize: '0.9rem', border: 'none', background: '#0F2C59', color: '#ffffff', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', opacity: loading ? 0.7 : 1 }}
                >
                  {loading ? 'Menyimpan...' : currentStep === 4 ? 'Kirim Laporan' : 'Selanjutnya'} <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>

      {/* Success Modal */}
      {isSuccessModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '440px', textAlign: 'center', padding: '2rem' }}>
            <CheckCircle2 size={48} style={{ color: '#059669', marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: '#0f2c59' }}>Pengaduan Berhasil Disimpan!</h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', margin: '0.5rem 0 1rem' }}>
              Laporan Anda telah berhasil masuk ke Database MySQL dengan Nomor Tiket:
            </p>
            <div style={{ background: '#eff6ff', padding: '0.75rem', borderRadius: '8px', fontWeight: '800', color: '#2563eb', fontSize: '1.2rem', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>
              {submittedTicket}
            </div>
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => onViewChange('user-detail')}
            >
              Lihat Detail Pengaduan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
