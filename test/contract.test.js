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

// v3 tests (task-1) — must be RED until task-2 is implemented
const v3 = {
  id: "ADV-1004",
  region: "EU-EAST",
  severity: { level: "elevated" },
  altitude: { from: 200, to: 300, unit: "FL" },
  issued_at: "2026-12-22T23:40:00Z",
};

test("a v3 advisory is normalised and passes the contract (AC-1)", () => {
  const result = validateAdvisory(v3);
  assert.equal(result.risk_level, "elevated");
  assert.equal(result.alt_band, "FL200-FL300");
});

test("a v3 advisory with an invalid severity level is rejected (AC-3)", () => {
  const bad = { ...v3, severity: { level: "unknown" } };
  assert.throws(() => validateAdvisory(bad), ContractError);
});
