import React from 'react';
import { Smartphone, Eye, Network, Zap } from 'lucide-react';

export default function Features() {
  const featuresList = [
    {
      id: 1,
      icon: <Smartphone size={28} />,
      title: 'Mudah Digunakan',
      desc: 'Formulir pengaduan sederhana yang dapat diakses 24/7 dari smartphone maupun laptop. Dilengkapi opsi pengaduan anonim & rahasia.',
    },
    {
      id: 2,
      icon: <Eye size={28} />,
      title: 'Transparan',
      desc: 'Setiap perkembangan pengaduan dapat dipantau secara realtime melalui nomor tiket unik. Pelapor mendapatkan update status transparan.',
    },
    {
      id: 3,
      icon: <Network size={28} />,
      title: 'Terintegrasi',
      desc: 'Terhubung langsung dengan seluruh Dinas, SKPD, Kecamatan, hingga Kelurahan teknis terkait di jajaran Pemerintah Daerah.',
    },
    {
      id: 4,
      icon: <Zap size={28} />,
      title: 'Responsif',
      desc: 'Petugas verifikasi dan tim lapangan siap merespons laporan masyarakat sesuai Standar Operasional Prosedur (SOP) pelayanan publik.',
    },
    {
      id: 5,
      icon: <Zap size={28} />,
      title: 'Responsif',
      desc: 'Ditunggu Info Lebih Lanjut ya dari Pihak Terkait',
    }
  ];

  return (
    <section id="fitur" className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Keunggulan Layanan</span>
          <h2 className="section-title">Solusi Pengaduan Masyarakat Modern</h2>
          <p className="section-subtitle">
            Didesain khusus untuk memberikan kemudahan, kepastian hukum, dan keterbukaan informasi publik dalam menyampaikan aspirasi Anda.
          </p>
        </div>

        <div className="features-grid">
          {featuresList.map((item) => (
            <div key={item.id} className="feature-card">
              <div className="feature-icon-wrapper">
                {item.icon}
              </div>
              <h3 className="feature-title">{item.title}</h3>
              <p className="feature-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
