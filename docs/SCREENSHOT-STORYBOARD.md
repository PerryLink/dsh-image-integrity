# dsh-image-integrity Screenshot Storyboard

Purpose: capture reproducible, sanitized 1440x900 desktop screenshots using synthetic test PNGs only (no unpublished real research figures or identifying paths).

## Shot 1 — Intra-Figure Tool Result Card (`docs/assets/dsh-image-integrity-tool-card-2026-12-13.png`)
- **Surface**: DeepSeek Harness Web UI showing `image_check` output on a synthetic 8-bit PNG with one known duplicated 32×32 textured patch.
- **Key Visual Elements**: Matched coordinate pair, match kind (`duplicate` / `mirror`), Hamming distance, NCC score (`>= 0.97`), and non-verdict review notice.

## Shot 2 — Cross-Figure Comparison (`image_compare`)
- **Surface**: Chat result comparing `./synthetic-panel-a.png` and `./synthetic-panel-b.png` of identical dimensions with a horizontally mirrored patch.
- **Key Visual Elements**: Source/target coordinates, mirror orientation label, and flat-block skip counter.

## Shot 3 — SARIF 2.1.0 & Synthetic Benchmark (`image_report` / `bench:images`)
- **Surface**: Exported Markdown/SARIF report preview alongside local `pnpm run bench:images` deterministic precision/recall summary.
