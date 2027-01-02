# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けのゼロ依存 8-bit PNG 図表整合性チェック：零平均 NCC 確認による重複・反転ピクセルブロック検出、REP v1 証跡、SARIF 2.1.0 レポート。**

![dsh-image-integrity ツール結果カード](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

### まず試してみる

> `./fig1.png` に対して `image_check` を実行して重複または鏡像領域をスクリーニングし、`image_report` で結果を整形して。

## 概要

`dsh-image-integrity` は、科学図表（8-bit 非インターレース PNG）の単一画像内または同サイズ 2 画像間で重複・反転領域をスクリーニングするプラグインです。`node:zlib` のみを用いたゼロ依存ローカル PNG デコードを行い、平坦・近平面グラデーション領域をスキップして誤検出を抑えつつ、ハミング距離と零平均正規化相互相関（NCC）で候補一致を確認し、REP v1 証跡および Markdown・SARIF 2.1.0 レポートを出力します。

ピクセル再利用は目視確認のための客観的手がかりであり、不正行為の自動判定ではありません。

## クイックスタート

DeepSeek Harness プロファイルに `dsh-research-core` と `dsh-image-integrity` をインストールします。

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

チャットで `Run image_check on ./fig1.png to screen for duplicated or mirrored regions and format the findings with image_report` のように試してください。同サイズ PNG 2 枚の比較には `image_compare` を使用します。

## 主な機能

- **単一図表内の重複・鏡像検出（`image_check`）**：16×16 輝度ブロックを平均閾値ビットパターンで指紋化し、零平均 NCC で重複・反転ブロックを確認します。
- **図表間ブロック照合（`image_compare`）**：同サイズの 2 枚の PNG 画像間で共有または左右／上下反転された領域を検出します。
- **平坦・グラデーション抑制**：平坦ブロックや近似平面に近いブロックを自動スキップし、滑らかなグラデーションの誤検出を防ぎます。
- **Markdown・SARIF 2.1.0・REP v1 出力（`image_report`）**：領域座標、一致種別、ハミング距離、NCC スコアを出力し、任意の REP v1 証跡保存に対応します。

## 動作の仕組み

![dsh-image-integrity PNG ブロック指紋フロー](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. PNG パーサーはピクセル展開**前**にファイルサイズと IHDR ピクセル上限を検証し、`inflateSync` の出力を予定バイト長に制限します。
2. デコードしたピクセルを輝度へ変換して `blockSize × blockSize`（既定 `16×16`）へ分割し、`minVariance` 未満の平坦・近平面ブロックを除外します。
3. 残りのブロックを平均閾値ビットパターンでハッシュ化し、`maxShiftBits` 内の候補を零平均 NCC（既定 `>= 0.97`）で確認後、`image_report` で Markdown と SARIF 2.1.0 を生成します。

## コマンド・ツール・UI

| ツール | 用途 |
| --- | --- |
| `image_check` | 単一の 8-bit PNG 内の重複・鏡像テクスチャブロックを検出 |
| `image_compare` | 同サイズの 2 枚の 8-bit PNG 間で共有される重複・鏡像ブロックを検出 |
| `image_report` | 解析結果を Markdown および SARIF 2.1.0 警告へ変換 |

## 設定

しきい値既定値（`blockSize`、`maxShiftBits`、`minVariance`、`nccThreshold`）、バイト／ピクセル上限、エラーコードは [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **画像読み取り専用と展開爆弾対策**：展開前に IHDR ピクセル上限を検証し、`inflateSync` 出力を制限し、`workspaceRoot` 内の `realpath` 境界を強制し、ネットワーク通信は一切行いません。
- **8-bit 非インターレース PNG 専用**：JPEG・16-bit・インターレース PNG は `UNSUPPORTED_IMAGE` で拒否されます。`image_compare` は同一解像度を要求し、リサイズは行いません。
- **目視確認の手がかりであり不正判定ではない**：対照バンド、スケールバー、アイコン、背景パターンは正当にピクセルを共有します。強い JPEG 再圧縮・拡大縮小・回転・合成はブロック照合を回避する場合があります。

## 互換性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）· Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · ライセンス: Apache-2.0

## 拡張と高度な使い方

- **合成ベンチマーク**：連携する `dsh-research-bench` の 100 ペア合成データセットに対し `pnpm run bench:images` を実行し、決定論的な適合率・再現率をローカル検証できます。

## よくある質問

**なぜ JPEG 図表が `image_check` で拒否されるのですか？**
非可逆圧縮アーティファクトやネイティブデコーダ依存を避けるため、8-bit 非インターレース PNG のみを対象としています。スクリーニング前に可逆 PNG として書き出してください。

**一致領域は画像改ざんの証明になりますか？**
いいえ。スケールバーや対照バンド、アイコンなど正当な反復要素でも一致が生じます。必ず座標を目視で確認してください。

## エコシステムと相互運用性

`dsh-image-integrity` は `dsh-research-core` および `dsh-research-bench` と連携します。全プラグイン一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE) の下で公開されています。コミュニティプラグインであり、DeepSeek とは公式な関係はありません。
