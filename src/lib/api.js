
// Data layer: Java backend first, then Open-Meteo directly, then labelled
// fallback mock data. The console must always show something honest.
// Set VITE_API_URL to point at a deployed backend; default is local Java.
const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:8080';

async function fetchJson(url, timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Alerts from the Java backend; null when it is not running (use mock). */
export async function fetchAlerts(role = 'coordinator') {
  try {
    const data = await fetchJson(`${API_BASE}/api/alerts?role=${role}`);
    return Array.isArray(data) && data.length ? data : null;
  } catch {
    return null;
  }
}

/** Responder checklist from the Java backend; null when unavailable. */
export async function fetchChecklist(type) {
  try {
    const data = await fetchJson(
      `${API_BASE}/api/checklist?type=${encodeURIComponent(type)}`,
    );
    return Array.isArray(data?.items) ? data.items : null;
  } catch {
    return null;
  }
}

export async function fetchConditions(lat = 16.5, lon = 80.6) {
  // 1) Java backend (it does the Open-Meteo call + fallback server-side)
  try {
    return await fetchJson(`${API_BASE}/api/conditions?lat=${lat}&lon=${lon}`);
  } catch { /* backend not running: try Open-Meteo directly */ }
  // 2) Open-Meteo directly from the browser
  try {
    const w = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,precipitation`);
    const a = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi`);
    if (!w.ok || !a.ok) throw new Error('api');
    const weather = await w.json(), air = await a.json();
    return { source: 'Live Open-Meteo', temp: weather.current.temperature_2m, wind: weather.current.wind_speed_10m, rain: weather.current.precipitation, aqi: air.current.us_aqi };
  } catch {
    // 3) Labelled fallback so the UI never breaks offline
    return { source: 'Fallback mock data', temp: 31, wind: 14, rain: 2, aqi: 118 };
  }
}
