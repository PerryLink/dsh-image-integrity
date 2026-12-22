# `dsh-image-integrity` Configuration & Tool Reference

## Plugin Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Set to `false` to disable tool registration |
| `root` | `.image-integrity` | Local store and record root |
| `workspaceRoot` | `process.cwd()` | Security boundary; image paths must resolve inside it |
| `maxBytes` | `20971520` | Per-file byte cap (20 MiB); exceeding fails with `TOO_LARGE` |
| `maxPixels` | `4000000` | Decoded pixel cap checked from IHDR before decompression |
| `persist` | `true` | Store analyzed images as REP v1 evidence and records |
| `blockSize` | `16` | Block side in pixels (valid range: `2–256`) |
| `maxShiftBits` | `6` | Hamming-distance bit tolerance (valid range: `0–blockSize²`) |
| `minVariance` | `6` | Minimum block texture floor; flat and near-plane gradient blocks are skipped |
| `nccThreshold` | `0.97` | Zero-mean normalized cross-correlation confirmation threshold (`0–1`) |

## Tool Parameters

### `image_check`
`{ path, persist?, blockSize?, maxShiftBits?, minVariance?, nccThreshold? }` -> `{ ok, analysis, evidenceId?, recordPath? }`

### `image_compare`
`{ pathA, pathB, persist?, blockSize?, maxShiftBits?, minVariance?, nccThreshold? }` -> `{ ok, analysis, evidenceId?, recordPath? }` (requires identical image dimensions)

### `image_report`
`{ analysis, imageId? }` -> `{ ok, markdown, sarif }`

## Error Codes

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_IMAGE` · `STORE_ERROR`
