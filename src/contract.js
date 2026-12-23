// The advisory contract. Accepts feed v2 (risk_level, alt_band) and feed v3
// (severity.level, altitude). Both are normalised to v2-shaped objects so
// downstream consumers always see risk_level and alt_band.
export const RISK_LEVELS = new Set(["low", "elevated", "high"]);

export class ContractError extends Error {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
}

// Normalise a raw feed record to v2 field names before validation.
// Returns a new object; never mutates the caller's record.
function normalise(advisory) {
  if (advisory == null) return advisory;
  const out = { ...advisory };
  // v3 → v2: severity.level → risk_level
  if (out.risk_level === undefined && out.severity?.level !== undefined) {
    out.risk_level = out.severity.level;
  }
  // v3 → v2: altitude { from, to, unit } → alt_band string, e.g. "FL200-FL300"
  if (out.alt_band === undefined && out.altitude != null && typeof out.altitude === "object") {
    const { from, to, unit = "FL" } = out.altitude;
    out.alt_band = `${unit}${from}-${unit}${to}`;
  }
  return out;
}

export function validateAdvisory(advisory) {
  const rec = normalise(advisory);
  if (typeof rec?.id !== "string") throw new ContractError("id missing");
  if (!RISK_LEVELS.has(rec.risk_level)) {
    throw new ContractError(`risk_level missing or invalid on ${rec.id}`);
  }
  if (typeof rec.alt_band !== "string") throw new ContractError(`alt_band missing on ${rec.id}`);
  return rec;
}
