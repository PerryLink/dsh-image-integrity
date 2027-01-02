# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的零依賴 8-bit PNG 圖像完整性檢查外掛：透過零均值 NCC 確認偵測重複或鏡像像素區塊，輸出 REP v1 證據與 SARIF 2.1.0 報告。**

![dsh-image-integrity 工具結果卡片](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

### 先試這一句

> 對 `./fig1.png` 執行 `image_check` 篩查重複或鏡像區域，並以 `image_report` 格式化輸出結果。

## 概述

`dsh-image-integrity` 針對科研圖表（8-bit 非交錯 PNG）在單張圖片內或兩張同尺寸圖片之間篩查重複與鏡像區塊。外掛以 `node:zlib` 實作零執行期依賴的本機 PNG 解碼，自動略過平坦與近平面漸層區塊以降低誤報，結合漢明距離與零均值歸一化互相關（NCC）確認候選匹配，並輸出 REP v1 證據及 Markdown／SARIF 2.1.0 報告。

像素複用僅作為客觀的人工複核線索，絕不作為學術不端之自動判定。

## 快速開始

在 DeepSeek Harness 設定檔中安裝 `dsh-research-core` 與 `dsh-image-integrity`：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

可在對話中直接嘗試：`對 ./fig1.png 執行 image_check 篩查重複或鏡像區域，並以 image_report 格式化輸出結果`。如需比對兩張同尺寸 PNG，請使用 `image_compare`。

## 核心能力

- **單圖重複與鏡像偵測（`image_check`）**：以均值閾值位元樣式為 16×16 亮度區塊建立指紋，並以零均值 NCC 確認重複或鏡像區塊。
- **跨圖區塊比對（`image_compare`）**：在兩張相同尺寸的 PNG 圖片之間偵測共享或水平／垂直鏡像區域。
- **平坦與漸層抑制**：自動略過平坦區塊與接近擬合平面的區塊，避免平滑漸層被誤判為重複。
- **Markdown、SARIF 2.1.0 與 REP v1 匯出（`image_report`）**：輸出各區域座標、匹配類型、漢明距離與 NCC 分數，並支援選用的 REP v1 證據留存。

## 運作流程

![dsh-image-integrity PNG 區塊指紋流程](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. PNG 解析器在解壓縮像素資料**之前**先驗證檔案大小與 IHDR 像素上限，並將 `inflateSync` 輸出限制在預期位元組長度內。
2. 解碼後的像素轉為亮度並切分為 `blockSize × blockSize`（預設 `16×16`）區塊；低於 `minVariance` 的平坦與近平面區塊會被略過。
3. 其餘區塊以均值閾值位元樣式建立雜湊（抗亮度偏移），`maxShiftBits` 內的候選移位再以零均值 NCC（預設 `>= 0.97`）確認，最後由 `image_report` 輸出 Markdown 與 SARIF 2.1.0。

## 指令、工具與介面

| 工具 | 用途 |
| --- | --- |
| `image_check` | 在單張 8-bit PNG 內偵測重複或鏡像的紋理區塊 |
| `image_compare` | 在兩張同尺寸 8-bit PNG 之間偵測重複或鏡像的紋理區塊 |
| `image_report` | 將分析結果渲染為 Markdown 與 SARIF 2.1.0 警告 |

## 設定

所有閾值預設（`blockSize`、`maxShiftBits`、`minVariance`、`nccThreshold`）、位元組／像素上限與錯誤碼詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **圖像唯讀與解壓縮炸彈防護**：解壓縮前先檢查 IHDR 像素上限、限制 `inflateSync` 輸出、強制 `realpath` 位於 `workspaceRoot` 內，且零網路請求。
- **僅支援 8-bit 非交錯 PNG**：遇到 JPEG、16-bit 或交錯 PNG 會回傳 `UNSUPPORTED_IMAGE`；`image_compare` 要求尺寸完全相同且不會自動縮放。
- **像素線索而非不端裁定**：對照組、比例尺、圖示與背景紋理可能合法共享像素；重度 JPEG 重壓、縮放、旋轉或混合亦可能規避區塊比對。

## 相容性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）· Node.js `^24.22.3 || >=26.13.1` · 作業系統：Windows / macOS / Linux · 授權：Apache-2.0

## 擴充與進階用法

- **合成基準測試**：針對配套的 `dsh-research-bench` 100 組合成資料集執行 `pnpm run bench:images`，於本機驗證確定性精確率與召回率。

## 常見問題

**為何 `image_check` 拒絕我的 JPEG 圖表？**
`dsh-image-integrity` 僅解碼 8-bit 非交錯 PNG，以避免有損壓縮偽影與原生解碼器依賴；請先將圖表匯出為無損 PNG 再進行篩查。

**匹配區域是否代表圖片造假？**
不是。合法重複元素（例如比例尺、對照條帶或圖示）也會產生匹配區塊，務必結合座標進行人工目視核查。

## 生態與互通

`dsh-image-integrity` 可與 `dsh-research-core` 及 `dsh-research-bench` 搭配使用。完整外掛家族見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm test
pnpm build
```

採用 [Apache-2.0 License](LICENSE) 授權。社群外掛，與 DeepSeek 無官方隸屬關係。
