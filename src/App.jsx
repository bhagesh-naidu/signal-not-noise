import { useEffect, useMemo, useRef, useState } from 'react';
import { mockAlerts, sortAlerts, aqiLabel } from './lib/alerts';
import { fetchConditions, fetchAlerts } from './lib/api';
import {
  simplifyAlert, smsPreview, shareText, responderChecklist,
  timelineEvents, accessibilityScore, PANIC_STEPS,
} from './lib/innovate';

const labels = {
  en: { title: 'Signal, not noise.', sub: 'Clear emergency alerts for every mind.', resident: 'Resident', coordinator: 'Coordinator', calm: 'Calm mode', contrast: 'High contrast', motion: 'Reduced motion', panic: 'Panic / calm mode' },
  te: { title: 'సంకేతం, శబ్దం కాదు.', sub: 'ప్రతి మనసుకు స్పష్టమైన అత్యవసర హెచ్చరికలు.', resident: 'నివాసి', coordinator: 'సమన్వయకర్త', calm: 'ప్రశాంత మోడ్', contrast: 'అధిక కాంట్రాస్ట్', motion: 'తగ్గిన కదలిక', panic: 'ప్రశాంత మోడ్' },
  hi: { title: 'संकेत, शोर नहीं।', sub: 'हर मन के लिए स्पष्ट आपातकालीन अलर्ट।', resident: 'निवासी', coordinator: 'समन्वयक', calm: 'शांत मोड', contrast: 'उच्च कंट्रास्ट', motion: 'कम गति', panic: 'शांत मोड' },
};
const VOICE_LANG = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN' };
const SEVERITY_COLOR = { high: '#f87171', medium: '#fbbf24', low: '#34d399' };

