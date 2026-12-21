import {
  formatClock,
  incidentDuration,
  interpolate,
  minutesSince,
  normalizeStatus,
  parseStatusPayload,
  summarize,
  techEntries,
} from '../react/utils/status';

const publicAnswer = {
  readAt: '2026-12-21T10:00:00Z',
  stale: false,
  scope: 'public',
  overall: 'degraded',
  services: [
    {name: 'Site e loja', status: 'ok', days: Array(30).fill('ok'), lastCheckAt: '2026-12-21T10:00:00Z'},
    {name: 'Pagamentos', status: 'degraded', days: ['ok', 'degraded']},
    {name: '', status: 'down'},
  ],
  incidents: [
    {service: 'Site e loja', startedAt: '2026-12-19T10:00:00Z', endedAt: '2026-12-19T10:12:00Z', ongoing: false},
    {service: 'Pagamentos', startedAt: '2026-12-21T09:00:00Z', endedAt: null, ongoing: true},
  ],
};

describe('monitor status helpers', () => {
  it('rejects unusable answers instead of assuming all good', () => {
    expect(parseStatusPayload(null)).toBeNull();
    expect(parseStatusPayload('x')).toBeNull();
    expect(parseStatusPayload({error: 'status_unavailable'})).toBeNull();
  });

  it('parses the API contract: failing first, unnamed dropped, incidents newest first', () => {
    const data = parseStatusPayload(publicAnswer);
    expect(data.services.map(s => s.name)).toEqual(['Pagamentos', 'Site e loja']);
    expect(data.incidents.map(i => i.service)).toEqual(['Pagamentos', 'Site e loja']);
    expect(data.full).toBe(false);
    expect(data.stale).toBe(false);
    expect(data.readAt).toBe('2026-12-21T10:00:00Z');
  });

  it('public answer carries no visibility or tech even if a field leaks in malformed form', () => {
    const data = parseStatusPayload({...publicAnswer, services: [{name: 'A', status: 'ok', tech: 'x'}]});
    expect(data.services[0].tech).toBeUndefined();
    expect(data.services[0].visibility).toBeUndefined();
  });

  it('superadmin answer keeps visibility, tech and private incidents', () => {
    const data = parseStatusPayload({
      ...publicAnswer,
      scope: 'full',
      services: [{name: 'ERP', status: 'down', visibility: 'private', tech: {host: 'db', latency_ms: 900}}],
      incidents: [{service: 'ERP', startedAt: '2026-12-21T09:00:00Z', ongoing: true, visibility: 'private'}],
    });
    expect(data.full).toBe(true);
    expect(data.services[0].visibility).toBe('private');
    expect(techEntries(data.services[0].tech)).toEqual([
      {key: 'host', value: 'db'},
      {key: 'latency_ms', value: '900 ms'},
    ]);
    expect(data.incidents[0].private).toBe(true);
  });

  it('keeps the stale flag so the page never shows "all good" for an old reading', () => {
    expect(parseStatusPayload({...publicAnswer, stale: true}).stale).toBe(true);
  });

  it('normalizes English and legacy Portuguese states', () => {
    expect(normalizeStatus('down')).toBe('down');
    expect(normalizeStatus('fora')).toBe('down');
    expect(normalizeStatus('degradado')).toBe('degraded');
    expect(normalizeStatus('weird')).toBe('unknown');
  });

  it('summarizes the top line', () => {
    const base = parseStatusPayload(publicAnswer);
    expect(summarize(base)).toEqual({status: 'degraded', key: 'summaryDegraded', params: {n: 1}});
    expect(summarize({services: [{name: 'A', status: 'ok'}]}).key).toBe('summaryOk');
    expect(summarize({services: [{name: 'A', status: 'down'}]})).toEqual({
      status: 'down',
      key: 'summaryOneDown',
      params: {service: 'A'},
    });
    expect(summarize({services: [{name: 'A', status: 'unknown'}]}).key).toBe('summaryNoData');
    expect(summarize({services: []}).key).toBe('summaryNoData');
  });

  it('computes incident durations; ongoing counts until now, unknown end has none', () => {
    const now = new Date('2026-12-21T10:30:00Z').getTime();
    expect(incidentDuration({startedAt: '2026-12-19T10:00:00Z', endedAt: '2026-12-19T10:12:00Z'}, now)).toEqual({
      key: 'durationMinutes',
      params: {n: 12},
    });
    expect(incidentDuration({startedAt: '2026-12-21T09:00:00Z', endedAt: null, ongoing: true}, now)).toEqual({
      key: 'durationHours',
      params: {h: 1, m: 30},
    });
    expect(incidentDuration({startedAt: '2026-12-21T09:00:00Z', endedAt: null, ongoing: false}, now)).toBeNull();
  });

  it('formats times and minutes since the reading', () => {
    expect(formatClock('invalid')).toBe('');
    expect(formatClock(new Date(2026, 11, 21, 9, 5).toISOString())).toBe('09:05');
    const now = new Date('2026-12-21T10:07:30Z').getTime();
    expect(minutesSince('2026-12-21T10:00:00Z', now)).toBe(7);
    expect(minutesSince('2026-12-21T11:00:00Z', now)).toBe(0);
    expect(minutesSince(null, now)).toBeNull();
  });

  it('interpolates translated sentences', () => {
    expect(interpolate('Atualizado às {time} · há {n} min', {time: '10:00', n: 3})).toBe(
      'Atualizado às 10:00 · há 3 min',
    );
    expect(interpolate('{missing}', {})).toBe('{missing}');
  });
});
