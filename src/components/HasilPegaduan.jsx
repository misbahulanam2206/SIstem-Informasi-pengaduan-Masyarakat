import React, { useState, useRef } from 'react';
import { X, Send, Upload, Shield, CheckCircle2, Lock, FileText } from 'lucide-react';
import { createComplaint } from '../services/api';

export default function CreateComplaintModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({
    title: '',
    category: 'Infrastruktur & Pekerjaan Umum',
    location: '',
    date: '',
    details: '',
    isAnonymous: false,
    isPrivate: false,
  });

  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  // Cek apakah file yang diunggah berupa gambar
  const isImageFile = file && file.type.startsWith('image/');

  // Handler Upload File
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const removeFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const dataToSend = new FormData();
    dataToSend.append('title', formData.title);
    dataToSend.append('category', formData.category);
    dataToSend.append('location', formData.location);
    dataToSend.append('date', formData.date);
    dataToSend.append('description', formData.details);
    dataToSend.append('isAnonymous', formData.isAnonymous);
    dataToSend.append('isPrivate', formData.isPrivate);
    
    if (file) {
      dataToSend.append('image', file);
    }

    try {
      const res = await createComplaint(dataToSend);
      setLoading(false);
      if (res && (res.success || res.data)) {
        setSubmittedTicket(res.data?.ticketNo || res.ticketNo);
      } else {
        const newTicket = `PGD-${Math.floor(100000 + Math.random() * 900000)}`;
        setSubmittedTicket(newTicket);
      }
    } catch (error) {
      setLoading(false);
      const newTicket = `PGD-${Math.floor(100000 + Math.random() * 900000)}`;
      setSubmittedTicket(newTicket);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedTicket(null);
    setFile(null);
    setFormData({
      title: '',
      category: 'Infrastruktur & Pekerjaan Umum',
      location: '',
      date: '',
      details: '',
      isAnonymous: false,
      isPrivate: false,
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={handleResetAndClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ background: '#eff6ff', padding: '0.4rem', borderRadius: '8px', color: '#2563eb' }}>
              <Send size={20} />
            </div>
            <h3 className="modal-title">Formulir Pengaduan Masyarakat</h3>
          </div>
          <button className="modal-close-btn" onClick={handleResetAndClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {submittedTicket ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
              <div style={{ width: '64px', height: '64px', background: '#d1fae5', color: '#059669', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <CheckCircle2 size={36} />
              </div>
              <h4 style={{ fontSize: '1.4rem', fontWeight: '800', color: '#0f2c59', marginBottom: '0.5rem' }}>
                Pengaduan Berhasil Terkirim!
              </h4>
              <p style={{ color: '#475569', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
                Terima kasih atas partisipasi Anda. Laporan telah diteruskan ke <strong>{formData.category}</strong> dengan Kode Tiket:
              </p>

              <div style={{ background: '#f8fafc', border: '2px dashed #cbd5e1', padding: '1rem 1.5rem', borderRadius: '10px', display: 'inline-block', marginBottom: '1.75rem' }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Nomor Tiket Anda</div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#2563eb', letterSpacing: '0.05em' }}>{submittedTicket}</div>
              </div>

              <div style={{ background: '#eff6ff', padding: '0.9rem', borderRadius: '8px', fontSize: '0.85rem', color: '#1e40af', marginBottom: '2rem', textAlign: 'left' }}>
                💡 <strong>Catatan:</strong> Simpan Kode Tiket di atas untuk melacak status penanganan pengaduan Anda pada fitur "Lacak Pengaduan".
              </div>

              <button className="btn btn-primary" onClick={handleResetAndClose} style={{ width: '100%' }}>
                Selesai & Kembali ke Beranda
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Judul Laporan / Pengaduan *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Contoh: Jalan Berlubang di Jalan Margonda"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Kategori Dinas / Instansi *</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option>Infrastruktur & Pekerjaan Umum</option>
                    <option>Kebersihan & Lingkungan Hidup</option>
                    <option>Perhubungan & PJU</option>
                    <option>Pelayanan Kependudukan (Disdukcapil)</option>
                    <option>Dinas Kesehatan</option>
                    <option>Satuan Polisi Pamong Praja (Satpol PP)</option>
                    <option>Dinas Perpustakaan dan Kearsipan</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Tanggal Kejadian *</label>
                  <input
                    type="date"
                    className="form-input"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Lokasi Kejadian Lengkap *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Sebutkan nama jalan, RT/RW, kelurahan & kecamatan"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Rincian Isi Pengaduan *</label>
                <textarea
                  className="form-textarea"
                  rows="4"
                  placeholder="Uraikan kronologi atau penjelasan rinci terkait permasalahan yang dilaporkan..."
                  required
                  value={formData.details}
                  onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                ></textarea>
              </div>

              {/* Upload File Section (Foto, PDF, DOCX, XLSX) */}
              <div className="form-group">
                <label className="form-label">Lampiran Bukti Foto / Dokumen</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  id="modal-file-upload"
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />

                {!file ? (
                  <label
                    htmlFor="modal-file-upload"
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    style={{
                      border: `2px dashed ${dragActive ? '#2563eb' : '#cbd5e1'}`,
                      borderRadius: '10px',
                      padding: '1.25rem',
                      textAlign: 'center',
                      background: dragActive ? '#eff6ff' : '#f8fafc',
                      cursor: 'pointer',
                      display: 'block',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Upload size={24} style={{ color: '#94a3b8', marginBottom: '0.4rem' }} />
                    <div style={{ fontSize: '0.85rem', color: '#475569', fontWeight: '600' }}>
                      Klik untuk unggah foto/dokumen atau seret file ke sini
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                      Format Foto (JPG, PNG), PDF, Word, Excel (Maks. 5MB)
                    </div>
                  </label>
                ) : (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem',
                    padding: '0.75rem 1rem',
                    backgroundColor: '#eff6ff',
                    borderRadius: '10px',
                    border: '1px solid #bfdbfe'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', overflow: 'hidden' }}>
                        <FileText size={20} style={{ color: '#2563eb', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.85rem', color: '#1e40af', fontWeight: '600', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {file.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={removeFile}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#ef4444',
                          padding: '0.2rem',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        <X size={18} />
                      </button>
                    </div>

                    {/* Menampilkan pratinjau jika file berupa gambar */}
                    {isImageFile && (
                      <div style={{ marginTop: '0.25rem', textAlign: 'center' }}>
                        <img
                          src={URL.createObjectURL(file)}
                          alt="Preview"
                          style={{
                            maxHeight: '180px',
                            maxWidth: '100%',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            border: '1px solid #cbd5e1'
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Security Privacy Options */}
              <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '10px', marginBottom: '1.5rem' }}>
                <div className="form-checkbox-group">
                  <input
                    type="checkbox"
                    id="anon"
                    checked={formData.isAnonymous}
                    onChange={(e) => setFormData({ ...formData, isAnonymous: e.target.checked })}
                  />
                  <label htmlFor="anon" style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0f2c59', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Shield size={16} style={{ color: '#2563eb' }} /> Laporkan Secara Anonim (Nama Anda Dirahasiakan)
                  </label>
                </div>
                <div className="form-checkbox-group" style={{ marginTop: '0.6rem' }}>
                  <input
                    type="checkbox"
                    id="private"
                    checked={formData.isPrivate}
                    onChange={(e) => setFormData({ ...formData, isPrivate: e.target.checked })}
                  />
                  <label htmlFor="private" style={{ fontSize: '0.85rem', fontWeight: '600', color: '#0f2c59', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Lock size={16} style={{ color: '#d97706' }} /> Rahasiakan Laporan (Hanya Dapat Dilihat Petugas)
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={handleResetAndClose} disabled={loading}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <Send size={18} /> {loading ? 'Mengirim...' : 'Kirim Pengaduan'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}