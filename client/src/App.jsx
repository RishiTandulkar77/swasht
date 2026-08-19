// src/App.jsx
import React, { useState } from 'react';
import EligibilityForm from './components/EligibilityForm';
import ResultsCard from './components/ResultsCard';
import PdfDownloadButton from './components/PdfDownloadButton';
import MapView from './components/MapView';

/* ─── Design tokens ────────────────────────────────────────── */
const T = {
  bg:       '#0d1b2a',
  surface:  'rgba(255,255,255,0.04)',
  border:   'rgba(255,255,255,0.08)',
  teal:     '#14b8a6',
  tealDark: '#0d9488',
  blue:     '#3b82f6',
  purple:   '#8b5cf6',
  text:     '#e2e8f0',
  muted:    '#64748b',
  card:     'rgba(15,35,55,0.7)',
};

const st = {
  root: {
    minHeight: '100vh',
    background: `radial-gradient(ellipse at 20% 0%, rgba(20,184,166,0.15) 0%, transparent 50%),
                 radial-gradient(ellipse at 80% 100%, rgba(59,130,246,0.12) 0%, transparent 50%),
                 linear-gradient(180deg, #0d1b2a 0%, #0a1628 100%)`,
    fontFamily: "'Inter', sans-serif",
    color: T.text,
    paddingBottom: '4rem',
  },

  /* ── Nav ── */
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 2rem',
    height: '64px',
    background: 'rgba(13,27,42,0.85)',
    backdropFilter: 'blur(20px)',
    borderBottom: '1px solid rgba(20,184,166,0.15)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  navLogo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  navIcon: {
    width: '36px',
    height: '36px',
    background: 'linear-gradient(135deg, #14b8a6, #3b82f6)',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
  },
  navTitle: {
    fontFamily: "'Outfit', sans-serif",
    fontWeight: 800,
    fontSize: '1.4rem',
    background: 'linear-gradient(90deg, #14b8a6, #3b82f6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '0.05em',
  },
  navTag: {
    fontSize: '0.72rem',
    color: '#94a3b8',
    background: 'rgba(20,184,166,0.1)',
    border: '1px solid rgba(20,184,166,0.25)',
    borderRadius: '20px',
    padding: '0.2rem 0.7rem',
    letterSpacing: '0.04em',
  },

  /* ── Hero ── */
  hero: {
    textAlign: 'center',
    padding: '4rem 1rem 2.5rem',
  },
  heroEyebrow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.8rem',
    color: T.teal,
    background: 'rgba(20,184,166,0.08)',
    border: '1px solid rgba(20,184,166,0.2)',
    borderRadius: '20px',
    padding: '0.3rem 0.9rem',
    marginBottom: '1.25rem',
    fontWeight: 600,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  heroH1: {
    fontFamily: "'Outfit', sans-serif",
    fontSize: 'clamp(2rem, 5vw, 3.2rem)',
    fontWeight: 800,
    lineHeight: 1.15,
    marginBottom: '1rem',
    background: 'linear-gradient(135deg, #ffffff 0%, #94d9d3 50%, #60a5fa 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroSub: {
    fontSize: '1.05rem',
    color: '#94a3b8',
    maxWidth: '520px',
    margin: '0 auto 2rem',
    lineHeight: 1.7,
  },
  heroStats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '2rem',
    flexWrap: 'wrap',
    marginBottom: '0.5rem',
  },
  stat: {
    textAlign: 'center',
  },
  statNum: {
    fontFamily: "'Outfit', sans-serif",
    fontWeight: 700,
    fontSize: '1.6rem',
    color: T.teal,
  },
  statLabel: {
    fontSize: '0.75rem',
    color: T.muted,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    marginTop: '0.1rem',
  },

  /* ── Container ── */
  container: {
    maxWidth: '820px',
    margin: '0 auto',
    padding: '0 1rem',
  },

  /* ── Section card ── */
  sectionCard: {
    background: T.card,
    backdropFilter: 'blur(20px)',
    border: `1px solid ${T.border}`,
    borderRadius: '20px',
    padding: '1.5rem',
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1rem',
    fontWeight: 700,
    color: T.teal,
    marginBottom: '0.9rem',
    paddingBottom: '0.75rem',
    borderBottom: `1px solid ${T.border}`,
  },

  /* ── AI explanation ── */
  aiBox: {
    background: 'linear-gradient(135deg, rgba(20,184,166,0.08), rgba(59,130,246,0.08))',
    border: '1px solid rgba(20,184,166,0.2)',
    borderRadius: '14px',
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem',
    position: 'relative',
    overflow: 'hidden',
  },
  aiLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '0.75rem',
    color: T.teal,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    marginBottom: '0.6rem',
  },
  aiText: {
    color: '#cbd5e1',
    fontSize: '0.95rem',
    lineHeight: 1.75,
  },
  aiGlow: {
    position: 'absolute',
    top: '-40px',
    right: '-40px',
    width: '120px',
    height: '120px',
    borderRadius: '50%',
    background: 'rgba(20,184,166,0.08)',
    filter: 'blur(30px)',
    pointerEvents: 'none',
  },

  /* ── Error ── */
  error: {
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: '12px',
    padding: '0.9rem 1.1rem',
    color: '#fca5a5',
    marginBottom: '1.2rem',
    fontSize: '0.9rem',
  },

  /* ── Footer ── */
  footer: {
    textAlign: 'center',
    color: T.muted,
    fontSize: '0.78rem',
    marginTop: '3rem',
    padding: '0 1rem',
    lineHeight: 1.8,
  },
};

