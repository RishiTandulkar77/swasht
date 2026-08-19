// src/components/HospitalsCard.jsx
import React from 'react';

const s = {
  card: {
    background: 'rgba(255,255,255,0.06)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: '16px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#34d399',
    marginBottom: '1rem',
  },
  empty: { color: '#64748b', fontSize: '0.95rem' },
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.65rem 0.9rem',
    borderRadius: '10px',
    marginBottom: '0.5rem',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.08)',
    gap: '0.5rem',
  },
  name: { fontWeight: 600, fontSize: '0.95rem', color: '#e2e8f0' },
  dist: {
    fontSize: '0.8rem',
    color: '#34d399',
    background: 'rgba(52,211,153,0.12)',
    borderRadius: '20px',
    padding: '0.2rem 0.6rem',
    whiteSpace: 'nowrap',
    fontWeight: 700,
  },
};

function HospitalsCard({ hospitals }) {
  return (
    <div style={s.card}>
      <div style={s.title}>🏥 Nearby Hospitals ({hospitals.length})</div>
      {hospitals.length === 0 ? (
        <p style={s.empty}>No hospitals found within 5 km of your location.</p>
      ) : (
        hospitals.slice(0, 15).map((h, i) => (
          <div key={i} style={s.item}>
            <div>
              <div style={s.name}>{h.name}</div>
              {h.phone && (
                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '0.15rem' }}>
                  📞 {h.phone}
                </div>
              )}
            </div>
            <span style={s.dist}>{h.distance_km} km</span>
          </div>
        ))
      )}
    </div>
  );
}

export default HospitalsCard;
