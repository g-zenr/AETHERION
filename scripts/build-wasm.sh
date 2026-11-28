#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if ! command -v em++ >/dev/null 2>&1; then
  echo "Emscripten is not installed or activated." >&2
  exit 1
fi
mkdir -p frontend/public/wasm
em++ -std=c++20 -O3 -Iengine/include engine/src/rules.cpp --bind \
 -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=web -sALLOW_MEMORY_GROWTH=1 \
 -o frontend/public/wasm/aetherion.mjs
echo "WASM build completed"
