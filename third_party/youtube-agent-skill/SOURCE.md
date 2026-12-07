# youtube-agent-skill (third party, vendored unchanged)

- Source: https://github.com/Jakeschincariol/youtube-agent-skill
- Commit: `a2feb21` ("The YouTube agent skill: eleven skills, six tools"), plugin version 1.0.0
- Author: Jake Schincariol. Licence: MIT (see `LICENSE` next to this file; the notice must stay with every copy).
- Installed 7 Dec 2026 into `.claude/skills/yt-*` (11 folders, copied byte for byte: `diff -r` against the source commit is empty).
- Reviewed before install: every SKILL.md, `hooks.json` and the six Python tools. The tools use only the Python standard
  library, read the files given on the command line, write nothing, and make no network, subprocess or eval calls.
- Do not edit the vendored files. Our rules and the project's adjustments live in `CLAUDE.md` section 14, Rule H, and in
  `.claude/youtube/voice.md`. To upgrade: re-clone, review the diff, copy the `yt-*` folders over, update the commit above.
- `voice.template.md` is the upstream template the skills ask for; the filled-in file is `.claude/youtube/voice.md`.