function AlertMap({ alerts, selectedId, onSelect }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext?.('2d');
    if (!ctx) return; // jsdom / no-canvas fallback: list below still works
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,163,184,.25)';
    for (let i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo((w / 6) * i, 0); ctx.lineTo((w / 6) * i, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, (h / 6) * i); ctx.lineTo(w, (h / 6) * i); ctx.stroke();
    }
    // stylised river / coast curve, spacecraft-console style
    ctx.strokeStyle = 'rgba(56,189,248,.6)'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(0, h * 0.85); ctx.bezierCurveTo(w * 0.35, h * 0.55, w * 0.6, h * 0.95, w, h * 0.6); ctx.stroke();
    for (const a of alerts) {
      const x = a.x * w, y = a.y * h;
      ctx.beginPath(); ctx.arc(x, y, a.id === selectedId ? 14 : 9, 0, Math.PI * 2);
      ctx.fillStyle = SEVERITY_COLOR[a.severity]; ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = a.id === selectedId ? 3 : 1; ctx.stroke();
      ctx.fillStyle = '#e2e8f0'; ctx.font = '13px system-ui'; ctx.fillText(a.area, x + 16, y + 4);
    }
  }, [alerts, selectedId]);
  return (
    <div>
      <canvas ref={ref} width={640} height={360} className="w-full rounded-2xl bg-slate-950 border border-slate-700" role="img"
        aria-label={`Map-like view of ${alerts.length} alerts: ${alerts.map((a) => `${a.area} ${a.severity}`).join(', ')}`} />
      <div className="flex flex-wrap gap-2 mt-3">
        {alerts.map((a) => (
          <button key={a.id} onClick={() => onSelect(a.id)} aria-pressed={a.id === selectedId}
            className="px-3 py-1 rounded-full bg-slate-800 border border-slate-600">
            <span aria-hidden="true" style={{ color: SEVERITY_COLOR[a.severity] }}>●</span> {a.area}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [role, setRole] = useState('resident');
  const [calm, setCalm] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [panic, setPanic] = useState(false);
  const [cond, setCond] = useState(null);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(mockAlerts[0].id);
  const [officialText, setOfficialText] = useState('Residents are advised to move to higher ground immediately due to the fact that precipitation is causing inundation in low-lying areas.');
  const [checked, setChecked] = useState({});
  const [voiceUsed, setVoiceUsed] = useState(false);
  const [shareNote, setShareNote] = useState('');

  const [allAlerts, setAllAlerts] = useState(mockAlerts);
  useEffect(() => { fetchConditions().then(setCond); }, []);
  // Java backend is the source of truth when running; mock data is the fallback.
  useEffect(() => { fetchAlerts('coordinator').then((data) => { if (data) setAllAlerts(data); }); }, []);
  const alerts = useMemo(
    () => sortAlerts(allAlerts.filter((a) => (role === 'coordinator' || a.role === role) && (a.area + a.type).toLowerCase().includes(query.toLowerCase()))),
    [allAlerts, role, query],
  );
  const selected = alerts.find((a) => a.id === selectedId) || alerts[0] || mockAlerts[0];
  const t = labels[lang];
  const simplified = useMemo(() => simplifyAlert(officialText), [officialText]);
  const sms = smsPreview(selected, lang);
  const checklist = responderChecklist(selected);
  const doneCount = checklist.filter((item) => checked[`${selected.id}:${item}`]).length;
  const a11y = accessibilityScore({ calm, contrast, lang, panic, voiceUsed });

  function speak(text) {
    setVoiceUsed(true);
    if (!('speechSynthesis' in window)) { setShareNote('Voice readout is not supported in this browser.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = VOICE_LANG[lang];
    utterance.rate = panic ? 0.85 : 1;
    window.speechSynthesis.speak(utterance);
  }

  async function shareAlert() {
    const text = shareText(selected, lang);
    try {
      if (navigator.share) { await navigator.share({ title: 'Signal Not Noise alert', text }); setShareNote('Shared.'); }
      else if (navigator.clipboard) { await navigator.clipboard.writeText(text); setShareNote('Alert card copied — paste it anywhere.'); }
      else setShareNote(text);
    } catch { setShareNote('Share cancelled.'); }
  }

  return (
    <main className={`${calm || panic ? 'calm' : ''} ${contrast ? 'high-contrast' : ''} min-h-screen p-4 md:p-8`}>
      <a href="#alerts" className="sr-only focus:not-sr-only">Skip to alerts</a>
      <header className="max-w-6xl mx-auto">
        <p className="text-amber-300 font-semibold">SPACE • SAFETY • ACCESSIBILITY</p>
        <h1 className="text-4xl md:text-6xl font-bold">{t.title}</h1>
        <p className="text-xl mt-3">{t.sub}</p>
        <div className="flex flex-wrap gap-3 mt-6 items-center" aria-label="Settings">
          <select aria-label="Language" value={lang} onChange={(e) => setLang(e.target.value)} className="text-black p-2 rounded">
            <option value="en">English</option><option value="te">తెలుగు</option><option value="hi">हिन्दी</option>
          </select>
          <button onClick={() => setRole('resident')} aria-pressed={role === 'resident'} className="bg-cyan-400 text-black px-4 py-2 rounded">{t.resident}</button>
          <button onClick={() => setRole('coordinator')} aria-pressed={role === 'coordinator'} className="bg-white text-black px-4 py-2 rounded">{t.coordinator}</button>
          <label><input type="checkbox" checked={calm} onChange={(e) => setCalm(e.target.checked)} /> {t.calm} / {t.motion}</label>
          <label><input type="checkbox" checked={contrast} onChange={(e) => setContrast(e.target.checked)} /> {t.contrast}</label>
          <button onClick={() => setPanic((p) => !p)} aria-pressed={panic} className="bg-rose-400 text-black font-bold px-4 py-2 rounded-full">
            {panic ? 'Exit panic mode' : `🫁 ${t.panic}`}
          </button>
        </div>
      </header>

      {panic ? (
        <section aria-live="polite" className="max-w-3xl mx-auto mt-10 bg-slate-900 border-2 border-rose-300 rounded-3xl p-8 text-center">
          <div className="breathing-circle" aria-hidden="true" />
          <h2 className="text-3xl font-bold mt-4">You are okay. One step at a time.</h2>
          <ol className="text-left text-xl mt-6 space-y-3 list-decimal list-inside">
            {PANIC_STEPS.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <p className="text-2xl font-bold mt-8">{selected.message[lang]}</p>
          <p className="text-xl mt-3"><strong>Do now:</strong> {selected.action}</p>
          <button onClick={() => speak(`${selected.message[lang]} ${selected.action}`)} className="mt-6 bg-cyan-400 text-black px-5 py-3 rounded-full font-bold">🔊 Hear this slowly</button>
        </section>
      ) : (
        <>
          <section className="max-w-6xl mx-auto grid md:grid-cols-4 gap-4 mt-8" aria-live="polite">
            {[['Temperature', cond ? `${cond.temp}°C` : 'Loading'], ['Wind', cond ? `${cond.wind} km/h` : 'Loading'], ['Rain', cond ? `${cond.rain} mm` : 'Loading'], ['AQI', cond ? `${cond.aqi} · ${aqiLabel(cond.aqi)}` : 'Loading']].map(([k, v]) => (
              <article key={k} className="bg-slate-900 border border-slate-700 rounded-2xl p-5"><h2>{k}</h2><p className="text-3xl font-bold">{v}</p></article>
            ))}
          </section>
          <p className="max-w-6xl mx-auto mt-3">Source: {cond?.source || 'Loading live data…'}</p>

          <section id="alerts" className="max-w-6xl mx-auto mt-8">
            <input aria-label="Search alerts" placeholder="Search area or alert" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full p-3 rounded text-black" />
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              {alerts.map((a) => (
                <article key={a.id} className={`bg-slate-900 border rounded-2xl p-5 ${a.id === selected.id ? 'border-amber-300' : 'border-slate-700'}`}>
                  <p className="uppercase text-amber-300">{a.severity} · {a.type}</p>
                  <h2 className="text-2xl font-bold">{a.area}</h2>
                  <p className="mt-3 text-lg">{a.message[lang]}</p>
                  <p className="mt-3"><strong>Do now:</strong> {a.action}</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <button onClick={() => setSelectedId(a.id)} className="bg-slate-700 px-3 py-1 rounded">Select</button>
                    <button onClick={() => { setSelectedId(a.id); speak(`${a.message[lang]} ${a.action}`); }} className="bg-slate-700 px-3 py-1 rounded">🔊 Listen</button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="max-w-6xl mx-auto grid md:grid-cols-2 gap-4 mt-8">
            <article className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-2xl font-bold">🗺️ Alert map</h2>
              <p className="text-slate-300 mt-1">Canvas console view — no map tiles, works offline.</p>
              <div className="mt-4"><AlertMap alerts={alerts} selectedId={selected.id} onSelect={setSelectedId} /></div>
            </article>

            <article className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-2xl font-bold">🧠 Plain-language simplifier</h2>
              <p className="text-slate-300 mt-1">Local rules, no API key — paste an official alert:</p>
              <textarea aria-label="Official alert text" value={officialText} onChange={(e) => setOfficialText(e.target.value)} rows={4} className="w-full mt-3 p-3 rounded text-black" />
              <p className="mt-3 text-lg" aria-live="polite">{simplified.simplified}</p>
              <p className="mt-2"><strong>One action:</strong> {simplified.action}</p>
              <p className="text-slate-300 mt-1">Reading level: {simplified.readingLevel} · {simplified.wordCount} words</p>
              <button onClick={() => speak(simplified.simplified)} className="mt-3 bg-cyan-400 text-black px-4 py-2 rounded font-bold">🔊 Read simplified alert</button>
            </article>

            <article className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-2xl font-bold">📱 Offline SMS preview</h2>
              <p className="text-slate-300 mt-1">What a person with no data still receives:</p>
              <div className="mt-4 mx-auto max-w-xs bg-black border border-slate-600 rounded-[2rem] p-4">
                <p className="text-xs text-slate-400">SMS · now</p>
                <p className="mt-2 bg-slate-800 rounded-2xl p-3 text-sm">{sms.body}</p>
              </div>
              <p className="mt-3 text-center">{sms.chars} characters · {sms.segments} SMS segment{sms.segments > 1 ? 's' : ''}{sms.fitsOneSms ? ' · fits one SMS ✅' : ''}</p>
            </article>

            <article className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-2xl font-bold">📤 Shareable alert card</h2>
              <div className="mt-4 rounded-2xl p-5 bg-gradient-to-br from-slate-800 to-slate-950 border border-amber-300">
                <p className="uppercase text-amber-300">{selected.severity} · {selected.type}</p>
                <p className="text-2xl font-bold">{selected.area}</p>
                <p className="mt-2 text-lg">{selected.message[lang]}</p>
                <p className="mt-2"><strong>Do now:</strong> {selected.action}</p>
              </div>
              <button onClick={shareAlert} className="mt-4 bg-amber-300 text-black px-4 py-2 rounded font-bold">Share / copy alert card</button>
              {shareNote && <p className="mt-2" aria-live="polite">{shareNote}</p>}
            </article>

            <article className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-2xl font-bold">✅ Responder checklist</h2>
              <p className="text-slate-300 mt-1">{selected.type} · {selected.area} — {doneCount}/{checklist.length} done</p>
              <div className="h-3 bg-slate-800 rounded-full mt-3" role="progressbar" aria-valuenow={doneCount} aria-valuemax={checklist.length} aria-label="Checklist progress">
                <div className="h-3 bg-emerald-400 rounded-full" style={{ width: `${checklist.length ? (doneCount / checklist.length) * 100 : 0}%` }} />
              </div>
              <ul className="mt-4 space-y-2">
                {checklist.map((item) => {
                  const key = `${selected.id}:${item}`;
                  return (
                    <li key={item}>
                      <label className={checked[key] ? 'line-through text-slate-400' : ''}>
                        <input type="checkbox" checked={!!checked[key]} onChange={(e) => setChecked((c) => ({ ...c, [key]: e.target.checked }))} /> {item}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </article>

            <article className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
              <h2 className="text-2xl font-bold">🕐 Incident timeline</h2>
              <ol className="mt-4 space-y-3 border-l-2 border-slate-700 pl-4">
                {timelineEvents(alerts).map((e) => (
                  <li key={e.id}>
                    <span aria-hidden="true" style={{ color: SEVERITY_COLOR[e.severity] }}>●</span>{' '}
                    <strong>{e.when}</strong> — {e.label} <span className="uppercase text-slate-400">({e.severity})</span>
                  </li>
                ))}
              </ol>
              <h2 className="text-2xl font-bold mt-8">♿ Accessibility score: {a11y.score}/100</h2>
              <div className="h-3 bg-slate-800 rounded-full mt-3" role="progressbar" aria-valuenow={a11y.score} aria-valuemax={100} aria-label="Accessibility score">
                <div className="h-3 bg-cyan-400 rounded-full" style={{ width: `${a11y.score}%` }} />
              </div>
              <ul className="mt-3 text-slate-300 list-disc list-inside">
                {a11y.wins.map((w) => <li key={w}>{w}</li>)}
              </ul>
              <p className="text-slate-400 mt-2">Try calm mode, high contrast, Telugu/Hindi, panic mode or voice — the score moves.</p>
            </article>
          </section>
        </>
      )}

      <footer className="max-w-6xl mx-auto mt-10 text-slate-300">
        Inspired by spacecraft control, emergency communication, emotion-aware design and MotoMate. Demo only — always follow official local alerts.
      </footer>
    </main>
  );
}
