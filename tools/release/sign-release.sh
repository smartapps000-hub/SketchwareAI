#!/usr/bin/env bash
# v2.1.7: signs a release APK with the private release key through APK Signature Scheme v3 key rotation.
#   v2 block: the public test key (testkey.keystore): Android 8.0-8.1 read only v2, so it must stay the old key for
#             the installed versions there to update in place.
#   v3 block: the private key with the rotation lineage (sketchware-ai.lineage: test key -> private key),
#             for Android 9 (API 28) and newer: installed versions update in place, and only the private key can sign
#             a later release those phones accept.
# The private key and the lineage are never in the repository (owner's rule). Pass them from outside:
#   SWAI_KEYSTORE=/path/release-private.jks SWAI_KEYSTORE_PASS_FILE=/path/release-private.pass \
#   SWAI_LINEAGE=/path/sketchware-ai.lineage tools/release/sign-release.sh <in.apk> <out.apk>
# (the password file holds the keystore password on one line, no newline needed; the key password is the same:
# a PKCS12 store). Alias: sketchware-ai-release (override with SWAI_KEY_ALIAS).
set -euo pipefail
IN=${1:?input apk}
OUT=${2:?output apk}
ROOT=$(cd "$(dirname "$0")/../.." && pwd)
KS=${SWAI_KEYSTORE:?SWAI_KEYSTORE: path of release-private.jks}
PASS=${SWAI_KEYSTORE_PASS_FILE:?SWAI_KEYSTORE_PASS_FILE: file with the keystore password}
ALIAS=${SWAI_KEY_ALIAS:-sketchware-ai-release}
BT=${BUILD_TOOLS:-/opt/android-sdk/build-tools/36.1.0}
LINEAGE=${SWAI_LINEAGE:?SWAI_LINEAGE: path of sketchware-ai.lineage}
for f in "$KS" "$PASS" "$LINEAGE"; do
  case "$(cd "$(dirname "$f")" && pwd)/" in "$ROOT"/*) echo "refusing: $f is inside the repository" >&2; exit 2;; esac
done
unset JAVA_TOOL_OPTIONS
# any failed step leaves no output APK behind
trap 'rm -f "$OUT"' ERR
"$BT/apksigner" sign --in "$IN" --out "$OUT" --alignment-preserved \
  --v1-signing-enabled false --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false \
  --ks "$ROOT/testkey.keystore" --ks-key-alias testkey --ks-pass pass:testkey --key-pass pass:testkey \
  --next-signer --ks "$KS" --ks-key-alias "$ALIAS" --ks-pass "file:$PASS" \
  --lineage "$LINEAGE" --rotation-min-sdk-version 28
# what each Android version sees: 26-27 the test key (v2), 28+ the private key (v3; 32/33 = the v3.0 / v3.1 boundary).
# Anything else stops here: an APK the release's phones would not trust is never handed on.
TEST=a40da80a59d170caa950cf15c18c454d47a39b26989d8b640ecd745ba71bf5dc
PRIVATE=29377c7ef0105b25cc1ed51a281bb8279cb06fe8ed762485863c503081258f7c
for sdk in 26 27 28 30 32 33 34 35 36; do
  got=$("$BT/apksigner" verify --min-sdk-version $sdk --max-sdk-version $sdk --print-certs "$OUT" 2>/dev/null | grep -m1 'certificate SHA-256 digest' | awk '{print $NF}' || true)
  want=$PRIVATE; [ $sdk -lt 28 ] && want=$TEST
  printf 'API %s: %s\n' "$sdk" "${got:-verify failed}"
  [ "$got" = "$want" ] || { echo "WRONG SIGNER for API $sdk (want $want)" >&2; rm -f "$OUT"; exit 3; }
done
"$BT/zipalign" -c -P 16 4 "$OUT" || { echo "not 16 KB aligned" >&2; rm -f "$OUT"; exit 4; }
echo "zipalign -P 16: ok"
