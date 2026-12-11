# Agent Reach (third-party, MIT) - vetted install, 11 Dec 2026

- Source: https://github.com/Panniantong/Agent-Reach, commit `8d9ecc1f5521fe7d223cde782aaa4005695e2671` (v1.6.1, 24 Nov 2026). The skill text here is `agent_reach/skill/SKILL_en.md` (as SKILL.md) + `references/`, unchanged.
- Note: it is NOT part of affaan-m/ECC (grep for "agent reach" in ECC, commit 4adeee6, finds nothing); the owner's Short names it as a separate plugin.
- Vetting: NVIDIA SkillSpector 2.13.9 static scan (`skillspector scan <dir> --no-llm`, stripped environment): skill folder score 0, SAFE, 5/5 components. Manual review of the Python package (9.6 K lines): no eval / exec / shell=True; hosts only the platforms it reads, r.jina.ai / mcp.exa.ai (public web read / search), optional Groq / OpenAI keys for transcription, astral.sh and nodejs.org only inside `agent-reach add / setup`.
- The CLI is NOT in the repository (a cloud container is wiped). Install per session, in a venv outside the repo, from the reviewed commit, and never run `agent-reach setup / add / update` without the owner's word (they download more tools):
  ```
  git clone --depth 1 https://github.com/Panniantong/Agent-Reach /tmp/ar-src && git -C /tmp/ar-src rev-parse HEAD   # must print the commit above
  uv venv /tmp/ar-venv && uv pip install --python /tmp/ar-venv/bin/python -c /tmp/ar-src/constraints.txt /tmp/ar-src
  env -i HOME=/tmp/ar-home PATH=/usr/bin:/bin HTTPS_PROXY="$HTTPS_PROXY" SSL_CERT_FILE=/root/.ccr/ca-bundle.crt REQUESTS_CA_BUNDLE=/root/.ccr/ca-bundle.crt /tmp/ar-venv/bin/agent-reach reddit search "<query>" --backend public-web
  ```
- Measured here (cloud session, no browser, no logins): `reddit search --backend public-web` works (public pages, old posts included), `web search` (Exa) is available, `twitter search --backend public-web` returned no usable content, `instagram` only has the `opencli` backend = needs a logged-in browser, so it does not work in this container. Never ask the owner to paste a password or cookie into chat; "login" means the owner logs in himself in the tool's own browser window on his own computer.
- Read-only tool: it never posts, likes or comments. Never send project data, tokens or the ZIP password through it (queries go to third-party hosts).
