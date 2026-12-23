import assert from "node:assert/strict";
import { test } from "node:test";
import { ContractError, validateAdvisory } from "../src/contract.js";

const v2 = { id: "ADV-1001", region: "EU-EAST", risk_level: "elevated", alt_band: "FL200-FL300", issued_at: "2026-11-20T10:00:00Z" };

test("a v2 advisory passes the contract", () => {
  assert.deepEqual(validateAdvisory(v2), v2);
});

test("an advisory without risk_level is rejected", () => {
  const { risk_level, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

test("an advisory without alt_band is rejected", () => {
  const { alt_band, ...rest } = v2;
  assert.throws(() => validateAdvisory(rest), ContractError);
});

// Feed v3: risk_level → severity.level, alt_band → altitude { from, to, unit }
const v3 = { id: "ADV-1004", region: "EU", severity: { level: "high" }, altitude: { from: 200, to: 300, unit: "FL" }, issued_at: "2026-12-22T23:39:01Z" };

test("a v3 advisory passes the contract", () => {
  const result = validateAdvisory(v3);
  assert.equal(result.risk_level, "high");
  assert.equal(typeof result.alt_band, "string");
});
