# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Zero-dependency 8-bit PNG figure integrity checks for DeepSeek Harness: detects duplicated or mirrored pixel blocks with NCC confirmation, REP v1 evidence, and SARIF 2.1.0 reports.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)]()

![dsh-image-integrity real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,557**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-image-integrity)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Run `image_check` on `./fig1.png` to screen for duplicated or mirrored regions and format the findings with `image_report`.

## Overview

`dsh-image-integrity` screens scientific figures (8-bit non-interlaced PNGs) for duplicated or mirrored regions within a single image or across two images of identical dimensions. Built with zero runtime dependencies using `node:zlib`, it decodes PNG bytes locally, skips flat and near-plane gradient blocks to prevent false positives, confirms candidate matches using Hamming distance plus zero-mean normalized cross-correlation (NCC), and emits REP v1 evidence alongside Markdown and SARIF 2.1.0 reports.

Reused pixels are surfaced as an objective clue for human inspection, never as an automated claim of misconduct.

## Quick Start

Install `dsh-research-core` and `dsh-image-integrity` into your DeepSeek Harness profile:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

Try a first prompt in chat: `Run image_check on ./fig1.png to screen for duplicated or mirrored regions and format the findings with image_report`. Use `image_compare` when comparing two equal-sized PNGs.

## Core Capabilities

- **Intra-Figure Duplication & Mirror Detection (`image_check`)**: Fingerprints 16×16 luma blocks via mean-threshold bit patterns and confirms repeated or mirrored blocks with zero-mean NCC.
- **Cross-Figure Block Matching (`image_compare`)**: Detects shared or horizontally/vertically mirrored regions across two same-dimension PNG images.
- **Flat & Gradient Suppression**: Automatically skips flat blocks and blocks close to a fitted plane so smooth gradients are not falsely flagged as duplicates.
- **Markdown, SARIF 2.1.0 & REP v1 Export (`image_report`)**: Outputs per-region coordinates, match kind, Hamming distance, and NCC scores, with optional REP v1 evidence persistence.

## How It Works

![dsh-image-integrity PNG block-fingerprinting flow](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. The PNG parser validates file size and checks the IHDR pixel cap **before** inflating pixel data, bounding `inflateSync` to the expected byte length.
2. Decoded pixels are converted to luma and split into `blockSize × blockSize` (default `16×16`) blocks; flat and near-plane blocks below `minVariance` are skipped.
3. Remaining blocks are hashed via mean-threshold bit patterns (robust to brightness offsets), candidate shifts within `maxShiftBits` are confirmed via zero-mean NCC (`>= 0.97` default), and `image_report` renders Markdown and SARIF 2.1.0.

## Commands, Tools & UI

| Tool | Purpose |
| --- | --- |
| `image_check` | Detects duplicated or mirrored textured blocks within a single 8-bit PNG |
| `image_compare` | Detects duplicated or mirrored textured blocks shared between two equal-dimension 8-bit PNGs |
| `image_report` | Renders an analysis result into Markdown and SARIF 2.1.0 warnings |

## Configuration

All threshold defaults (`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), byte/pixel caps, and error codes are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Read-only on images & decompression bomb defense**: Checks IHDR pixel limits before decompression, bounds `inflateSync` output, enforces `realpath` containment inside `workspaceRoot`, and makes zero network requests.
- **8-bit non-interlaced PNG only**: Rejects JPEG, 16-bit, and interlaced PNGs with `UNSUPPORTED_IMAGE`; `image_compare` requires identical dimensions and never resizes.
- **Pixel clue, not misconduct verdict**: Repeated controls, scale bars, icons, and background patterns legitimately share pixels; heavy JPEG recompression, scaling, rotation, or blending can also evade block matching.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

## Extensions & Advanced Usage

- **Synthetic benchmark**: Run `pnpm run bench:images` against the companion `dsh-research-bench` 100-pair synthetic dataset to verify deterministic precision and recall locally.

## FAQ

**Why did `image_check` reject my JPEG figure?**
`dsh-image-integrity` decodes only 8-bit non-interlaced PNGs to avoid lossy-compression artifacts and native decoder dependencies; export figures as lossless PNG before screening.

**Does a matched region prove image manipulation?**
No. Legitimate repeated elements (such as scale bars, control bands, or icons) also produce matched blocks; always inspect coordinates visually.

## Ecosystem & Interoperability

`dsh-image-integrity` integrates with `dsh-research-core` and `dsh-research-bench`. See all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm build
```

Licensed under the [Apache-2.0 License](LICENSE). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
<!-- /automd:footer -->
