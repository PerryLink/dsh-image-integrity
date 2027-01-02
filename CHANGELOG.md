# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.21] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.20] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.19] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.18] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.17] - 2026-12-22

- Migrate peer/dev dependency from scoped `@perrylink/dsh-research-core` to bare `dsh-research-core`.

## [0.1.16] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.15] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.1.14] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.13] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.

## [0.1.12] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-image-integrity-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `image_report` output (the repository's own committed icon.png (real asset)). Because this repository ships no `samples/quickstart`, the fixture input is the smallest legal input constructed from the tool schema/README and is flagged `input_constructed: true` in the spec. `capture.json` (new) and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.1.12. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.1.11] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.1.10] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.9] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.8] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.7] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.6] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.5] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.4] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.3] - 2026-11-18

### Added

- `bench/run-images.mjs` and the `bench:images` script: score the plugin against
  the frozen 100-pair synthetic image-reuse set in `dsh-research-bench`
  (`data/images`) and write `bench/results-images.json`. The adapter predicts
  `manipulated = matches.length > 0` and takes the first match's kind, using the
  plugin defaults; the result has no timestamps and is byte-identical on rerun.
- First reproducible benchmark numbers, replacing the "not yet claimed" status:
  precision 1.0000, recall 1.0000, F1 1.0000 and false-positive rate 0.0000 on
  50 manipulated + 50 clean pairs (25 duplicate, 25 flip, 25 unrelated, 25
  hard-negative). Per-category accuracy and duplicate/flip subtype recall are
  all 1.0000.

### Changed

- README evaluation sections now document the benchmark, its scope (grid-aligned
  16×16 positive blocks; no shift/JPEG/scale robustness claims) and how to
  reproduce it.

## [0.1.2] - 2026-11-08

### Added

- 100-pair synthetic image-reuse benchmark and `pnpm run bench:images`; README reports the measured precision/recall/FPR and the grid-aligned, uncompressed-fixture limits.

## [0.1.1] - 2026-11-08

### Changed

- Release-engineering refresh: CHANGELOG accuracy, package metadata and authors; no runtime changes.

## [0.1.0] - 2026-11-08

### Fixed

- Enforce `maxPixels` from the IHDR **before** inflating IDAT, and pass the
  expected decompressed size as `inflateSync.maxOutputLength`; a small PNG with
  huge dimensions can no longer allocate an arbitrarily large buffer. The
  exported decoder also defaults to the same 4,000,000-pixel cap.
- Validate per-call thresholds (`blockSize` 2–256, `maxShiftBits`
  0–blockSize², finite non-negative `minVariance`, NCC 0–1) so `blockSize: 0`
  cannot loop forever and NaN/out-of-range options cannot silently disable
  detection.
- `image_report` validates the analysis/matches shapes and returns
  `INVALID_INPUT` instead of dereferencing undefined fields.
- Report the effective block size in `blocks` when the image is smaller than
  the requested block, matching `blockSize` and `considered`.

### Changed

- Precompute mirrored bit patterns once per block and stop Hamming counting
  once the tolerance is exceeded, removing per-pair mirror allocations from
  the O(n²) comparison loop.
- Test count is now 22; README/CHANGELOG list the new failure branches.

First release: block-level image reuse detection.

### Added

- `image_check`: duplicated and mirrored 16×16 textured blocks inside one PNG,
  with Hamming/NCC scores.
- `image_compare`: shared duplicated/mirrored blocks between two PNGs; a
  dimension mismatch is reported, never resized.
- `image_report`: Markdown + SARIF 2.1.0.
- Zero-dependency PNG decoder (8-bit, non-interlaced, grey/RGB/RGBA) with
  bounds-checked chunks, plus a greyscale encoder used by tests.
- False-positive controls: flat blocks and blocks that are close to a fitted
  plane are ignored, so smooth gradients do not read as duplicates.
- REP v1 integration: image bytes become immutable snapshots with figure
  anchors (ordinal included), one check per matched region, and a valid record.
- 18 tests.

### Notes

- Finds reused pixels, not manipulation intent; repeated controls are normal.
- JPEG/WebP/TIFF are not decoded in v0.1 and are rejected explicitly.
- The 100-pair benchmark is not yet frozen; no benchmark numbers are claimed.
