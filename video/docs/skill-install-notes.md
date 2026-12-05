# Installing skills and external skill repos (owner's notes from Lavin's tutorial, 5 Dec 2026)

Source: https://www.youtube.com/watch?v=Rpsq2pwTrzE (Lavin). Recorded from the owner's summary of it; this session did not re-watch the video, so the menu
names below are his wording and are not checked against the current Claude screens. This file **adds** to the workflow; it changes none of our locked rules
(`.claude/skills/design-skill/SKILL.md`, `.claude/skills/character-animator/`, the 16:9 1920 x 1080 / 60 fps Remotion engine, `src/engine/tokens.ts` brand tokens, Chitti).
Our own skills live in this repository (`.claude/skills/`) and stay the source of truth; nothing below installs over them.

## 1. Three install methods, cheapest first, and the model

| # | Method | Steps (owner's wording) | Token cost |
|---|---|---|---|
| 1 | **Upload the SKILL.md directly** | Plugins -> Add -> Upload Plugin, choose the `SKILL.md` | none (no model turn) |
| 2 | **Add a GitHub repository as a marketplace** | Plugins -> Add -> Add Marketplace -> Add from my repository, then Sync | none (no model turn) |
| 3 | Ask Claude to install it by prompt | write the request in a chat | tokens: last resort |

- **Prefer 1 and 2** wherever they work; use 3 only when the first two cannot do it.
- **Model: Sonnet, not Opus,** for installing and checking skills (same routing as `lean-workflow.md` section 2: Opus / Fable only after a real failed attempt).
- Installing a skill in the Plugins screen is not the same as editing one here: after a change to any in-repo skill, commit, update `HANDOFF.md`, start a fresh session
  (`lean-workflow.md` section 1).

## 2. Reference repositories: optional, vetted selectively, never wholesale

| Repository | Status |
|---|---|
| https://github.com/anthropics/skills | optional external reference; contents not read in this session |
| https://github.com/obra/superpowers | optional external reference; contents not read in this session |
| https://github.com/nextlevelbuilder/ui-ux-pro-max-skill | optional external reference; contents not read in this session |

Two promo links of the creator (a referral link and a hiring site) are logged in the private `sources/links.md` with the other non-YouTube / non-GitHub links; we do
not promote them in our videos or docs.

**Vetting checklist, before any idea is taken from one of them** (a conflict is decided by our locked rules, always):
1. Read it first (the owner can send a zip or a file; a cloud session reaches only the repositories attached to it). Read its licence file and note it.
2. Compare with `design-skill/SKILL.md`: own brands only and no look-alike logos (0c), Telugu phonetic English-letter on-screen text (0b), canvas `#F5F5F7`, ink `#111114`, accents
   `#FF7900` / `#FFC247`, Open Sauce One / Anton / Fraunces fonts, the 18 editing modules. A style generator, palette or font list that differs is not adopted.
3. Compare with `character-animator/`: Chitti is the owner's artwork, rigged from the image (never the flat picture pasted), four Tollywood archetypes, no third-party mascot.
4. Engine: video work stays Remotion, 1920 x 1080 at 60 fps, times in `videoData.ts`; Android engine work stays on the CLAUDE.md rules (no scripts or plugins run unreviewed).
5. Third-party media or text is never copied into this public repository (CLAUDE.md section 13): take the idea, write it in our words, keep the decision in `HANDOFF.md`.
6. Adopt one idea at a time, as a small separate commit, so it can be reverted without touching the locked rules.
