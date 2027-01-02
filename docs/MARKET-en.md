# Image Integrity Check (dsh-image-integrity)

`dsh-image-integrity` is a zero-dependency 8-bit PNG figure integrity screener for DeepSeek Harness. Using local `node:zlib` decoding, mean-threshold 16×16 luma block fingerprints, and zero-mean normalized cross-correlation (NCC) confirmation, it detects duplicated or mirrored regions within a single figure or across two equal-dimension figures and outputs REP v1 evidence with Markdown and SARIF 2.1.0 reports.

## Highlights

- **Intra-Figure Screening (`image_check`)**: Flags duplicated or horizontally/vertically mirrored textured blocks inside a single 8-bit non-interlaced PNG.
- **Cross-Figure Comparison (`image_compare`)**: Detects shared or mirrored regions across two same-dimension PNG images without resizing.
- **Flat & Gradient Suppression**: Skips flat and near-plane gradient blocks below `minVariance` to prevent smooth-background false positives.
- **Structured Reports & REP v1 (`image_report`)**: Emits exact region coordinates, match kind, Hamming distance, and NCC scores in Markdown, SARIF 2.1.0, and optional REP v1 records.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

## Boundaries & Privacy

- Offline and read-only with zero network calls; validates IHDR pixel caps before decompression, bounds `inflateSync`, and enforces `realpath` containment inside `workspaceRoot`.
- Supports 8-bit non-interlaced PNGs only (`UNSUPPORTED_IMAGE` for JPEG, 16-bit, or interlaced PNGs).
- Matched blocks are an objective cue for visual review, never an automated misconduct verdict.
