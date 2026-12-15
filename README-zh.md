<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-tool-card-2026-12-13.png" width="100%" alt="dsh-image-integrity 真实工具结果卡片：DeepSeek Harness Web UI 中 image_report 工具调用展开后的输入参数与真实输出">

<sub>icon.png 128×128、44/64 个有纹理块，命中 13 组复用区域与 51 组镜像区域；同一轮先真实调用 image_check。复用像素只是线索，不等同篡改。</sub>

# dsh-image-integrity

当前版本 `0.1.13`。

**这张子图是不是被复用了 —— 原地重复，还是从另一张图镜像粘贴过来？**

*零依赖 PNG 解码、带 NCC 确认的均值阈值块指纹、重复/镜像区域报告、REP 证据与 SARIF。它找的是被复用的像素，而不是操纵意图。*

[English](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## 它做什么

- **`image_check`** —— 在单张图片内找出出现两次（或以镜像形式出现）的纹理块。
- **`image_compare`** —— 找出两张图片之间共有的块，包括镜像副本。
- **`image_report`** —— Markdown + SARIF 2.1.0，每个匹配区域一条 warning，附坐标、汉明距离与 NCC。

工作原理：解码 PNG → 亮度 → 16×16 块 → 均值阈值位模式（可抵抗亮度偏移）+ 零均值 NCC 确认。平坦**或接近拟合平面**的块会被跳过，因此平滑渐变不会被报成“重复”。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-light.svg" width="100%" alt="dsh-image-integrity 结构图：PNG 解码为 RGBA 与亮度，像素上限在解压前就按 IHDR 检查；平坦与接近拟合平面的块被跳过，其余 16×16 块取均值阈值位模式生成指纹；候选位移用汉明距离与 NCC 按默认阈值确认；matches[] 再落成 REP 证据与 Markdown、SARIF 2.1.0 报告。图内只有真实字段名与默认值">
</picture>

*结构：解码 → 指纹 → 匹配；`matches[]` 与由其推导的 `analysis` 是两条输出，每个匹配都带坐标、类型、汉明距离与 NCC。图内只有真实字段名与默认值，五语共用同一张结构图。*

## 它不做什么

- **不支持 JPEG。** 只解码 8 位非隔行 PNG（灰度/RGB/RGBA）。JPEG/16 位/隔行 PNG 会以明确的错误码拒绝 —— 不会静默返回垃圾结果。
- **不做对齐。** 图片尺寸必须完全相同；尺寸不一致会报告，绝不缩放。
- **不抗模糊/压缩。** 经 JPEG 重压缩、缩放、旋转或拼接混合后，通常就检测不出来了。
- **不指控学术不端。** 重复的对照图、比例尺、图标与背景纹理都是合法的共享块。报告会说明这一点。
- **没有 GUI，也不上传。** 只处理本地字节。

## 工具

### `image_check`

`{ path, persist?, blockSize?, maxShiftBits?, minVariance?, nccThreshold? }` → `{ ok, analysis, evidenceId?, recordPath? }`。

### `image_compare`

`{ pathA, pathB, persist?, ...thresholds }` → `{ ok, analysis, evidenceId?, recordPath? }`。

### `image_report`

`{ analysis, imageId? }` → `{ ok, markdown, sarif }`。

### 错误码

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_IMAGE` · `STORE_ERROR`

## 兼容性与安装

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.1`**（2026-12-12 实测）；peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0`（实测 `24.22.1`），仅 ESM |
| Peer 依赖 | `@perrylink/dsh-research-core ^0.1.0`、`@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| 运行时依赖 | **零**（PNG 解码通过 `node:zlib`） |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-image-integrity
dsh --profile <name> --dump-config | grep dsh-image-integrity
```

## 配置

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | `false` 时不挂载任何内容 |
| `root` | `.image-integrity` | 存储/记录的根目录 |
| `workspaceRoot` | `process.cwd()` | 路径必须解析到该目录内 |
| `maxBytes` | `20971520` | 文件大小上限（超限即失败，绝不截断） |
| `maxPixels` | `4000000` | 解码后的像素数上限 |
| `persist` | `true` | 将图片存为 REP 证据并写入记录 |
| `blockSize` / `maxShiftBits` | `16` / `6` | 块边长（2–256）；位容差（0–blockSize²） |
| `minVariance` / `nccThreshold` | `6` / `0.97` | 纹理下限；NCC 确认阈值 |

## 安全边界

- 对图片只读；只在 `root` 下写入。
- `realpath` 路径包含校验会拒绝符号链接逃逸。
- 对字节数和像素数设硬上限；像素上限在解压**之前**就根据 IHDR 检查，`inflateSync` 也按预期输出大小加以限制。失败会显式报错。
- 每次调用的阈值都会校验（`blockSize` 2–256，`maxShiftBits` 0–blockSize²，NCC 0–1）；非法阈值返回 `INVALID_INPUT`，不会崩溃。
- PNG 解析器对每个 chunk 做边界检查；不支持的格式直接拒绝，不做猜测。

## 评测

README 的 hero 已换成**真实工具结果截图** `docs/assets/dsh-image-integrity-tool-card-2026-12-13.png`：工具的真实输出经 `make-session.mjs` 构造成宿主编校验通过的 v4 会话 fixture，再由隔离 `DSH_HOME` 中的 DSH v0.3.0-rc.1 Web UI 渲染并用 Playwright 截图（2026-12-13；本仓无 `samples/quickstart`，输入是按工具 schema/README 构造的最小合法输入，spec 中标注 `input_constructed: true`；采集管线见 [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)）。程序生成的旧 hero、流程图与演示图保留在 `docs/assets/` 供外链使用。

![dsh-image-integrity 测试套件与基准：23 个测试的真实运行——PNG 解码、重复与镜像块检测、平坦与渐变图的误报控制、挂载契约全部通过——随后是 100 对合成图像的真实基准 stdout：操纵图像 precision、recall、F1 均 1.0000，误报率 0.0000，没有误分类的图对](https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-demo.gif)

*示意渲染（Illustrative mockup）：由真实命令输出渲染的示意帧，不是真实截图。*

*动图是 2026-11-21 真实运行的 `pnpm test` 输出与 `pnpm run bench:images` stdout（`BENCH_DIR` 指向 `dsh-research-bench` 检出；冻结的 100 对合成数据集，不联网）。勾选符号因终端字体没有该字形而省略；文件名、计数与基准行均逐字保留。*

**23 个测试**：PNG 往返、非 PNG / 16 位 / 截断文件拒绝、解压前依据 IHDR 拒绝超像素上限（配置值与默认值）、汉明距离与 NCC 基础函数、重复块检测、水平镜像检测、平坦图与渐变图的误报控制、小图的有效块大小、成对匹配、尺寸不一致时拒绝、runtime（合法 REP 记录、每次比较生成两份快照、路径遍历/JPEG/字节与像素超限拒绝、非法阈值拒绝）、tools（schema、check→report、compare、格式错误的报告、失败分支）、挂载契约（disabled 不挂载任何工具，enabled 注册三个唯一工具）、包契约。

**基准测试 —— 100 对合成图像。** `pnpm run bench:images` 会在配套的 [`dsh-research-bench`](https://github.com/PerryLink/dsh-research-bench) 仓库（`data/images`，数据集版本 0.1.0）上评分：25 对 duplicate + 25 对 flip + 25 对 unrelated + 25 对 hard-negative，均为 64×64 8 位灰度 PNG，固定种子，正样本复制的是与网格对齐的 16×16 块。适配器针对构建后的 `lib/` 运行，写入 [`bench/results-images.json`](bench/results-images.json)，不含时间戳（同一数据复跑字节一致）；默认读取同级 `../dsh-research-bench` 检出。其他位置可用 `BENCH_DIR`，或用 `node bench/run-images.mjs --data <dir>` 指定。

| 指标（50 对 manipulated / 50 对 clean） | 值 |
|---|---|
| Manipulated precision | 1.0000 |
| Manipulated recall | 1.0000 |
| Manipulated F1 | 1.0000 |
| 误报率（unrelated + hard-negative） | 0.0000 |
| Subtype recall —— duplicate | 1.0000 |
| Subtype recall —— flip（水平 13 / 垂直 12） | 1.0000 |

混淆计数：TP 50、FP 0、TN 50、FN 0；没有误分类的图对。四类逐类准确率均为 1.0000（各 25/25）。范围：正样本复制的是**与网格对齐**的 16×16 块（即检测器自身的处理单元）；亚块偏移、JPEG 重压缩、缩放、旋转不在本集合内，仍是已记录的限制。这些是冻结合成 fixture 上的数字，不代表真实论文图中复用现象的比例。数据集与生成器维护在配套仓库中，不随本包发布。

## 已知限制（v0.1）

- 仅支持 PNG；不支持 JPEG/WebP/TIFF。
- 不抗缩放/旋转/重压缩。
- 块网格与坐标轴对齐；偏移几个像素的重复区域可能被漏掉。
- 不分析颜色通道或元数据（EXIF）。

## 许可

Apache-2.0。运行时不含第三方代码。

## 家族与致谢

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
