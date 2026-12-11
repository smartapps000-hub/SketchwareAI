# token-budget-advisor (third-party, MIT) - vetted copy, 11 Dec 2026

- Source: https://github.com/affaan-m/ECC, `skills/token-budget-advisor/SKILL.md`, commit `4adeee6732a12d1540f49a4d50a38ce8c97f9a53`, unchanged. This is the one ECC "token" skill that passed the scan; the rest of ECC (328 skills, hooks, agents) is NOT installed.
- Vetting: NVIDIA SkillSpector 2.13.9 `--no-llm`: score 7, LOW, recommendation SAFE (one MEDIUM "excessive agency" note on the shortcut table). Text only, no scripts.
- Behaviour: it triggers only when the owner asks about tokens / depth / "short version"; it then offers 25 / 50 / 75 / 100 % answers. It estimates, it does not measure. CLAUDE.md Rule N (heavy runs ask first) and Rule O (answer first) win over it.
- NOT installed on purpose: `strategic-compact` (SkillSpector CAUTION: it wires a context-monitoring hook into settings.json). ECC's `docs/token-optimization.md` is a settings guide (Sonnet default, Haiku subagents, effort level), not an installable plugin; this project already follows it through `video/docs/lean-workflow.md`.
