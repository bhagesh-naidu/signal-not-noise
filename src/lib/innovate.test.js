import { describe, it, expect } from 'vitest';
import { simplifyAlert, smsPreview, shareText, responderChecklist, timelineEvents, accessibilityScore } from './innovate';
import { mockAlerts } from './alerts';

describe('innovate helpers', () => {
  it('simplifies jargon into plain language and finds the action', () => {
    const r = simplifyAlert('Residents are advised to move to higher ground immediately due to the fact that precipitation is causing inundation.');
    expect(r.simplified.toLowerCase()).not.toContain('precipitation');
    expect(r.simplified.toLowerCase()).toContain('rain');
    expect(r.action.toLowerCase()).toContain('move');
  });

  it('builds an SMS preview with segment count', () => {
    const sms = smsPreview(mockAlerts[0], 'en');
    expect(sms.body).toContain('Ongole');
    expect(sms.segments).toBeGreaterThanOrEqual(1);
    expect(sms.chars).toBe(sms.body.length);
  });

  it('share text carries type, area and action', () => {
    const t = shareText(mockAlerts[0], 'en');
    expect(t).toContain('Flood');
    expect(t).toContain('Do now:');
  });

  it('checklist is type-aware', () => {
    expect(responderChecklist(mockAlerts[0]).join(' ')).toMatch(/underpass|shelter/i);
  });

  it('timeline is newest first', () => {
    const events = timelineEvents(mockAlerts);
    expect(events[0].when).toBe('Now');
  });

  it('accessibility score rises with supports enabled', () => {
    const base = accessibilityScore({}).score;
    const full = accessibilityScore({ calm: true, contrast: true, lang: 'te', panic: true, voiceUsed: true }).score;
    expect(full).toBeGreaterThan(base);
    expect(full).toBeLessThanOrEqual(100);
  });
});
