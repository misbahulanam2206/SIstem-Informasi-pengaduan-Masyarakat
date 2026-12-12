import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'Apakah identitas pelapor bisa dirahasiakan (Anonim)?',
      a: 'Ya, Anda memiliki opsi untuk mencentang "Laporkan Secara Anonim" saat mengisi formulir. Nama dan informasi pribadi Anda tidak akan dipublikasikan ke umum maupun ditampilkan ke pihak lain.',
    },
    {
      q: 'Berapa lama waktu yang dibutuhkan untuk menindaklanjuti pengaduan?',
      a: 'Petugas verifikator akan memeriksa laporan Anda dalam waktu maksimal 1x24 jam kerja. Setelah diverifikasi, waktu penyelesaian oleh dinas teknis bervariasi antara 2-7 hari kerja tergantung kompleksitas permasalahan di lapangan.',
    },
    {
      q: 'Bagaimana cara memantau status pengaduan yang sudah dikirim?',
      a: 'Setelah mengirim pengaduan, Anda akan menerima Nomor Tiket Pengaduan unik (contoh: ADP-2026-001). Gunakan nomor tiket tersebut di fitur "Lacak Pengaduan" pada menu atas website ini untuk melihat riwayat progres secara realtime.',
    },
    {
      q: 'Apakah pengaduan di portal ini dipungut biaya?',
      a: 'Tidak ada biaya sama sekali. Seluruh pelayanan aspirasi dan pengaduan masyarakat di portal Sistem Pengaduan Masyarakat Pemerintah Daerah adalah 100% GRATIS untuk publik.',
    },
    {
      q: 'Apa saja kategori pengaduan yang dapat dilaporkan?',
      a: 'Anda dapat melaporkan berbagai isu pelayanan publik seperti Kerusakan Jalan & Infrastruktur, Fasilitas Kesehatan & Pendidikan, Kebersihan & Lingkungan Hidup, Pelayanan Kependudukan (KTP/KK), Penerangan Jalan, hingga Ketertiban Umum.',
    },
  ];

  return (
    <section id="faq" className="section-padding flow-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Pusat Bantuan</span>
          <h2 className="section-title">Panduan & Pertanyaan Umum (FAQ)</h2>
          <p className="section-subtitle">
            Informasi penting seputar tata cara pengaduan, kerahasiaan identitas, dan standar pelayanan publik.
          </p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className={`faq-item ${isOpen ? 'open' : ''}`}>
                <button
                  className="faq-question"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
