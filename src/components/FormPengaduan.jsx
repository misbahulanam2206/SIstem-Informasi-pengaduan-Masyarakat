import React, { useState, useEffect } from "react";
import {
  Send,
  ArrowLeft,
  MessageCircle,
  MapPin,
  FileText,
  Tag,
  AlertCircle,
} from "lucide-react";

const CATEGORIES = [
  "Infrastruktur",
  "Lingkungan",
  "Kesehatan",
  "Pendidikan",
  "Keamanan",
  "Pelayanan Publik",
  "Sosial",
  "Lainnya",
];

export default function FormPengaduan({
  currentUser = null,
  initialValues = null,
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const defaultWhatsapp =
    initialValues?.no_whatsapp ||
    initialValues?.whatsapp ||
    initialValues?.no_wa ||
    initialValues?.wa ||
    currentUser?.no_whatsapp ||
    currentUser?.whatsapp ||
    currentUser?.wa ||
    currentUser?.telepon ||
    currentUser?.phone ||
    currentUser?.no_hp ||
    "";

  const [formData, setFormData] = useState({
    judul: initialValues?.judul || initialValues?.title || "",
    no_whatsapp: defaultWhatsapp,
    kategori: initialValues?.kategori || initialValues?.category || "",
    lokasi:
      initialValues?.lokasi ||
      initialValues?.location ||
      initialValues?.alamat ||
      "",
    deskripsi:
      initialValues?.deskripsi || initialValues?.description || "",
  });

  const [localError, setLocalError] = useState("");

  useEffect(() => {
    setFormData((prev) => ({
      judul:
        initialValues?.judul ?? initialValues?.title ?? prev.judul ?? "",
      no_whatsapp:
        initialValues?.no_whatsapp ||
        initialValues?.whatsapp ||
        initialValues?.no_wa ||
        initialValues?.wa ||
        currentUser?.no_whatsapp ||
        currentUser?.whatsapp ||
        currentUser?.wa ||
        currentUser?.telepon ||
        currentUser?.phone ||
        currentUser?.no_hp ||
        prev.no_whatsapp ||
        "",
      kategori:
        initialValues?.kategori ??
        initialValues?.category ??
        prev.kategori ??
        "",
      lokasi:
        initialValues?.lokasi ??
        initialValues?.location ??
        initialValues?.alamat ??
        prev.lokasi ??
        "",
      deskripsi:
        initialValues?.deskripsi ??
        initialValues?.description ??
        prev.deskripsi ??
        "",
    }));
  }, [initialValues, currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalError("");
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleanTitle = formData.judul.trim();
    const cleanWhatsapp = formData.no_whatsapp.trim();
    const cleanCategory = formData.kategori.trim();
    const cleanLocation = formData.lokasi.trim();
    const cleanDescription = formData.deskripsi.trim();

    if (
      !cleanTitle ||
      !cleanWhatsapp ||
      !cleanCategory ||
      !cleanLocation ||
      !cleanDescription
    ) {
      setLocalError(
        "Judul pengaduan, nomor WhatsApp, kategori, lokasi, dan deskripsi wajib diisi."
      );
      return;
    }

    const payload = {
      judul: cleanTitle,
      title: cleanTitle,
      no_whatsapp: cleanWhatsapp,
      whatsapp: cleanWhatsapp,
      no_wa: cleanWhatsapp,
      telepon: cleanWhatsapp,
      kategori: cleanCategory,
      category: cleanCategory,
      lokasi: cleanLocation,
      location: cleanLocation,
      alamat: cleanLocation,
      deskripsi: cleanDescription,
      description: cleanDescription,
      status: "Menunggu",
      tanggal: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    if (typeof onSubmit === "function") {
      await onSubmit(payload);
    }
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd9ea",
    borderRadius: "14px",
    padding: "24px",
    maxWidth: "850px",
    margin: "0 auto",
    boxShadow: "0 4px 16px rgba(5, 21, 41, 0.04)",
  };

  const fieldGroup = {
    marginBottom: "18px",
  };

  const fieldLabel = {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    marginBottom: "7px",
    fontSize: "13.5px",
    fontWeight: 700,
    color: "#071f3d",
  };

  const fieldInput = {
    width: "100%",
    padding: "11px 14px",
    border: "1px solid #b8cbe2",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#051529",
    background: "#ffffff",
    boxSizing: "border-box",
    outline: "none",
  };

  const primaryButton = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "11px 18px",
    background: "linear-gradient(135deg, #051529, #0d3566)",
    color: "#ffffff",
    border: "1px solid #071f3d",
    borderRadius: "8px",
    fontWeight: 700,
    cursor: "pointer",
  };

  const secondaryButton = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "10px 16px",
    background: "#ffffff",
    color: "#071f3d",
    border: "1px solid #b8cbe2",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
  };

  return (
    <section id="form-pengaduan" style={cardStyle}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "22px",
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: "23px",
              fontWeight: 800,
              color: "#071f3d",
            }}
          >
            Buat Pengaduan Baru
          </h2>
          <p style={{ margin: "4px 0 0", color: "#3b516b", fontSize: "14px" }}>
            Isi informasi pengaduan dan nomor WhatsApp aktif yang dapat dihubungi.
          </p>
        </div>

        {typeof onCancel === "function" && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            style={secondaryButton}
          >
            <ArrowLeft size={16} />
            Kembali
          </button>
        )}
      </div>

      {localError && (
        <div
          role="alert"
          style={{
            padding: "12px 14px",
            borderRadius: "8px",
            marginBottom: "18px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#fee2e2",
            color: "#991b1b",
            border: "1px solid #fecaca",
            fontSize: "13.5px",
            fontWeight: 600,
          }}
        >
          <AlertCircle size={18} />
          <span>{localError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={fieldGroup}>
          <label htmlFor="judul" style={fieldLabel}>
            <FileText size={15} />
            <span>Judul Pengaduan</span>
          </label>
          <input
            id="judul"
            type="text"
            name="judul"
            value={formData.judul}
            onChange={handleChange}
            placeholder="Contoh: Jalan rusak di lingkungan warga"
            style={fieldInput}
            required
          />
        </div>

        <div style={fieldGroup}>
          <label htmlFor="no_whatsapp" style={fieldLabel}>
            <MessageCircle size={15} />
            <span>Nomor WhatsApp</span>
          </label>
          <input
            id="no_whatsapp"
            type="tel"
            name="no_whatsapp"
            value={formData.no_whatsapp}
            onChange={handleChange}
            placeholder="Contoh: 081234567890"
            style={fieldInput}
            required
          />
        </div>

        <div style={fieldGroup}>
          <label htmlFor="kategori" style={fieldLabel}>
            <Tag size={15} />
            <span>Kategori Pengaduan</span>
          </label>
          <select
            id="kategori"
            name="kategori"
            value={formData.kategori}
            onChange={handleChange}
            style={fieldInput}
            required
          >
            <option value="">Pilih kategori pengaduan</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div style={fieldGroup}>
          <label htmlFor="lokasi" style={fieldLabel}>
            <MapPin size={15} />
            <span>Lokasi Kejadian</span>
          </label>
          <input
            id="lokasi"
            type="text"
            name="lokasi"
            value={formData.lokasi}
            onChange={handleChange}
            placeholder="Masukkan alamat atau lokasi kejadian"
            style={fieldInput}
            required
          />
        </div>

        <div style={fieldGroup}>
          <label htmlFor="deskripsi" style={fieldLabel}>
            <FileText size={15} />
            <span>Deskripsi Pengaduan</span>
          </label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            value={formData.deskripsi}
            onChange={handleChange}
            placeholder="Jelaskan permasalahan secara lengkap..."
            rows={6}
            style={{
              ...fieldInput,
              resize: "vertical",
            }}
            required
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "10px",
            marginTop: "24px",
          }}
        >
          {typeof onCancel === "function" && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              style={secondaryButton}
            >
              Batal
            </button>
          )}

          <button
            type="submit"
            disabled={submitting}
            style={{
              ...primaryButton,
              opacity: submitting ? 0.65 : 1,
            }}
          >
            <Send size={16} />
            <span>{submitting ? "Mengirim..." : "Kirim Pengaduan"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}