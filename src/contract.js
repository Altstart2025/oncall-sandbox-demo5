// The v2 advisory contract. A record that does not match is rejected (fail closed).
export const RISK_LEVELS = new Set(["low", "elevated", "high"]);

export class ContractError extends Error {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
}

// Normalize a feed v3 record to v2 shape in-place.
// v3 renames: risk_level → severity.level, alt_band → altitude { from, to, unit }.
// v2 records pass through unchanged.
function normalizeToV2(advisory) {
  if (advisory.risk_level === undefined && advisory.severity?.level !== undefined) {
    advisory.risk_level = advisory.severity.level;
  }
  if (advisory.alt_band === undefined && advisory.altitude !== null && typeof advisory.altitude === "object") {
    const { from, to, unit } = advisory.altitude;
    advisory.alt_band = `${unit}${from}-${unit}${to}`;
  }
  return advisory;
}

export function validateAdvisory(advisory) {
  normalizeToV2(advisory);
  if (typeof advisory?.id !== "string") throw new ContractError("id missing");
  if (!RISK_LEVELS.has(advisory.risk_level)) {
    throw new ContractError(`risk_level missing or invalid on ${advisory.id}`);
  }
  if (typeof advisory.alt_band !== "string") throw new ContractError(`alt_band missing on ${advisory.id}`);
  return advisory;
}
