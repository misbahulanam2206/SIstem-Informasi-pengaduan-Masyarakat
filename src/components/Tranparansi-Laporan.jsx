import React, { useState, useEffect } from 'react';
import { Clock, MapPin, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { getkomplaints } from '../services/api';

export default function RecentComplaints() {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [complaintsData, setComplaintsData] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = ['Semua', 'Infrastruktur', 'Kebersihan', 'Penerangan', 'Drainase', 'Ketertiban Umum', ''];

  useEffect(() => {
    async function loadPublicComplaints() {
      setLoading(true);
      const data = await getComplaints();
      if (data && data.length > 0) {
        const formatted = data.map(item => ({
          id: item.ticketNo,
          title: item.title,
          category: item.category,
          department: item.dinasName || 'Dinas Terkait',
          location: item.location,
          date: item.date,
          status: item.status.toUpperCase(),
          statusType: item.status === 'Selesai' ? 'success' : item.status === 'Dalam Proses' ? 'warning' : 'info',
          body: item.description
        }));
        setComplaintsData(formatted);
      }
      setLoading(false);
    }
    loadPublicComplaints();
  }, []);

  const filteredComplaints = activeCategory === 'Semua' 
    ? complaintsData 
    : complaintsData.filter(c => c.category === activeCategory);

  const getBadge = (status, type) => {
    if (type === 'success') {
      return <span className="badge badge-success"><CheckCircle size={12} /> {status}</span>;
    }
    if (type === 'warning') {
      return <span className="badge badge-warning"><RefreshCw size={12} /> {status}</span>;
    }
    return <span className="badge badge-info"><AlertCircle size={12} /> {status}</span>;
  };

  return (
    <section id="pengaduan" className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">Transparansi Laporan</span>
          <h2 className="section-title">Pengaduan Masyarakat Terkini</h2>
          <p className="section-subtitle">
            Pantau laporan publik yang disampaikan masyarakat dan perkembangan penanganannya oleh dinas teknis secara terbuka.
          </p>
        </div>

        {/* Category Filters */}
        <div className="feed-filter">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Complaints Grid Feed */}
        <div className="complaints-grid">
          {filteredComplaints.map((item) => (
            <div key={item.id} className="complaint-card">
              <div>
                <div className="complaint-header">
                  <span className="complaint-ticket">{item.id}</span>
                  {getBadge(item.status, item.statusType)}
                </div>
                <h3 className="complaint-title">{item.title}</h3>
                <p className="complaint-body">{item.body}</p>
              </div>

              <div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.75rem' }}>
                  <MapPin size={14} /> {item.location}
                </div>
                <div className="complaint-meta">
                  <span className="complaint-dept">{item.department}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Clock size={12} /> {item.date}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