export default function App() {
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [schemes, setSchemes]         = useState(null);
  const [hospitals, setHospitals]     = useState(null);
  const [explanation, setExplanation] = useState('');
  const [locationData, setLocationData] = useState(null);
  const [userData, setUserData]       = useState(null);

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError('');
    setSchemes(null);
    setHospitals(null);
    setExplanation('');
    setLocationData(null);
    setUserData(formData);

    try {
      /* 1. Health schemes — filtered by dept AND social category */
      const sr = await fetch('/api/schemes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData }),   // category (OBC/SC/…) comes from form
      });
      const sd = await sr.json();
      setSchemes(sd.schemes || []);

      /* 2. Location — GPS first, then address geocode */
      let lat = 21.14536, lon = 79.16473;
      let locObj = null;
      try {
        const pos = await new Promise((res, rej) =>
          navigator.geolocation
            ? navigator.geolocation.getCurrentPosition(res, rej, { timeout: 6000 })
            : rej()
        );
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
        locObj = { lat: String(lat), lon: String(lon),
          display_name: `Your GPS Location (${lat.toFixed(4)}, ${lon.toFixed(4)})` };
      } catch {
        if (formData.address) {
          try {
            const mr = await fetch(`/api/maps?address=${encodeURIComponent(formData.address)}`);
            const md = await mr.json();
            if (md.location?.lat) {
              locObj = md.location;
              lat = parseFloat(md.location.lat);
              lon = parseFloat(md.location.lon);
            }
          } catch { /* ignore */ }
        }
        if (!locObj) locObj = { lat: String(lat), lon: String(lon),
          display_name: 'Pardi, Nagpur (default — allow location for accuracy)' };
      }
      setLocationData(locObj);

      /* 3. Nearby hospitals 25 km (auto-widens to 50 km if empty) */
      const hr = await fetch(`/api/hospitals?lat=${lat}&lon=${lon}&radius=25000`);
      const hd = await hr.json();
      setHospitals(hd.hospitals || []);

      /* 4. Gemini AI */
      const gr = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, schemes: sd.schemes || [] }),
      });
      const gd = await gr.json();
      setExplanation(gd.explanation || '');
    } catch (e) {
      setError('Something went wrong. Please check your connection and try again.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const hasResults = schemes !== null;

  return (
    <div style={st.root}>
      {/* ── Navbar ── */}
      <nav style={st.nav}>
        <div style={st.navLogo}>
          <div style={st.navIcon}>🩺</div>
          <span style={st.navTitle}>SWAST</span>
        </div>
        <span style={st.navTag}>Health Scheme Finder</span>
      </nav>

      {/* ── Hero ── */}
      <div style={st.hero}>
        <div style={st.heroEyebrow}>
          🏥 Government Health Schemes · India
        </div>
        <h1 style={st.heroH1}>
          Find Health Schemes<br />You Actually Deserve
        </h1>
        <p style={st.heroSub}>
          Enter your details to discover eligible government health schemes,
          AI-powered guidance, and nearby hospitals — all in one place.
        </p>
        <div style={st.heroStats}>
          {[['100+','Health Schemes'], ['Free','AI Guidance'], ['Live','Hospital Map'], ['PDF','Report Download']].map(([n,l]) => (
            <div key={l} style={st.stat}>
              <div style={st.statNum}>{n}</div>
              <div style={st.statLabel}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main content ── */}
      <div style={st.container}>

        {/* Form */}
        <EligibilityForm onSubmit={handleSubmit} loading={loading} />

        {/* Error */}
        {error && <div style={st.error}>⚠️ {error}</div>}

        {/* AI Box */}
        {explanation && (
          <div style={st.aiBox}>
            <div style={st.aiGlow} />
            <div style={st.aiLabel}>🤖 AI Health Advisor</div>
            <p style={st.aiText}>{explanation}</p>
          </div>
        )}

        {/* Schemes */}
        {schemes !== null && <ResultsCard schemes={schemes} />}

        {/* Map + Hospitals */}
        {locationData && (
          <MapView location={locationData} hospitals={hospitals || []} />
        )}

        {/* PDF */}
        {hasResults && (
          <PdfDownloadButton
            data={{ ...userData, category: 'Health', schemes: schemes || [], hospitals: hospitals || [], explanation }}
          />
        )}
      </div>

      {/* Footer */}
      <footer style={st.footer}>
        <div>SWAST — Empowering citizens with health scheme information</div>
        <div>Data: HuggingFace · Maps: OpenStreetMap · AI: Google Gemini</div>
      </footer>
    </div>
  );
}
