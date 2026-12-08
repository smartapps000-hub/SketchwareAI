#!/usr/bin/env bash
# Turns on the repository's hooks for THIS clone (core.hooksPath is local config, so every new session / clone runs this once).
set -eu
root="$(git rev-parse --show-toplevel)"
git -C "$root" config core.hooksPath .githooks
chmod +x "$root/.githooks/pre-push" "$root/video/scripts/secret-scan.sh"
echo "hooks on: core.hooksPath = $(git -C "$root" config --get core.hooksPath)"
bash "$root/video/scripts/secret-scan.sh" --selftest | tail -1
