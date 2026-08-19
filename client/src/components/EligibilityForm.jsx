// src/components/EligibilityForm.jsx
import React, { useState } from 'react';

const T = {
  teal:   '#14b8a6',
  border: 'rgba(255,255,255,0.09)',
  card:   'rgba(15,35,55,0.7)',
};

const CATEGORIES = [
  { value: 'All',  label: 'All',  emoji: '🌐' },
  { value: 'OBC',  label: 'OBC',  emoji: '🟠' },
  { value: 'SC',   label: 'SC',   emoji: '🔵' },
  { value: 'ST',   label: 'ST',   emoji: '🟢' },
  { value: 'EWS',  label: 'EWS',  emoji: '🟡' },
  { value: 'Open', label: 'Open / General', emoji: '⚪' },
];

const s = {
  card: {
    background: T.card,
    backdropFilter: 'blur(20px)',
    border: `1px solid ${T.border}`,
    borderRadius: '20px',
    padding: '1.75rem',
    marginBottom: '1.5rem',
  },
  heading: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '1rem',
    fontWeight: 700,
    color: T.teal,
    marginBottom: '1.4rem',
    paddingBottom: '0.85rem',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1.25rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  label: {
    fontSize: '0.73rem',
    fontWeight: 700,
    color: '#64748b',
    letterSpacing: '0.09em',
    textTransform: 'uppercase',
  },
  input: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px',
    color: '#e2e8f0',
    padding: '0.7rem 1rem',
    fontSize: '0.95rem',
    outline: 'none',
    width: '100%',
    transition: 'border 0.2s',
  },
  btn: {
    width: '100%',
    padding: '0.9rem',
    background: 'linear-gradient(135deg, #0d9488, #14b8a6 50%, #3b82f6)',
    color: '#fff',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
    letterSpacing: '0.04em',
    transition: 'opacity 0.2s, transform 0.15s',
    boxShadow: '0 4px 20px rgba(20,184,166,0.3)',
  },
  ageNote: {
    fontSize: '0.78rem',
    color: '#475569',
    marginTop: '0.25rem',
  },
  catSection: {
    marginBottom: '1.25rem',
  },
  catPills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    marginTop: '0.5rem',
  },
};

function pillStyle(active) {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.9rem',
    borderRadius: '999px',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer',
    border: active
      ? '1.5px solid #14b8a6'
      : '1.5px solid rgba(255,255,255,0.12)',
    background: active
      ? 'linear-gradient(135deg, rgba(20,184,166,0.22), rgba(59,130,246,0.18))'
      : 'rgba(255,255,255,0.04)',
    color: active ? '#14b8a6' : '#94a3b8',
    boxShadow: active ? '0 0 10px rgba(20,184,166,0.25)' : 'none',
    transition: 'all 0.18s',
    userSelect: 'none',
  };
}

export default function EligibilityForm({ onSubmit, loading }) {
  const [form, setForm]       = useState({ name: '', age: '', address: '' });
  const [category, setCategory] = useState('All');

  const onChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = e => {
    e.preventDefault();
    onSubmit({ ...form, category });
  };

  return (
    <form style={s.card} onSubmit={handleSubmit}>
      <div style={s.heading}>
        📋 Your Details
      </div>

      <div style={s.grid}>
        {/* Name */}
        <div style={s.field}>
          <label style={s.label}>Full Name</label>
          <input
            style={s.input} name="name" required
            placeholder="e.g. Rahul Sharma"
            value={form.name} onChange={onChange}
          />
        </div>

        {/* Age */}
        <div style={s.field}>
          <label style={s.label}>Age</label>
          <input
            style={s.input} name="age" type="number"
            required min="1" max="120"
            placeholder="e.g. 42"
            value={form.age} onChange={onChange}
          />
          <span style={s.ageNote}>Used to filter age-eligible schemes</span>
        </div>

        {/* Address */}
        <div style={{ ...s.field, gridColumn: 'span 1' }}>
          <label style={s.label}>City / District</label>
          <input
            style={s.input} name="address"
            placeholder="e.g. Nagpur, Maharashtra"
            value={form.address} onChange={onChange}
          />
          <span style={s.ageNote}>For nearby hospital search</span>
        </div>
      </div>

      {/* ── Social Category Filter ── */}
      <div style={s.catSection}>
        <div style={s.label}>🏷️ &nbsp;Social Category</div>
        <div style={s.catPills}>
          {CATEGORIES.map(c => (
            <button
              key={c.value}
              type="button"
              style={pillStyle(category === c.value)}
              onClick={() => setCategory(c.value)}
            >
              {c.emoji} {c.label}
            </button>
          ))}
        </div>
        <div style={{ ...s.ageNote, marginTop: '0.4rem' }}>
          Filters health schemes by your social category (OBC / SC / ST / EWS / Open)
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        style={{ ...s.btn, opacity: loading ? 0.65 : 1, transform: loading ? 'scale(0.99)' : 'scale(1)' }}
        disabled={loading}
      >
        {loading
          ? '⏳  Fetching health schemes & hospitals…'
          : '🔍  Check Health Scheme Eligibility'}
      </button>
    </form>
  );
}
