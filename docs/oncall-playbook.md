# On-call playbook

## INC-0001: ContractError: risk_level missing or invalid on ADV-1004

**Seen:** ContractError: risk_level missing or invalid on ADV-1004
**Cause:** The upstream advisory feed provider silently broke the contract at 2026-12-22T23:39:01Z by publishing feed v3, which renamed `risk_level` to `severity.level` and `alt_band` to `altitude`. Our service validates incoming records against the v2 contract (which requires `risk_level`), so every v3 record is now rejected with a ContractError. No code change on our side is involved.
**Tags:** upstream-change
**Mitigation that worked:** Mark advisory data as delayed
**Fix:** https://github.com/Altstart2025/oncall-sandbox-demo5/pull/3
