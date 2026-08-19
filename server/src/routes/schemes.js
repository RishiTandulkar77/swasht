// src/routes/schemes.js
const express = require('express');
const router  = express.Router();

const HF_BASE = 'https://datasets-server.huggingface.co/rows?dataset=smartduketech%2Findian-government-schemes-2025&config=default&split=train';
const PAGE_SIZE = 100;
const NUM_PAGES = 10;   // fetch 1000 rows (10 parallel pages) → ~100-200 health schemes

// ── 1. Health filter ──────────────────────────────────────────────────────────
// Category field is comma-separated e.g. "Health & Wellness, Social welfare & Empowerment"
function isHealthScheme(s) {
  const cats = (s.category || '').split(',').map(c => c.trim().toLowerCase());
  if (cats.some(c => c === 'health & wellness')) return true;

  // Fallback: dept or name explicitly health-related
  const dept = (s.department || '').toLowerCase();
  const name = (s.name       || '').toLowerCase();
  const HKW = [
    'health', 'medical', 'ayush', 'ayushman', 'nhm', 'swasthya',
    'aarogya', 'pmjay', 'hospital', 'dispensary', 'vaccination',
    'immunization', 'maternal', 'ambulance',
  ];
  return HKW.some(kw => dept.includes(kw) || name.includes(kw));
}

// ── 2. Social category filter ─────────────────────────────────────────────────
const CASTE_KW = {
  SC:  ['sc', 'scheduled caste', 'dalit'],
  ST:  ['st', 'scheduled tribe', 'tribal', 'adivasi'],
  OBC: ['obc', 'other backward'],
  EWS: ['ews', 'economically weaker'],
};

function matchesCaste(s, selected) {
  if (!selected || selected === 'All') return true;

  let casteList = [];
  try { casteList = JSON.parse(s.eligibility_caste || '[]'); } catch { /* */ }
  const lower = casteList.map(c => c.toLowerCase());

  if (selected === 'Open') return lower.length === 0;
  if (lower.length === 0)  return true;   // open-to-all schemes match every category

  const kws = CASTE_KW[selected] || [selected.toLowerCase()];
  return kws.some(kw => lower.some(c => c.includes(kw)));
}

// ── 3. Age filter ─────────────────────────────────────────────────────────────
function matchesAge(s, age) {
  if (!age) return true;
  const n  = parseInt(age, 10);
  if (isNaN(n)) return true;
  const mn = parseInt(s.eligibility_age_min ?? 0,   10);
  const mx = parseInt(s.eligibility_age_max ?? 150, 10);
  return n >= mn && n <= mx;
}

// ── Fetch NUM_PAGES × PAGE_SIZE rows in parallel ──────────────────────────────
async function fetchAllSchemes() {
  const offsets = Array.from({ length: NUM_PAGES }, (_, i) => i * PAGE_SIZE);
  const results = await Promise.allSettled(
    offsets.map(offset =>
      fetch(`${HF_BASE}&offset=${offset}&length=${PAGE_SIZE}`)
        .then(r => { if (!r.ok) throw new Error(`HF ${r.status}`); return r.json(); })
        .then(d => (d.rows || []).map(r => r?.row).filter(Boolean))
    )
  );

  const all = [];
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') all.push(...r.value);
    else console.warn(`[Schemes] Page offset=${i * PAGE_SIZE} failed: ${r.reason}`);
  });
  return all;
}

// ─────────────────────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const { age, category } = req.body;

    const all = await fetchAllSchemes();
    console.log(`[Schemes] fetched ${all.length} total rows`);

    // Step 1: Health & Wellness only
    let schemes = all.filter(isHealthScheme);
    console.log(`[Schemes] after health filter: ${schemes.length}`);

    // Step 2: Social category (no fallback — return 0 if nothing matches)
    if (category && category !== 'All') {
      schemes = schemes.filter(s => matchesCaste(s, category));
      console.log(`[Schemes] after caste filter (${category}): ${schemes.length}`);
    }

    // Step 3: Age (soft — keep all if filter returns 0)
    if (age) {
      const byAge = schemes.filter(s => matchesAge(s, age));
      if (byAge.length > 0) schemes = byAge;
      console.log(`[Schemes] after age filter (${age}): ${schemes.length}`);
    }

    res.json({ schemes, total: schemes.length });
  } catch (err) {
    console.error('Schemes error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
