// Pure helpers for the public status page: keep rules here, outside the component.
export const REFRESH_MS = 60000;

const KNOWN = ["ok", "degradado", "fora", "desconhecido"];

export const normalizeStatus = (value) => {
  const key = String(value || "").trim().toLowerCase();
  return KNOWN.includes(key) ? key : "desconhecido";
};

// Maps a state to a theme color key and a text/icon sign (color is never the only signal).
export const STATUS_META = {
  ok: { label: "Tudo funcionando", short: "Operacional", tone: "success", icon: "check-circle" },
  degradado: { label: "Instabilidade em alguns serviços", short: "Instável", tone: "warning", icon: "alert-circle" },
  fora: { label: "Serviços fora do ar", short: "Fora do ar", tone: "error", icon: "close-circle" },
  desconhecido: { label: "Situação desconhecida", short: "Desconhecido", tone: "textSecondary", icon: "help-circle" },
};

const RANK = { fora: 0, degradado: 1, desconhecido: 2, ok: 3 };

// Returns null for an empty or unusable payload so the page can show a friendly message.
export const parseStatusPayload = (payload) => {
  const body = payload && typeof payload === "object" ? payload : null;
  if (!body || !Array.isArray(body.services) || body.services.length === 0) return null;

  const services = body.services
    .filter((item) => item && typeof item === "object" && String(item.name || "").trim() !== "")
    .map((item) => ({
      name: String(item.name).trim(),
      status: normalizeStatus(item.status),
      lastCheckAt: item.last_check_at || null,
      lastIncidentAt: item.last_incident_at || null,
    }))
    .sort((a, b) => RANK[a.status] - RANK[b.status] || a.name.localeCompare(b.name));

  if (services.length === 0) return null;
  return {
    generatedAt: body.generated_at || null,
    status: normalizeStatus(body.status),
    services,
  };
};

// Formats an ISO instant in the visitor local time zone; invalid values give an empty string.
export const formatLocalDateTime = (value, locale) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale || undefined, { dateStyle: "short", timeStyle: "medium" }).format(date);
};
