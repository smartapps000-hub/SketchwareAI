# Lean workflow: spend tokens on the work, not on re-reading (owner's rules, 5 Dec 2026)

One page, read on demand (about 1,500 tokens). Other files point here; they do not repeat it. It joins four rules the
owner already gave (M12 fresh sessions, M14 visual first, M15 model routing, M16 named markers,
`.claude/skills/design-skill/references/real-human-editing.md`) with the tools that make them cheap to follow.

## 1. Fresh session per video or task, clean handoff

- **Why one hour.** A session re-sends its whole history on every turn. The prompt cache that makes that cheap lasts
  one hour here; come back after a longer pause and the full history is paid again at the uncached price. A long
  session also carries stale dead ends.
- **Rule.** One video (or one task) = one session. Start a new session when the task changes, after about an hour of
  work, or when you were away for more than an hour. Never resume an old session just to "continue".
- **Handoff = a file, not the chat.** Before ending a session overwrite `video/docs/HANDOFF.md` (template inside:
  state, decisions, next step, commands, open questions, 25 lines at most) and commit it with the work. The next
  session starts from that file plus `git log -5`; it does not re-read the old conversation.
- **After a skill or asset sync** (a changed SKILL.md, a new font, new sources fetched): commit, update HANDOFF.md,
  start a fresh session. A skill is read when it is invoked; an edit made later is only seen by a session that starts
  after it.
- **First reads of a new session, in this order and no more:** `docs/HANDOFF.md`, `git log --oneline -5`, then only the
  file the task names. Not CLAUDE.md sections you do not need, not the whole `src/`, not `docs/teaser-blueprint.md`
  unless the task is a scene.

## 2. Model routing (choose at the start of the session)

| Work | Model | Examples |
|---|---|---|
| Daily Remotion / UI coding, copy, thumbnails, docs | **Sonnet** (default) | scenes, `videoData.ts` timings, new scripts, this repo's normal edits |
| Quick checks and small edits | **Haiku** | `check:text`, `tsc`, JSON / props edits, renaming, file listings, "does X exist" |
| Hard debugging, architecture | **Opus** (or **Fable** for the hardest) | a bug two Sonnet attempts did not fix, frame-exact sync puzzles, build-engine work |

- Escalate only after a real failed attempt, never "just in case"; step back down when the hard part is solved.
- **Installing or checking a skill: Sonnet.** Prefer the zero-token installs (upload `SKILL.md`, or add a GitHub repository as a marketplace and Sync) over asking Claude to install by prompt;
  external reference repos are vetted against our locked skills first (`docs/skill-install-notes.md`).
- A cache belongs to one model: pick the model when the session starts instead of switching in the middle. Cheap
  checks inside a long Sonnet session go to a Haiku **subagent** (`model: haiku`), which leaves the main history alone.
- **Token meter:** `/tokens` and `/tokens reset` exist only where the owner's status-bar / token-tracker mod is
  installed (M15); plain Claude Code has `/cost` and `/context` instead. Reset at the start of each video, read it at
  each checkpoint, note the total in HANDOFF.md. If a video passes about twice the number of the last one, stop and
  look for a loop (re-rendering, re-reading) before going on.

## 3. Scoped edits through named markers (M16)

- **`MARKERS` in `src/data/videoData.ts` is the only list of story beats.** Picture, captions, SFX and memes are placed
  against these names. A revision names the beat: "move MARKER_LOCKUP", not "the end part".
- Change a beat in `videoData.ts` (one line); never copy its number into a scene. Add a marker when a new beat needs
  one, with a comment saying what lands on it.
- **Touch only the segment's file.** Act 1 = `scenes/Act01.tsx`, vortex = `Act02`, reveal = `Act03`, finale = `Act04`,
  sting = `Sting.tsx`, thumbnails = `Thumbnails.tsx`, sound cues = `CUES` / `STING_CUES`. Open that one file and the
  data it reads; do not re-read the other scenes.
- **Look at the beat, not the video:**
  ```
  node scripts/marker.mjs list                          # all beats: seconds and frames, no browser, instant
  node scripts/marker.mjs MARKER_VORTEX_PEAK --around 0.2    # before / on / after, three stills in about 6 s
  node scripts/marker.mjs a3 29.5                       # an act (first / middle / last frame) and a time
  ```
  Output goes to `out/marker/` (git-ignored). Read the PNGs, not the code, to judge the change.

## 4. Visual first, sound second, with a gate between them (M14)

| Gate | What exists | Command | Cost | Pass when |
|---|---|---|---|---|
| 0 Plan | text only: beats, words, markers | edit `videoData.ts` | none | the owner reads the plan |
| 1 **Picture lock** | one contact sheet, no audio | `bash scripts/preview.sh` (or name beats: `... MARKER_LOCKUP 31.5`) | about 10 s | every beat reads at a glance; `check:text` and `tsc` clean |
| 2 Sound | cues placed on the locked picture | edit `CUES` / `STING_CUES` only; no picture edits now | none | cue times follow their markers |
| 3 Sample | 10 s half-res with sound + storyboard + audit sheet | `bash scripts/sample.sh` | about 1-2 min | the owner approves the sample |
| 4 Master | the full video | `STING=1 ./render.sh` | the expensive one | **only after the owner says "I'm ready"** |

- Never master audio on an unlocked picture: a retimed scene throws every cue and the loudness pass away.
- A picture change after gate 2 sends the work back to gate 1 for that beat only; re-run the sheet, not the sample.
- Re-render only what changed: stills for a visual, `--frames=a-b` for a range, the stem props
  (`props/sfx-stem.json`) for a sound-only pass. A full render to "see if it works" is a bug in the process.

## 5. Habits that keep the context small

- Search before you read (`grep -n` the name, then open that range); read a file once per session.
- Do not paste logs or whole files into the chat; give the path, or the failing lines.
- Big read-only sweeps go to a subagent that returns the conclusion (Explore), not the file dumps.
- `CLAUDE.md` (about 36k tokens, mostly the Android release history) is loaded into every session of this repository
  whatever the task, and the engine `SKILL.md` carries nearly the same text when invoked: a video session never needs to
  invoke the engine skill. Only the owner can shrink the always-loaded part (proposal in the session report).
- One video per session (CLAUDE.md section 13); the Android engine is another session.
