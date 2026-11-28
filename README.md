# AETHERION — The Everlasting Chronicles

An original, browser-first fantasy action RPG. **The Shattered Crown** is the first planned saga; additional continents and campaigns will ship as versioned content expansions.

## Status

**Foundation / vertical-slice development.** The complete RPG, all art, and all story campaigns are **not implemented**. See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for verified and pending deliverables.

## Stack

- Game logic: C++20, CMake, optional Emscripten/WebAssembly bridge
- Browser client: Svelte 5, TypeScript, Vite
- Renderer: PixiJS 8
- Data: first-party JSON content packs; local save for prototype (versioned)
- CI: GitHub Actions, native C++ tests, frontend checks/build

## Quick start

Requires Node.js 22+ and npm.

```sh
cd frontend
npm install
npm run dev
```

Native core test (CMake 3.20+, a C++20 compiler):

```sh
cmake -S engine -B build/native -DCMAKE_BUILD_TYPE=Release
cmake --build build/native
ctest --test-dir build/native --output-on-failure
```

Optional WebAssembly build (Emscripten SDK installed and activated):

```sh
bash scripts/build-wasm.sh
```

The client has a clearly labeled TypeScript fallback when WASM is not built. The browser gameplay prototype must not be described as fully C++-driven until the core simulation has moved into native code.

## Working principles

1. Single-player, local-first, no forced login, no monetization.
2. Playable core loop before mass content generation; original assets with tracked provenance.
3. Stable content identifiers and versioned saves. Do not execute untrusted mod code.
4. Prefer small audited dependencies; never disable CI/security checks to pass.
5. Implement expansion packs without invalidating old decisions or saves.
6. Do not claim testing or deployments that were not actually performed.

See [AGENTS.md](AGENTS.md), [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md), [docs/WORLD_CANON.md](docs/WORLD_CANON.md), and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
