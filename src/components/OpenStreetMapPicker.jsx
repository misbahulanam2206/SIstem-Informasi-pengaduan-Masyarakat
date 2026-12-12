import React, { useEffect, useRef } from 'react';
import { MapPin, Navigation } from 'lucide-react';

export default function OpenStreetMapPicker({
  latitude = -6.4025,
  longitude = 106.7942,
  zoom = 13,
  onLocationChange,
  readOnly = false,
  height = '280px'
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (!window.L || !mapContainerRef.current) return;

    // Bersihkan peta lama jika sudah ada
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const defaultLat = latitude || -6.4025; // Koordinat default Balai Kota Depok
    const defaultLng = longitude || 106.7942;

    // Inisialisasi peta Leaflet dengan tiles OpenStreetMap
    const map = window.L.map(mapContainerRef.current, {
      center: [defaultLat, defaultLng],
      zoom: zoom,
      scrollWheelZoom: !readOnly
    });

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    // Tambahkan Marker Pin
    const marker = window.L.marker([defaultLat, defaultLng], {
      draggable: !readOnly
    }).addTo(map);

    if (!readOnly) {
      marker.bindPopup('<b>Lokasi Pengaduan</b><br>Geser pin atau klik peta untuk menentukan lokasi').openPopup();

      // Event saat marker digeser
      marker.on('dragend', async (e) => {
        const { lat, lng } = e.target.getLatLng();
        handleCoords(lat, lng);
      });

      // Event saat peta diklik
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        marker.setLatLng([lat, lng]);
        handleCoords(lat, lng);
      });
    } else {
      marker.bindPopup('<b>Lokasi Titik Kejadian</b>').openPopup();
    }

    mapInstanceRef.current = map;
    markerRef.current = marker;

    // Fix bug rendering abu-abu saat container resize
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [latitude, longitude, readOnly, zoom]);

  // Helper fungsi untuk reverse geocoding via Nominatim OpenStreetMap
  const handleCoords = async (lat, lng) => {
    if (onLocationChange) {
      onLocationChange({ lat, lng });

      // Coba ambil nama alamat otomatis dari OpenStreetMap Nominatim
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`, {
          headers: { 'Accept-Language': 'id' }
        });
        const data = await res.json();
        if (data && data.display_name) {
          onLocationChange({ lat, lng, displayName: data.display_name });
        }
      } catch (err) {
        console.warn('Nominatim reverse geocode error:', err);
      }
    }
  };

  // Tombol ambil lokasi GPS pengguna saat ini
  const getCurrentLocation = () => {
    if (navigator.geolocation && mapInstanceRef.current && markerRef.current) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          mapInstanceRef.current.setView([lat, lng], 16);
          markerRef.current.setLatLng([lat, lng]);
          handleCoords(lat, lng);
        },
        (err) => {
          alert('Gagal mengakses GPS: ' + err.message);
        }
      );
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height: height,
          borderRadius: '10px',
          border: '1.5px solid #cbd5e1',
          zIndex: 1
        }}
      />

      {!readOnly && (
        <button
          type="button"
          onClick={getCurrentLocation}
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            zIndex: 10,
            background: '#ffffff',
            color: '#0f2c59',
            border: '1.5px solid #cbd5e1',
            borderRadius: '8px',
            padding: '0.45rem 0.8rem',
            fontSize: '0.775rem',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
            cursor: 'pointer'
          }}
        >
          <Navigation size={14} style={{ color: '#2563eb' }} />
          Gunakan Lokasi GPS Saya
        </button>
      )}
    </div>
  );
}
