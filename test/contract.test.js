import assert from "node:assert/strict";
import { test } from "node:test";
import { ContractError, validateAdvisory } from "../src/contract.js";

const v2 = { id: "ADV-1001", region: "EU-EAST", risk_level: "elevated", alt_band: "FL200-FL300", issued_at: "2026-11-20T10:00:00Z" };
const v3 = { id: "ADV-1004", region: "EU-EAST", severity: { level: "high" }, altitude: { from: 200, to: 300, unit: "FL" }, issued_at: "2026-12-22T23:39:01Z" };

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

test("a v3 advisory (severity.level + altitude object) is accepted", () => {
  assert.doesNotThrow(() => validateAdvisory({ ...v3 }));
});

test("a v3 advisory is normalized to v2 shape", () => {
  const result = validateAdvisory({ ...v3 });
  assert.equal(typeof result.risk_level, "string");
  assert.equal(typeof result.alt_band, "string");
});
