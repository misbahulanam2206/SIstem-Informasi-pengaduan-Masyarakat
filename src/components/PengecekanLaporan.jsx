import React from 'react';
import { FileText, CheckCircle2, Clock, Zap } from 'lucide-react';

export default function QuickStats() {
  const stats = [
    {
      id: 1,
      icon: <FileText size={26} />,
      iconClass: 'stat-icon-blue',
      number: '4,892+',
      label: 'Total Pengaduan Masuk',
    },
    {
      id: 2,
      icon: <CheckCircle2 size={26} />,
      iconClass: 'stat-icon-green',
      number: '96.8%',
      label: 'Selesai Ditindaklanjuti',
    },
    {
      id: 3,
      icon: <Clock size={26} />,
      iconClass: 'stat-icon-orange',
      number: '142',
      label: 'Sedang Dalam Proses',
    },
    {
      id: 4,
      icon: <Zap size={26} />,
      iconClass: 'stat-icon-indigo',
      number: '< 24 Jam',
      label: 'Rata-rata Waktu Respon',
    },
  ];

  return (
    <section className="stats-section">
      <div className="container">
        <div className="stats-grid">
          {stats.map((stat) => (
            <div key={stat.id} className="stat-card">
              <div className={`stat-icon-box ${stat.iconClass}`}>
                {stat.icon}
              </div>
              <div>
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
