#!/usr/bin/env bash
# Mono Glass hygiene checks (see CLAUDE.md "UI Rules"). Each section must print nothing.
# Usage: scripts/check-literals.sh [summary]
cd "$(dirname "$0")/.." || exit 1
MODE="${1:-full}"

run() {
  local title="$1"; shift
  local out
  out="$("$@" 2>/dev/null)"
  local n=0
  [ -n "$out" ] && n=$(printf '%s\n' "$out" | wc -l)
  echo "== $title: $n"
  if [ "$MODE" != "summary" ] && [ -n "$out" ]; then printf '%s\n' "$out"; fi
}

run "literal colours" rg -n '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(' screens components navigation.tsx App.tsx ui --glob '!ui/theme/tokens.ts'
run "numeric style literals" rg -nP '\b(fontSize|lineHeight|letterSpacing|borderRadius|border\w*Radius|borderWidth|padding\w*|margin\w*|gap|rowGap|columnGap|top|bottom|left|right|width|height|minWidth|maxWidth|minHeight|maxHeight|opacity|shadow\w*|elevation|zIndex|intensity)\s*[:=]\s*\{?\s*-?(0?\.\d|[1-9])' screens components navigation.tsx App.tsx
run "fontWeight literals" rg -nP "\bfontWeight\s*[:=]" screens components navigation.tsx
run "fontFamily outside tokens" rg -n 'fontFamily' screens components
run "old-theme leftovers" rg -n "Sketch|palettes|useScreenPalette|ScreenPalette|victory|phosphor|Urban Slate|whatif|brand\.primary|SegmentedControl from '@react-native" --glob '!docs/archive/**' --glob '!scripts/check-literals.sh' --glob '!node_modules/**' --glob '!package-lock.json' --glob '!docs/plans/**'
run "opacity pressed states" rg -n 'pressed\s*&&\s*\{\s*opacity' screens components
