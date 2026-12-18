import { parseStatusPayload, formatLocalDateTime, normalizeStatus } from "../react/utils/status";

describe("monitor status helpers", () => {
  it("returns null for empty or invalid payloads", () => {
    expect(parseStatusPayload(null)).toBeNull();
    expect(parseStatusPayload({ services: [] })).toBeNull();
    expect(parseStatusPayload("x")).toBeNull();
  });

  it("orders failing services first and normalizes unknown states", () => {
    const out = parseStatusPayload({
      generated_at: "2026-12-18T10:00:00Z",
      status: "degradado",
      services: [
        { name: "B", status: "ok", last_check_at: "2026-12-18T10:00:00Z", last_incident_at: null },
        { name: "A", status: "fora", last_check_at: "2026-12-18T10:00:00Z", last_incident_at: "2026-12-18T09:00:00Z" },
        { name: "C", status: "weird" },
      ],
    });
    expect(out.services.map((s) => s.name)).toEqual(["A", "C", "B"]);
    expect(out.services[1].status).toBe("desconhecido");
    expect(normalizeStatus("OK")).toBe("ok");
  });

  it("formats invalid dates as empty", () => {
    expect(formatLocalDateTime("nope")).toBe("");
    expect(formatLocalDateTime(null)).toBe("");
    expect(formatLocalDateTime("2026-12-18T10:00:00Z", "pt-BR")).toMatch(/18\/12\/2026|18\/12\/26/);
  });
});
