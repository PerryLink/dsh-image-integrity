# 图像完整性核对（dsh-image-integrity）

`dsh-image-integrity` 是面向科研图表的零依赖 8-bit PNG 完整性筛查插件：基于 `node:zlib` 纯本地解码，通过 16×16 亮度块均值阈值位指纹与零均值归一化互相关（NCC）二次确认，识别单图内部或两张同尺寸图片之间的重复与镜像复用区域，并输出精确坐标、REP v1 证据及 Markdown / SARIF 2.1.0 报告。

## 核心亮点

- **单图重复与镜像筛查（`image_check`）**：检测单张 8-bit 非交错 PNG 内的复制与水平/垂直镜像纹理块。
- **跨图区块比对（`image_compare`）**：在两张相同尺寸 PNG 之间查找共享或镜像复用的像素区域。
- **平坦与渐变抑制**：自动跳过平坦块与近平面拟合渐变块，避免平滑背景造成误报。
- **证据与多格式导出（`image_report`）**：输出区域坐标、匹配类型、汉明距离与 NCC 分数，支持 Markdown、SARIF 2.1.0 与可选 REP v1 留痕。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

## 适用边界与隐私说明

- 纯本地只读、零网络请求；解压前校验 IHDR 像素上限并限制 `inflateSync` 字节长度，严格校验 `workspaceRoot` 内的 `realpath`。
- 仅支持 8-bit 非交错 PNG（拒绝 JPEG、16-bit 及交错 PNG）；`image_compare` 要求两图尺寸一致且不自动缩放。
- 像素复用仅作为人工目视复核线索，不构成学术不端判定。
