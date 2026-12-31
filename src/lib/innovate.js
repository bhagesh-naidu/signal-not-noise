// Local, rule-based "AI-style" helpers. No network, no API key:
// transparent rules a student can explain line-by-line in an interview.

const JARGON = [
  [/\butilise\b/gi, 'use'],
  [/\butilize\b/gi, 'use'],
  [/\bcommence\b/gi, 'start'],
  [/\bterminate\b/gi, 'end'],
  [/\bapproximately\b/gi, 'about'],
  [/\bimmediately\b/gi, 'now'],
  [/\bpersons\b/gi, 'people'],
  [/\bresidents are advised to\b/gi, 'please'],
  [/\bit is advised that\b/gi, 'please'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\bin the event of\b/gi, 'if'],
  [/\bprior to\b/gi, 'before'],
  [/\bsubsequent to\b/gi, 'after'],
  [/\bevacuated\b/gi, 'moved to safety'],
  [/\bprecautionary measures\b/gi, 'safety steps'],
  [/\bmeteorological\b/gi, 'weather'],
  [/\bprecipitation\b/gi, 'rain'],
  [/\binundation\b/gi, 'flooding'],
  [/\bwaterlogging\b/gi, 'water on roads'],
];

const ACTION_VERBS = ['move', 'avoid', 'stay', 'carry', 'wear', 'keep', 'download', 'go', 'leave', 'drink', 'call'];

/** Simplify an official-sounding alert into plain language, locally. */
export function simplifyAlert(text = '') {
  let out = String(text).trim().replace(/\s+/g, ' ');
  for (const [pattern, plain] of JARGON) out = out.replace(pattern, plain);
  // Split long sentences at commas/semicolons so each line is one idea.
  const sentences = out
    .split(/(?<=[.!?])\s+/)
    .flatMap((s) => (s.length > 90 ? s.split(/;\s*|,\s+(?=(?:and|but|so)\s)/) : [s]))
    .map((s) => s.trim().replace(/^(and|but|so)\s+/i, ''))
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .map((s) => (/[.!?]$/.test(s) ? s : `${s}.`));
  const simplified = sentences.join(' ');
  const action =
    sentences.find((s) => ACTION_VERBS.some((v) => new RegExp(`\\b${v}\\b`, 'i').test(s))) ||
    'Follow official local alerts.';
  const words = simplified.split(/\s+/).filter(Boolean);
  const avgWord = words.length ? words.join('').length / words.length : 0;
  const readingLevel = avgWord <= 4.5 && words.length <= 25 ? 'Easy' : avgWord <= 5.5 ? 'Medium' : 'Hard';
  return { simplified, action, readingLevel, wordCount: words.length };
}

/** Offline SMS-style preview: what survives on a 2G phone with no data. */
export function smsPreview(alert, lang = 'en') {
  const body = `ALERT ${alert.severity.toUpperCase()} ${alert.type} ${alert.area}: ${alert.message[lang] || alert.message.en} Do: ${alert.action}`;
  const segments = Math.max(1, Math.ceil(body.length / 160));
  return { body, chars: body.length, segments, fitsOneSms: body.length <= 160 };
}

export function shareText(alert, lang = 'en') {
  return `⚠ ${alert.type} — ${alert.area} (${alert.severity})\n${alert.message[lang] || alert.message.en}\nDo now: ${alert.action}\n— Signal Not Noise (demo, follow official alerts)`;
}

/** Responder checklist generated from the alert type. */
export function responderChecklist(alert) {
  const base = ['Confirm source is official', 'Check who is affected', 'Send plain-language update', 'Log time and decision'];
  const byType = {
    Flood: ['Mark low roads / underpasses closed', 'Open higher-ground shelter', 'Check medicines + drinking water'],
    'Air quality': ['Advise masks for sensitive people', 'Check school outdoor activity', 'Re-check AQI in 2 hours'],
    'Space weather': ['Warn GPS-dependent teams', 'Switch to offline maps', 'Monitor signal recovery'],
  };
  return [...(byType[alert.type] || []), ...base];
}

/** Incident timeline, newest first, from issuedMinutesAgo on each alert. */
export function timelineEvents(alerts) {
  return [...alerts]
    .sort((a, b) => (a.issuedMinutesAgo ?? 999) - (b.issuedMinutesAgo ?? 999))
    .map((a) => ({
      id: a.id,
      when: (a.issuedMinutesAgo ?? 0) === 0 ? 'Now' : `${a.issuedMinutesAgo} min ago`,
      label: `${a.type} · ${a.area}`,
      severity: a.severity,
    }));
}

/**
 * Accessibility score for the current settings — makes inclusion measurable
 * instead of a claim. Each enabled support adds points.
 */
export function accessibilityScore({ calm = false, contrast = false, lang = 'en', panic = false, voiceUsed = false } = {}) {
  let score = 40; // baseline: skip link, focus ring, live region, semantic headings
  const wins = ['Skip link + visible focus', 'Live region for updates'];
  if (contrast) { score += 15; wins.push('High contrast on'); }
  if (calm) { score += 15; wins.push('Calm / reduced motion on'); }
  if (lang !== 'en') { score += 10; wins.push('Local-language alerts'); }
  if (panic) { score += 10; wins.push('Panic mode: one action only'); }
  if (voiceUsed) { score += 10; wins.push('Voice readout used'); }
  return { score: Math.min(100, score), wins };
}

export const PANIC_STEPS = [
  'Breathe in slowly for 4 counts.',
  'Breathe out slowly for 6 counts.',
  'Read only the one action below.',
  'Tell one person where you are.',
];
