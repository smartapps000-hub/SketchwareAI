#!/usr/bin/env python3
"""pc.py - zero-dependency prompts.chat client for AiTechApp sessions.

Why it exists: a `prompts-chat` MCP server added to .mcp.json only shows up as
`mcp__prompts-chat__*` tools after the session restarts. This script speaks the
same stateless JSON-RPC endpoint (https://prompts.chat/api/mcp) from Bash, so the
skill works in the session that is already running, and it falls back to the REST
API (https://prompts.chat/api/prompts) when the MCP endpoint is unreachable.

Read-only. It never sends an API key and never calls save_* tools.

Usage (run with python3 -I):
  pc.py tools                              list the MCP tools the server offers
  pc.py search "<keywords>" [--type TEXT|SKILL|IMAGE|VIDEO|AUDIO|TASTE] [--tag T] [--category C] [--limit N]
  pc.py get <id> [--var name=value ...] [--full]
  pc.py skills "<keywords>" [--limit N]    search Agent Skills
  pc.py skill <id>                         list a skill's files; add --full for SKILL.md text
  pc.py bots "<keywords>"                  search the bots directory
  pc.py sweep thumbnail|script|edit|shorts [--limit N]
                                           preset queries, de-duplicated, ranked by domain
                                           keywords found in title / description / preview
                                           (the library is noisy: single words like "hook"
                                           or "title" return cooking and DevOps items)
  add --json to print raw JSON instead of the compact view.

prompts.chat search is a plain keyword match: a long phrase ("youtube thumbnail") can
return 0 while "thumbnail" returns 10. Search one or two words at a time.
"""
import argparse
import json
import os
import ssl
import sys
import urllib.error
import urllib.parse
import urllib.request

MCP = "https://prompts.chat/api/mcp"
REST = "https://prompts.chat/api/prompts"
UA = "aitechapp-pc/1.0"

# Domain presets for `sweep`: queries to run, and words that make a hit relevant.
DOMAINS = {
    "thumbnail": (
        ["thumbnail", "youtube", "cover", "poster", "ctr", "title"],
        ["thumbnail", "youtube", "ctr", "click", "cover art", "high-contrast", "focal"],
    ),
    "script": (
        ["youtube script", "video script", "hook", "retention", "storytelling", "explainer", "tutorial"],
        ["script", "hook", "retention", "curiosity", "youtube", "voiceover", "narrat", "explainer"],
    ),
    "edit": (
        ["video editing", "motion graphics", "kinetic", "caption", "storyboard", "montage", "transition"],
        ["edit", "motion", "kinetic", "caption", "storyboard", "cut", "transition", "timeline", "b-roll"],
    ),
    "shorts": (
        ["shorts", "reel", "tiktok", "vertical", "short-form", "viral"],
        ["short", "reel", "tiktok", "vertical", "9:16", "viral", "hook"],
    ),
}


def _ctx():
    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE") or "/root/.ccr/ca-bundle.crt"
    if os.path.exists(ca):
        return ssl.create_default_context(cafile=ca)
    return ssl.create_default_context()


def _post(body, timeout=40):
    req = urllib.request.Request(
        MCP,
        data=json.dumps(body).encode(),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "User-Agent": UA,
        },
    )
    with urllib.request.urlopen(req, timeout=timeout, context=_ctx()) as r:
        raw = r.read().decode("utf-8", "replace")
    raw = raw.strip()
    if raw.startswith("event:") or raw.startswith("data:"):  # SSE framing
        for line in raw.splitlines():
            if line.startswith("data:"):
                raw = line[5:].strip()
                break
    return json.loads(raw)


def rpc(method, params=None, rid=1):
    body = {"jsonrpc": "2.0", "id": rid, "method": method}
    if params is not None:
        body["params"] = params
    out = _post(body)
    if "error" in out:
        raise RuntimeError(out["error"])
    return out["result"]


def tool(name, args):
    res = rpc("tools/call", {"name": name, "arguments": args})
    if res.get("isError"):
        raise RuntimeError(res["content"][0].get("text", "tool error"))
    if res.get("structuredContent") is not None:
        return res["structuredContent"]
    return json.loads(res["content"][0]["text"])


def rest_get(path, params):
    url = path + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=40, context=_ctx()) as r:
        return json.loads(r.read().decode("utf-8", "replace"))


