#!/usr/bin/env bash
# Usage: collect-apks.sh <eas-artifact> <version> <out-dir>
# Names one build's APKs nudge-<version>-<arm64|armv7|universal>.apk and writes SHA256SUMS.
set -euo pipefail
artifact=$1 version=$2 out=$3
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# EAS packs several APKs into one gzipped tar.
tar -xzf "$artifact" -C "$work"
mkdir -p "$out"
for pair in arm64-v8a:arm64 armeabi-v7a:armv7 universal:universal; do
  found=$(find "$work" -type f -name "app-${pair%%:*}-release.apk")
  [ -n "$found" ] || { echo "missing the ${pair%%:*} APK" >&2; exit 1; }
  # Listed first: with pipefail, `unzip | grep -q` can lose a match.
  files=$(unzip -Z1 "$found")
  case $files in
    *lib/x86*) echo "the ${pair%%:*} APK still holds x86 libraries" >&2; exit 1 ;;
  esac
  cp "$found" "$out/nudge-$version-${pair##*:}.apk"
done
(cd "$out" && shasum -a 256 -- *.apk > SHA256SUMS)
