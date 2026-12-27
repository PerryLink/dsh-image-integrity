# dsh-image-integrity

**零依赖 8-bit PNG 科研图像完整性核对插件：基于均值阈值块指纹与零均值 NCC 确认识别重复/镜像区域，输出 REP v1 证据与 SARIF 2.1.0 报告。**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

[English](README-en.md)

![dsh-image-integrity 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,557**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-image-integrity)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-image-integrity` 用于在投稿前排查科研配图（8-bit 非隔行 PNG）中的图内或跨图重复与镜像复用区域。插件仅基于 Node.js 内置 `node:zlib` 实现零依赖 PNG 解码，自动过滤平坦与近平面渐变块以降低误报，通过汉明距离与零均值归一化互相关（NCC）双重确认匹配块，并输出 REP v1 证据以及 Markdown / SARIF 2.1.0 报告。

检测结果仅客观提示复用像素区域，供作者或审稿人人工复核，不构成学术不端定性。

## 快速上手

在 DeepSeek Harness 配置中安装核心协议与本插件：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

安装后在对话中直接试一句：`用 image_check 扫描 ./fig1.png 是否存在重复或镜像像素块，并用 image_report 输出 Markdown 报告`。需要比对两张同尺寸 PNG 时可调用 `image_compare`。

## 核心能力

- **图内重复与镜像检测（`image_check`）**：将亮度图切分为 16×16 像素块，生成抗亮度偏移的均值阈值位模式指纹，并以零均值 NCC 确认重复或镜像复用区域。
- **跨图区块比对（`image_compare`）**：检测两张同尺寸 PNG 之间共享或镜像粘贴的纹理区域。
- **平坦与渐变抑制**：自动跳过低方差平坦块及接近拟合平面的平滑渐变块，避免背景渐变引发误报。
- **Markdown、SARIF 2.1.0 与 REP v1 导出（`image_report`）**：为每个命中区域输出精确像素坐标、匹配类型、汉明距离与 NCC 分数，并支持写入 REP 证据库。

## 工作原理

![dsh-image-integrity PNG 块指纹核对流程图](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. PNG 解析器在解压前先读取 IHDR 校验像素上限并限制 `inflateSync` 输出字节数，防范解压炸弹。
2. 解码后的图像转为亮度并划分为 `blockSize × blockSize`（默认 `16×16`）像素块，跳过低于 `minVariance` 的平坦与近平面块。
3. 对纹理块计算均值阈值位指纹并按 `maxShiftBits` 筛选候选移位，再经零均值 NCC（默认 `>= 0.97`）确认，最终由 `image_report` 渲染 Markdown 与 SARIF 2.1.0。

## 命令、工具与界面

| 工具名 | 用途 |
| --- | --- |
| `image_check` | 检测单张 8-bit PNG 内部重复或镜像复用的纹理块 |
| `image_compare` | 检测两张同尺寸 8-bit PNG 之间共享或镜像复用的纹理块 |
| `image_report` | 将分析结果导出为 Markdown 表格与 SARIF 2.1.0 告警 |

## 配置

阈值默认值（`blockSize`、`maxShiftBits`、`minVariance`、`nccThreshold`）、文件与像素上限及错误码说明，请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **原图只读与防解压炸弹**：解压前基于 IHDR 检查像素上限并限制解压缓冲，使用 `realpath` 限制在 `workspaceRoot` 内，纯本地零网络调用。
- **仅支持 8-bit 非隔行 PNG**：JPEG、16-bit 或隔行 PNG 会明确返回 `UNSUPPORTED_IMAGE`；`image_compare` 要求两图尺寸完全一致，绝不静默缩放。
- **客观线索而非不端判定**：合法重复对照、标尺、图标与背景纹理同样会产生匹配块；而重度 JPEG 压缩、缩放、旋转或羽化拼接可能绕过块指纹检测。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · 系统：Windows / macOS / Linux · 许可证：Apache-2.0
<!-- automd:compat -->

## 扩展与进阶

- **合成基准测试**：可运行 `pnpm run bench:images` 对接 `dsh-research-bench` 的 100 对合成图像集，在本地复现确定性准确率与召回率。

## FAQ

**为什么传入 JPEG 图片会报错？**
为避免有损压缩伪影及原生编译依赖，本插件仅解析 8-bit 非隔行 PNG；请在筛查前导出无损 PNG。

**检测到匹配区域是否等于图像造假？**
不是。标尺、图标、模板边框或合法重复对照都会命中块指纹，请结合输出坐标人工核验原图。

## 生态与互操作

`dsh-image-integrity` 可与 `dsh-research-core` 与 `dsh-research-bench` 协同使用。完整 99 个插件目录请参阅 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm build
```

基于 [Apache-2.0 许可证](LICENSE) 开源。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
