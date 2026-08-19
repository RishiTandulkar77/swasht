// src/routes/hospitals.js
const express = require('express');
const router  = express.Router();

// maps.mail.ru works reliably; overpass-api.de needs specific UA; kumi needs UA
const OVERPASS_MIRRORS = [
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',  // most reliable
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

const USER_AGENT = 'SWAST-HealthSchemeFinder/2.0 (government health portal; contact@swast.gov.in)';

const DEFAULT_LAT = 21.14536;
const DEFAULT_LON = 79.16473;

function haversine(lat1, lon1, lat2, lon2) {
  const R  = 6371;
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const dφ = ((lat2 - lat1) * Math.PI) / 180;
  const dλ = ((lon2 - lon1) * Math.PI) / 180;
  const a  = Math.sin(dφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(dλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function queryOverpass(query) {
  for (const url of OVERPASS_MIRRORS) {
    try {
      console.log(`  Trying: ${url}`);
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': USER_AGENT,
          'Accept': 'application/json',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(50000),
      });
      console.log(`  Status: ${resp.status}`);
      if (!resp.ok) continue;
      const text = await resp.text();
      if (!text.trimStart().startsWith('{')) {
        console.warn('  Non-JSON response from', url);
        continue;
      }
      return JSON.parse(text);
    } catch (e) {
      console.warn(`  ${url} threw: ${e.message}`);
    }
  }
  throw new Error('All Overpass mirrors failed');
}

function buildQuery(lat, lon, radius) {
  return `
[out:json][timeout:55];
(
  node["amenity"="hospital"](around:${radius},${lat},${lon});
  node["amenity"="clinic"](around:${radius},${lat},${lon});
  node["amenity"="doctors"](around:${radius},${lat},${lon});
  node["amenity"="health_post"](around:${radius},${lat},${lon});
  node["amenity"="nursing_home"](around:${radius},${lat},${lon});
  node["healthcare"="hospital"](around:${radius},${lat},${lon});
  node["healthcare"="clinic"](around:${radius},${lat},${lon});
  node["healthcare"="centre"](around:${radius},${lat},${lon});
  way["amenity"="hospital"](around:${radius},${lat},${lon});
  way["amenity"="clinic"](around:${radius},${lat},${lon});
  way["healthcare"="hospital"](around:${radius},${lat},${lon});
  way["healthcare"="centre"](around:${radius},${lat},${lon});
);
out center;
`.trim();
}

function parseElements(elements, lat, lon) {
  const list = [];
  for (const el of elements || []) {
    const tags = el.tags || {};
    const name = tags.name || tags['name:en'] || tags.operator || null;
    if (!name) continue;

    let hLat, hLon;
    if (el.type === 'node') {
      hLat = el.lat; hLon = el.lon;
    } else {
      hLat = el.center?.lat; hLon = el.center?.lon;
    }
    if (!hLat || !hLon) continue;

    list.push({
      name,
      type: tags.amenity || tags.healthcare || 'facility',
      latitude: hLat,
      longitude: hLon,
      distance_km: Math.round(haversine(lat, lon, hLat, hLon) * 100) / 100,
      phone: tags.phone || tags['contact:phone'] || null,
    });
  }
  return list;
}

// GET /api/hospitals?lat=&lon=&radius=25000
router.get('/', async (req, res) => {
  const lat    = parseFloat(req.query.lat)      || DEFAULT_LAT;
  const lon    = parseFloat(req.query.lon)      || DEFAULT_LON;
  const radius = parseInt(req.query.radius, 10) || 25000;

  console.log(`\n[Hospitals] lat=${lat.toFixed(4)} lon=${lon.toFixed(4)} r=${radius}m`);

  try {
    let data = await queryOverpass(buildQuery(lat, lon, radius));
    console.log(`  Raw elements: ${data.elements?.length ?? 0}`);

    let list = parseElements(data.elements, lat, lon);

    // Auto-widen to 50 km if nothing found at requested radius
    if (list.length === 0) {
      console.log('  Widening to 50 km...');
      data = await queryOverpass(buildQuery(lat, lon, 50000));
      list = parseElements(data.elements, lat, lon);
      console.log(`  Widened elements: ${data.elements?.length ?? 0} → parsed: ${list.length}`);
    }

    // Deduplicate — keep closest per name
    const seen = {};
    for (const h of list) {
      const key = h.name.trim().toLowerCase();
      if (!seen[key] || h.distance_km < seen[key].distance_km) seen[key] = h;
    }

    const sorted = Object.values(seen).sort((a, b) => a.distance_km - b.distance_km);
    console.log(`  Returning ${sorted.length} unique facilities`);
    sorted.slice(0, 5).forEach((h, i) =>
      console.log(`    ${i + 1}. ${h.name} — ${h.distance_km} km`)
    );

    res.json({
      success: true,
      user_location: { latitude: lat, longitude: lon },
      radius_km: radius / 1000,
      count: sorted.length,
      hospitals: sorted,
    });
  } catch (err) {
    console.error('[Hospitals] Error:', err.message);
    res.status(500).json({ success: false, error: err.message, hospitals: [] });
  }
});

module.exports = router;
