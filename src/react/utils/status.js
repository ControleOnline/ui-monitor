// Pure helpers for the public status page (app-community#2056). Rules live here, outside the components.
//
// Contract of our API GET /monitor/status (api-platform-common MonitorStatusView):
//   { readAt, stale, scope, overall, services[{ name, status, days[30], lastCheckAt, visibility?, tech? }],
//     incidents[{ service, startedAt, endedAt, ongoing, visibility? }] }
// `visibility` and `tech` only come in the superadmin (scope "full") answer.

export const REFRESH_MS = 60000;
export const HISTORY_DAYS = 30;

export const STATUSES = ['ok', 'degraded', 'down', 'unknown'];

// Older API answers (and C3PO itself) may still use the Portuguese keys.
const ALIASES = {
  degradado: 'degraded',
  fora: 'down',
  desconhecido: 'unknown',
};

export const normalizeStatus = value => {
  const key = String(value || '').trim().toLowerCase();
  const status = ALIASES[key] || key;
  return STATUSES.includes(status) ? status : 'unknown';
};

// Theme token + icon per state: color is never the only signal (icon + text always go along).
export const STATUS_META = {
  ok: {tone: 'success', icon: 'check-circle', labelKey: 'statusOk', label: 'Funcionando'},
  degraded: {tone: 'warning', icon: 'alert-triangle', labelKey: 'statusDegraded', label: 'Instável'},
  down: {tone: 'error', icon: 'x-circle', labelKey: 'statusDown', label: 'Fora do ar'},
  unknown: {tone: 'textSecondary', icon: 'help-circle', labelKey: 'statusUnknown', label: 'Sem leitura'},
};

const RANK = {down: 0, degraded: 1, unknown: 2, ok: 3};

const text = value => (typeof value === 'string' ? value.trim() : '');
const isoOrNull = value => {
  const raw = text(value);
  return raw !== '' && !Number.isNaN(new Date(raw).getTime()) ? raw : null;
};

const parseService = item => {
  const service = {
    name: text(item.name),
    status: normalizeStatus(item.status),
    days: (Array.isArray(item.days) ? item.days : []).slice(-HISTORY_DAYS).map(normalizeStatus),
    lastCheckAt: isoOrNull(item.lastCheckAt),
  };
  if (item.visibility === 'private' || item.visibility === 'public') {
    service.visibility = item.visibility;
  }
  if (item.tech && typeof item.tech === 'object' && !Array.isArray(item.tech)) {
    service.tech = item.tech;
  }
  return service;
};

const parseIncident = item => ({
  service: text(item.service),
  startedAt: isoOrNull(item.startedAt),
  endedAt: isoOrNull(item.endedAt),
  ongoing: item.ongoing === true,
  private: item.visibility === 'private',
});

const objects = value => (Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : []);

// Returns null for an unusable answer so the page shows "could not load" instead of a false "all good".
export const parseStatusPayload = payload => {
  if (!payload || typeof payload !== 'object' || !Array.isArray(payload.services)) return null;

  const services = objects(payload.services)
    .map(parseService)
    .filter(service => service.name !== '')
    .sort((a, b) => RANK[a.status] - RANK[b.status] || a.name.localeCompare(b.name));

  const incidents = objects(payload.incidents)
    .map(parseIncident)
    .filter(incident => incident.service !== '' && incident.startedAt)
    .sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1));

  return {
    readAt: isoOrNull(payload.readAt),
    stale: payload.stale === true,
    full: payload.scope === 'full',
    overall: normalizeStatus(payload.overall),
    services,
    incidents,
  };
};

// Summary line of the top card: which sentence and which state color to show.
export const summarize = data => {
  const down = data.services.filter(service => service.status === 'down');
  const degraded = data.services.filter(service => service.status === 'degraded');
  if (data.services.length === 0) return {status: 'unknown', key: 'summaryNoData', params: {}};
  if (down.length === 1) return {status: 'down', key: 'summaryOneDown', params: {service: down[0].name}};
  if (down.length > 1) return {status: 'down', key: 'summaryManyDown', params: {n: down.length}};
  if (degraded.length > 0) return {status: 'degraded', key: 'summaryDegraded', params: {n: degraded.length}};
  if (data.services.every(service => service.status === 'ok')) return {status: 'ok', key: 'summaryOk', params: {}};
  return {status: 'unknown', key: 'summaryNoData', params: {}};
};

const pad = value => String(value).padStart(2, '0');

// HH:MM in the visitor's local time; '' for an invalid instant.
export const formatClock = value => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// DD/MM HH:MM in the visitor's local time; '' for an invalid instant.
export const formatDayClock = value => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)} ${formatClock(value)}`;
};

// Whole minutes since `value` (never negative); null for an invalid instant.
export const minutesSince = (value, now = Date.now()) => {
  const time = value ? new Date(value).getTime() : NaN;
  if (Number.isNaN(time)) return null;
  return Math.max(0, Math.floor((now - time) / 60000));
};

// Incident duration as { key, params } for translation: "{n} min" or "{h} h {m} min".
// An ongoing incident counts until now; a resolved one without end time has no duration.
export const incidentDuration = (incident, now = Date.now()) => {
  const start = new Date(incident.startedAt).getTime();
  const end = incident.endedAt ? new Date(incident.endedAt).getTime() : incident.ongoing ? now : NaN;
  if (Number.isNaN(start) || Number.isNaN(end)) return null;
  const minutes = Math.max(0, Math.round((end - start) / 60000));
  if (minutes < 60) return {key: 'durationMinutes', params: {n: minutes}};
  return {key: 'durationHours', params: {h: Math.floor(minutes / 60), m: minutes % 60}};
};

// Replaces {name} placeholders of a translated sentence.
export const interpolate = (sentence, params = {}) =>
  String(sentence || '').replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match,
  );

// Only the whitelisted technical fields shown to superadmin, as label/value pairs.
export const techEntries = tech =>
  ['host', 'version', 'latency_ms']
    .filter(key => tech && (typeof tech[key] === 'string' || typeof tech[key] === 'number'))
    .map(key => ({key, value: key === 'latency_ms' ? `${tech[key]} ms` : String(tech[key])}));
