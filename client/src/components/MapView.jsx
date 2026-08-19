// src/components/MapView.jsx
import React from 'react';

const s = {
  wrapper: {
    marginBottom: '1.5rem',
    borderRadius: '16px',
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.1)',
    background: 'rgba(255,255,255,0.05)',
    backdropFilter: 'blur(12px)',
  },
  header: {
    background: 'rgba(15,23,42,0.9)',
    color: '#60a5fa',
    fontWeight: 700,
    fontSize: '1rem',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  body: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  mapPane: {
    flex: '1 1 320px',
    minHeight: '300px',
  },
  tablePane: {
    flex: '1 1 260px',
    overflowY: 'auto',
    maxHeight: '340px',
    borderLeft: '1px solid rgba(255,255,255,0.08)',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    gap: '0.5rem',
    padding: '0.55rem 0.9rem',
    background: 'rgba(96,165,250,0.12)',
    fontSize: '0.72rem',
    fontWeight: 700,
    color: '#60a5fa',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
    position: 'sticky',
    top: 0,
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr auto',
    gap: '0.5rem',
    padding: '0.5rem 0.9rem',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    alignItems: 'center',
  },
  rowName: {
    fontSize: '0.83rem',
    color: '#e2e8f0',
    fontWeight: 500,
    lineHeight: 1.3,
    wordBreak: 'break-word',
  },
  rowDist: {
    fontSize: '0.78rem',
    color: '#34d399',
    fontWeight: 700,
    background: 'rgba(52,211,153,0.1)',
    borderRadius: '20px',
    padding: '0.15rem 0.5rem',
    whiteSpace: 'nowrap',
    textAlign: 'center',
  },
  noHosp: {
    color: '#64748b',
    fontSize: '0.85rem',
    padding: '1.5rem 1rem',
    textAlign: 'center',
  },
  locLabel: {
    color: '#94a3b8',
    fontSize: '0.75rem',
    padding: '0.35rem 0.9rem',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
};

function MapView({ location, hospitals = [] }) {
  if (!location) return null;

  const lat = parseFloat(location.lat);
  const lon = parseFloat(location.lon);
  if (isNaN(lat) || isNaN(lon)) return null;

  const delta = 0.015;  // ~1.5 km — proper city zoom
  const bbox = `${(lon - delta).toFixed(6)},${(lat - delta).toFixed(6)},${(lon + delta).toFixed(6)},${(lat + delta).toFixed(6)}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat.toFixed(6)},${lon.toFixed(6)}`;

  return (
    <div style={s.wrapper}>
      {/* Header */}
      <div style={s.header}>
        🗺️ Location &amp; Nearby Hospitals
      </div>

      <div style={s.body}>
        {/* Map */}
        <div style={s.mapPane}>
          <iframe
            width="100%"
            height="340"
            frameBorder="0"
            scrolling="no"
            src={src}
            title="Your location"
            style={{ display: 'block' }}
          />
        </div>

        {/* Hospital table */}
        <div style={s.tablePane}>
          <div style={s.locLabel}>
            📍 {location.display_name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`}
          </div>
          <div style={s.tableHeader}>
            <span>Hospital Name</span>
            <span>Distance</span>
          </div>
          {hospitals.length === 0 ? (
            <div style={s.noHosp}>No hospitals found within 15 km</div>
          ) : (
            hospitals.slice(0, 30).map((h, i) => (
              <div key={i} style={{ ...s.row, background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.02)' }}>
                <div>
                  <div style={s.rowName}>{h.name}</div>
                  {h.type && (
                    <span style={{
                      fontSize: '0.65rem', color: '#94a3b8',
                      background: 'rgba(148,163,184,0.1)',
                      borderRadius: '4px', padding: '0 4px',
                      textTransform: 'capitalize',
                    }}>
                      {h.type}
                    </span>
                  )}
                </div>
                <div style={s.rowDist}>{h.distance_km} km</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default MapView;