def search_prompts(query, limit=10, type_=None, tag=None, category=None):
    args = {"query": query, "limit": limit}
    if type_:
        args["type"] = type_
    if tag:
        args["tag"] = tag
    if category:
        args["category"] = category
    try:
        return tool("search_prompts", args).get("prompts", []), "mcp"
    except Exception as e:  # MCP blocked or down: REST fallback (zero-dependency query)
        sys.stderr.write("[pc] MCP failed (%s); using REST fallback\n" % e)
        data = rest_get(REST, {"q": query, "perPage": limit})
        out = []
        for p in data.get("prompts", []):
            out.append({
                "id": p.get("id"), "title": p.get("title"), "description": p.get("description"),
                "contentPreview": (p.get("content") or "")[:300], "type": p.get("type"),
                "votes": p.get("voteCount", p.get("votes", 0)), "tags": [], "link": "",
            })
        return out, "rest"


def show_hits(hits, via):
    print("# %d hit(s) via %s" % (len(hits), via))
    for p in hits:
        print("- %s | %s | votes %s | %s | %s" % (
            p.get("id"), p.get("type"), p.get("votes"), (p.get("title") or "")[:90],
            ",".join(p.get("tags") or [])[:60]))
        d = (p.get("description") or "").replace("\n", " ")
        if d:
            print("    " + d[:160])


def cmd_sweep(domain, limit):
    queries, keys = DOMAINS[domain]
    seen = {}
    via = "mcp"
    for q in queries:
        hits, via = search_prompts(q, limit=limit)
        for p in hits:
            seen.setdefault(p["id"], p)
    scored = []
    for p in seen.values():
        text = " ".join([p.get("title") or "", p.get("description") or "", p.get("contentPreview") or ""]).lower()
        score = sum(1 for k in keys if k in text)
        if score:
            scored.append((score, p.get("votes") or 0, p))
    scored.sort(key=lambda t: (-t[0], -t[1]))
    show_hits([p for _, _, p in scored], via)
    print("# %d of %d unique hits matched the %s keywords" % (len(scored), len(seen), domain))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("tools")
    for name in ("search", "skills", "bots"):
        s = sub.add_parser(name)
        s.add_argument("query")
        s.add_argument("--limit", type=int, default=10)
        s.add_argument("--type")
        s.add_argument("--tag")
        s.add_argument("--category")
    g = sub.add_parser("get")
    g.add_argument("id")
    g.add_argument("--var", action="append", default=[])
    g.add_argument("--full", action="store_true")
    k = sub.add_parser("skill")
    k.add_argument("id")
    k.add_argument("--full", action="store_true")
    w = sub.add_parser("sweep")
    w.add_argument("domain", choices=sorted(DOMAINS))
    w.add_argument("--limit", type=int, default=10)
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()

    try:
        if a.cmd == "tools":
            for t in rpc("tools/list")["tools"]:
                print("%-22s %s" % (t["name"], (t.get("description") or "")[:100].replace("\n", " ")))
        elif a.cmd == "search":
            hits, via = search_prompts(a.query, a.limit, a.type, a.tag, a.category)
            print(json.dumps(hits, indent=1, ensure_ascii=False)) if a.json else show_hits(hits, via)
        elif a.cmd == "skills":
            res = tool("search_skills", {"query": a.query, "limit": a.limit})
            print(json.dumps(res, indent=1, ensure_ascii=False)) if a.json else show_hits(res.get("skills", res.get("prompts", [])), "mcp")
        elif a.cmd == "bots":
            res = tool("search_bots", {"query": a.query, "limit": a.limit})
            print(json.dumps(res, indent=1, ensure_ascii=False))
        elif a.cmd == "get":
            args = {"id": a.id}
            if a.var:
                args["variables"] = dict(v.split("=", 1) for v in a.var)
            res = tool("get_prompt", args)
            if a.json:
                print(json.dumps(res, indent=1, ensure_ascii=False))
            else:
                print("# %s (%s) by %s - %s" % (res.get("title"), res.get("type"), res.get("author"), res.get("link")))
                print("# variables: %s" % ", ".join(v if isinstance(v, str) else v.get("name", "?") for v in res.get("variables") or []))
                body = res.get("content") or ""
                print(body if a.full else body[:1500] + ("\n... [%d more chars, use --full]" % (len(body) - 1500) if len(body) > 1500 else ""))
        elif a.cmd == "skill":
            res = tool("get_skill", {"id": a.id})
            if a.json or a.full:
                print(json.dumps(res, indent=1, ensure_ascii=False))
            else:
                print("# %s by %s" % (res.get("title"), res.get("author")))
                for f in res.get("files", []):
                    print("  - %s (%d chars)" % (f.get("filename"), len(f.get("content") or "")))
        elif a.cmd == "sweep":
            cmd_sweep(a.domain, a.limit)
    except (urllib.error.URLError, RuntimeError, ValueError) as e:
        sys.stderr.write("[pc] error: %s\n" % e)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
