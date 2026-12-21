#!/bin/bash
# WinLabUI on one iOS simulator: the token tests, then the catalogue (swift/Catalog) rendered to screenshots in
# light and dark, exported to swift/build/shots/<appearance>/<n>-<screen>.png. CI runs it on a macOS runner;
# on a Mac with a simulator: SIM=<udid> scripts/catalog.sh.
set -euo pipefail
cd "$(dirname "$0")/.."
SIM=${SIM:-$(xcrun simctl list devices available -j | python3 -c '
import json, sys
phones = [d for runtime, ds in json.load(sys.stdin)["devices"].items() if "iOS" in runtime
          for d in ds if d["name"].startswith("iPhone") and "Pro" in d["name"] and "Max" not in d["name"]]
print(phones[-1]["udid"])')}
xcrun simctl boot "$SIM" 2>/dev/null || true
xcrun simctl bootstatus "$SIM" -b >/dev/null
trap 'xcrun simctl shutdown "$SIM" 2>/dev/null || true' EXIT
build=$PWD/swift/build

# The package's own tests (colours against app/globals.css, the message Markdown).
xcodebuild test -scheme WinLabUI -destination "id=$SIM" -derivedDataPath "$build/pkg" -quiet

cd swift/Catalog
xcodegen generate -q
xcodebuild -project Catalog.xcodeproj -scheme Catalog -destination "id=$SIM" -derivedDataPath "$build/dd" \
  CODE_SIGNING_ALLOWED=NO build-for-testing -quiet
status=0
for appearance in ${APPEARANCES:-light dark}; do
  out=$build/shots/$appearance
  rm -rf "$out" "$build/$appearance.xcresult" && mkdir -p "$out"
  xcrun simctl ui "$SIM" appearance "$appearance"
  xcodebuild -project Catalog.xcodeproj -scheme Catalog -destination "id=$SIM" -derivedDataPath "$build/dd" \
    -resultBundlePath "$build/$appearance.xcresult" CODE_SIGNING_ALLOWED=NO test-without-building -quiet || status=1
  xcrun xcresulttool get test-results summary --path "$build/$appearance.xcresult" 2>/dev/null | python3 -c '
import json, sys
for f in json.load(sys.stdin).get("testFailures", []):
    print("FAILED", f.get("testName"), f.get("failureText"))' || true
  xcrun xcresulttool export attachments --path "$build/$appearance.xcresult" --output-path "$out" >/dev/null || true
  python3 - "$out" <<'PY'
import json, os, re, sys
out = sys.argv[1]
for test in json.load(open(os.path.join(out, "manifest.json"))):
    for a in test.get("attachments", []):
        name = a.get("suggestedHumanReadableName", "").split("_")[0]
        path = os.path.join(out, a["exportedFileName"])
        if re.fullmatch(r"\d+-[a-z-]+", name):
            os.replace(path, os.path.join(out, name + ".png"))
        elif os.path.exists(path):
            os.remove(path)
PY
done
ls "$build/shots"/*
exit $status
