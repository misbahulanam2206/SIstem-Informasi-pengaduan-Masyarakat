import React from 'react';

export default function ProcessFlow() {
  const steps = [
    {
      step: '1',
      title: 'Tulis Laporan',
      desc: 'Isi formulir pengaduan dengan rinci, sertakan lokasi kejadian dan lampirkan foto/bukti pendukung.',
    },
    {
      step: '2',
      title: 'Verifikasi Petugas',
      desc: 'Dalam 1x24 jam, tim verifikator Pemda akan mengecek kelengkapan dan keabsahan laporan Anda.',
    },
    {
      step: '3',
      title: 'Tindak Lanjut Dinas',
      desc: 'Laporan diteruskan ke Dinas/SKPD teknis terkait untuk penanganan dan perbaikan langsung di lapangan.',
    },
    {
      step: '4',
      title: 'Selesai & Evaluasi',
      desc: 'Pelapor mendapatkan tanggapan resmi solusi permasalahan dan dapat memberikan ulasan kepuasan.',
    },
  ];

  return (
    <section id="alur" className="section-padding flow-section">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Alur Pelayanan</span>
          <h2 className="section-title">4 Langkah Mudah Menyampaikan Pengaduan</h2>
          <p className="section-subtitle">
            Proses penanganan laporan yang jelas, terukur, dan akuntabel demi pelayanan publik yang berdampak langsung.
          </p>
        </div>

        <div className="flow-grid">
          {steps.map((item) => (
            <div key={item.step} className="flow-card">
              <div className="flow-step-number">{item.step}</div>
              <h3 className="flow-card-title">{item.title}</h3>
              <p className="flow-card-desc">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
