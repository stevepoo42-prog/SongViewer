#!/bin/zsh
# Checks that chord sheets are still read and transposed correctly. Double-click in Finder, or run from anywhere.
# Uses the JavaScript engine that comes with macOS; nothing needs installing.
cd "${0:A:h}/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
[ -x "$JSC" ] || { echo "Cannot run the checks: $JSC is not on this Mac"; exit 1; }
"$JSC" tests/checks.js
