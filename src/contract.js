// The advisory contract validator. Accepts both feed v2 and feed v3 wire formats.
// v2 fields: risk_level (enum string), alt_band (string)
// v3 fields: severity.level (enum string), altitude.from/to/unit (flight levels)
// Records are normalised to the v2 canonical shape before validation, so connector.js
// and all other callers are unaffected.
export const RISK_LEVELS = new Set(["low", "elevated", "high"]);

export class ContractError extends Error {
  constructor(message) {
    super(message);
    this.name = "ContractError";
  }
}

/** Normalise a v3 advisory to the v2 canonical shape. Returns a shallow copy. */
function normaliseV3(advisory) {
  const norm = { ...advisory };
  norm.risk_level = advisory.severity?.level;
  const alt = advisory.altitude;
  norm.alt_band = `FL${alt?.from}-FL${alt?.to}`;
  delete norm.severity;
  delete norm.altitude;
  return norm;
}

/** Return true when the advisory carries v3 wire fields. */
function isV3(advisory) {
  return advisory != null &&
    typeof advisory === "object" &&
    typeof advisory.severity === "object" &&
    advisory.severity !== null &&
    !Object.prototype.hasOwnProperty.call(advisory, "risk_level");
}

export function validateAdvisory(advisory) {
  if (typeof advisory?.id !== "string") throw new ContractError("id missing");
  const record = isV3(advisory) ? normaliseV3(advisory) : advisory;
  if (!RISK_LEVELS.has(record.risk_level)) {
    throw new ContractError(`risk_level missing or invalid on ${record.id}`);
  }
  if (typeof record.alt_band !== "string") throw new ContractError(`alt_band missing on ${record.id}`);
  return record;
}
