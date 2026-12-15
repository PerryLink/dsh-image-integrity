<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-tool-card-2026-12-13.png" width="100%" alt="dsh-image-integrity का वास्तविक टूल-परिणाम कार्ड: DeepSeek Harness Web UI में image_report कॉल खुला हुआ, उसके इनपुट आर्ग्युमेंट और टूल का वास्तविक आउटपुट">

<sub>icon.png 128×128 है, 44/64 टेक्सचर्ड ब्लॉक, और 13 साझा डुप्लिकेट क्षेत्र तथा 51 साझा मिरर क्षेत्र देता है; उसी टर्न में पहले वास्तविक image_check कॉल हुआ। पुनःउपयोग किए पिक्सेल संकेत हैं, हेरफेर का प्रमाण नहीं।</sub>

# dsh-image-integrity

वर्तमान संस्करण `0.1.13`।

**क्या वह पैनल दोबारा इस्तेमाल हुआ है — जगह पर ही डुप्लिकेट, या किसी दूसरी आकृति से दर्पण में चिपकाया गया?**

*बिना निर्भरता वाला PNG डिकोडिंग, NCC पुष्टि के साथ माध्य-सीमा ब्लॉक फ़िंगरप्रिंट, डुप्लिकेट/दर्पण क्षेत्र रिपोर्ट, REP एविडेंस और SARIF। यह दोबारा इस्तेमाल किए गए पिक्सेल ढूँढता है, हेरफेर का इरादा नहीं।*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## यह क्या करता है

- **`image_check`** — एक ही छवि के भीतर दो बार (या दर्पण रूप में) दिखने वाला बनावटी ब्लॉक ढूँढता है।
- **`image_compare`** — दो छवियों के बीच साझा ब्लॉक ढूँढता है, दर्पण प्रतियों सहित।
- **`image_report`** — Markdown + SARIF 2.1.0, हर मिले क्षेत्र के लिए एक चेतावनी, निर्देशांक, हैमिंग दूरी और NCC के साथ।

कैसे काम करता है: PNG डिकोड → luma → 16×16 ब्लॉक → माध्य-सीमा बिट पैटर्न (चमक के अंतर के प्रति मज़बूत) + शून्य-माध्य NCC पुष्टि। सपाट **या किसी फ़िट किए गए तल के करीब** वाले ब्लॉक छोड़ दिए जाते हैं, इसलिए चिकनी ग्रेडिएंट "डुप्लिकेट" नहीं बताई जाती।

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-light.svg" width="100%" alt="dsh-image-integrity संरचना: PNG को RGBA और luma में डिकोड किया जाता है और पिक्सेल सीमा इन्फ़्लेट से पहले IHDR से जाँची जाती है; सपाट और लगभग-तल ब्लॉक छोड़ने के बाद बाकी 16×16 ब्लॉकों से माध्य-सीमा बिट पैटर्न की फ़िंगरप्रिंट बनती है; संभावित शिफ़्ट हैमिंग दूरी और NCC से डिफ़ॉल्ट के विरुद्ध पुष्ट होते हैं; और matches[] REP एविडेंस तथा Markdown और SARIF 2.1.0 रिपोर्ट बन जाता है; डायग्राम के टोकन लेबल असली फ़ील्ड और डिफ़ॉल्ट हैं">
</picture>

*संरचना: डिकोड → फ़िंगरप्रिंट → मिलान; `matches[]` और उससे व्युत्पन्न `analysis` दो आउटपुट हैं, और हर मैच अपने निर्देशांक, प्रकार, हैमिंग दूरी और NCC के साथ आता है। डायग्राम के टोकन लेबल असली फ़ील्ड नाम और डिफ़ॉल्ट हैं, इसलिए एक ही चित्र पाँचों भाषाओं के लिए काम आता है।*

## यह क्या नहीं करता

- **JPEG नहीं।** केवल 8-बिट गैर-इंटरलेस्ड PNG (ग्रे/RGB/RGBA) डिकोड होता है। JPEG/16-बिट/इंटरलेस्ड स्पष्ट कोड के साथ अस्वीकार होते हैं — कोई चुपचाप कचरा नहीं।
- **संरेखण नहीं।** छवियों के आयाम बिल्कुल समान होने चाहिए; असंगति रिपोर्ट होती है, कभी रीसाइज़ नहीं।
- **धुँधलापन/कंप्रेशन के प्रति मज़बूती नहीं।** JPEG रीकंप्रेशन, स्केलिंग, रोटेशन या स्प्लाइस ब्लेंडिंग आमतौर पर इसे हरा देते हैं।
- **कदाचार का आरोप नहीं।** दोहराए गए कंट्रोल, स्केल बार, आइकन और बैकग्राउंड बनावट वैध साझा ब्लॉक हैं। रिपोर्ट यह बताती है।
- **कोई GUI नहीं, कोई अपलोड नहीं।** केवल स्थानीय बाइट्स।

## टूल

### `image_check`

`{ path, persist?, blockSize?, maxShiftBits?, minVariance?, nccThreshold? }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `image_compare`

`{ pathA, pathB, persist?, ...thresholds }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `image_report`

`{ analysis, imageId? }` → `{ ok, markdown, sarif }`.

### त्रुटि कोड

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_IMAGE` · `STORE_ERROR`

## संगतता और इंस्टॉल

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.1`** (2026-12-12 को सत्यापित); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (`24.22.1` पर परीक्षित), केवल ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| रनटाइम निर्भरताएँ | **शून्य** (`node:zlib` से PNG) |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-image-integrity
dsh --profile <name> --dump-config | grep dsh-image-integrity
```

## कॉन्फ़िगरेशन

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `enabled` | `true` | `false` कुछ भी माउंट नहीं करता |
| `root` | `.image-integrity` | store/रिकॉर्ड की जड़ |
| `workspaceRoot` | `process.cwd()` | रास्ते इसके भीतर हल होने चाहिए |
| `maxBytes` | `20971520` | फ़ाइल सीमा (विफल होती है, कभी काटती नहीं) |
| `maxPixels` | `4000000` | डिकोड किए गए पिक्सेल की सीमा |
| `persist` | `true` | छवियों को REP एविडेंस + रिकॉर्ड के रूप में सहेजता है |
| `blockSize` / `maxShiftBits` | `16` / `6` | ब्लॉक भुजा (2–256); बिट सहनशीलता (0–blockSize²) |
| `minVariance` / `nccThreshold` | `6` / `0.97` | बनावट की निचली सीमा; NCC पुष्टि |

## सुरक्षा सीमाएँ

- छवियों पर केवल पढ़ता है; लिखता केवल `root` के नीचे है।
- `realpath` कंटेनमेंट सिमलिंक एस्केप अस्वीकार करता है।
- बाइट्स और पिक्सेल पर कड़ी सीमाएँ; पिक्सेल सीमा इन्फ़्लेट से **पहले** IHDR से जाँची जाती है,
  और `inflateSync` अपेक्षित आउटपुट आकार तक सीमित है। विफलताएँ ज़ोरदार हैं।
- प्रति-कॉल थ्रेशोल्ड मान्य होते हैं (`blockSize` 2–256, `maxShiftBits` 0–blockSize², NCC 0–1);
  अमान्य थ्रेशोल्ड `INVALID_INPUT` है, क्रैश नहीं।
- PNG पार्सर हर chunk की सीमाएँ जाँचता है; असमर्थित फ़ॉर्मैट अस्वीकार होते हैं, अनुमान नहीं।

## मूल्यांकन

README का hero अब **वास्तविक टूल-परिणाम स्क्रीनशॉट** है, `docs/assets/dsh-image-integrity-tool-card-2026-12-13.png`: टूल का वास्तविक आउटपुट `make-session.mjs` से होस्ट द्वारा सत्यापित v4 सत्र fixture बनाया गया, अलग `DSH_HOME` में DSH v0.3.0-rc.1 Web UI ने उसे रेंडर किया और Playwright से स्क्रीनशॉट लिया गया (2026-12-13; इस रिपॉज़िटरी में `samples/quickstart` नहीं है, इसलिए इनपुट टूल स्कीमा और README से बनाया गया न्यूनतम वैध इनपुट है और spec में `input_constructed: true` के रूप में चिह्नित है; कैप्चर पाइपलाइन: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md))। पुराने प्रोग्रामेटिक hero, फ़्लो डायग्राम और डेमो चित्र बाहरी लिंक के लिए `docs/assets/` में बने रहते हैं।

![dsh-image-integrity टेस्ट सूट और बेंचमार्क: 23 टेस्ट की इलस्ट्रेटिव मॉकअप — PNG डिकोडिंग, डुप्लिकेट और दर्पण ब्लॉक पहचान, सपाट व ग्रेडिएंट छवि के false-positive नियंत्रण और माउंट कॉन्ट्रैक्ट सभी पास — इसके बाद 100 सिंथेटिक जोड़ों पर बेंचमार्क का असली stdout: manipulated precision, recall और F1 1.0000, false-positive दर 0.0000, कोई जोड़ा गलत वर्गीकृत नहीं](https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-demo.gif)

*एनिमेटेड: 2026-11-21 को `pnpm test` का असली आउटपुट और `pnpm run bench:images` का असली stdout (`BENCH_DIR` `dsh-research-bench` चेकआउट की ओर; फ़्रोज़न 100-जोड़ों वाला सिंथेटिक डेटासेट, कोई नेटवर्क नहीं)। पास-मार्कर छोड़े गए हैं क्योंकि टर्मिनल फ़ॉन्ट में वह ग्लिफ़ नहीं है; फ़ाइल नाम, गिनतियाँ और बेंचमार्क पंक्तियाँ शब्दशः हैं।*

**23 टेस्ट**: PNG राउंड-ट्रिप, गैर-PNG / 16-बिट / कटे हुए का अस्वीकार, इन्फ़्लेट से पहले IHDR से पिक्सेल-सीमा अस्वीकार (कॉन्फ़िगर और डिफ़ॉल्ट), हैमिंग और NCC प्रिमिटिव, डुप्लिकेट ब्लॉक पहचान, क्षैतिज दर्पण पहचान, सपाट छवि और ग्रेडिएंट पर false-positive नियंत्रण, छोटी छवि में प्रभावी ब्लॉक आकार, जोड़ी मिलान, आयाम-असंगति पर इनकार, runtime (वैध REP रिकॉर्ड, प्रति तुलना दो स्नैपशॉट, traversal/JPEG/बाइट-और-पिक्सेल अधिकता का अस्वीकार, अमान्य थ्रेशोल्ड का अस्वीकार), tools (स्कीमा, check→report, compare, विकृत रिपोर्ट, विफलता शाखा), माउंट कॉन्ट्रैक्ट (disabled कुछ माउंट नहीं करता, enabled तीन अद्वितीय टूल पंजीकृत करता है), पैकेज कॉन्ट्रैक्ट।

**बेंचमार्क — 100 सिंथेटिक जोड़े।** `pnpm run bench:images` साथी रिपॉज़िटरी [`dsh-research-bench`](https://github.com/PerryLink/dsh-research-bench) (डेटासेट संस्करण 0.1.0, `data/images`) के फ़्रोज़न सेट पर प्लगइन को स्कोर करता है: 64×64 8-बिट ग्रे PNG के 25 duplicate + 25 flip + 25 unrelated + 25 hard-negative जोड़े, निश्चित सीड, जहाँ सकारात्मक जोड़े ग्रिड-संरेखित 16×16 ब्लॉक कॉपी करते हैं। एडाप्टर बिल्ड किए गए `lib/` के विरुद्ध चलता है, [`bench/results-images.json`](bench/results-images.json) बिना टाइमस्टैम्प के लिखता है (उसी डेटा पर दोबारा चलाने पर बाइट-समान), और डिफ़ॉल्ट रूप से सहोदर `../dsh-research-bench` चेकआउट पढ़ता है। दूसरी जगह के लिए `BENCH_DIR` सेट करें या `node bench/run-images.mjs --data <dir>` दें।

| मीट्रिक (50 manipulated / 50 clean) | मान |
|---|---|
| Manipulated precision | 1.0000 |
| Manipulated recall | 1.0000 |
| Manipulated F1 | 1.0000 |
| False-positive दर (unrelated + hard-negative) | 0.0000 |
| Subtype recall — duplicate | 1.0000 |
| Subtype recall — flip (horizontal 13 / vertical 12) | 1.0000 |

कन्फ़्यूज़न: TP 50, FP 0, TN 50, FN 0; कोई भी जोड़ा गलत वर्गीकृत नहीं हुआ। चारों श्रेणियों में प्रति-श्रेणी सटीकता 1.0000 है (हर एक में 25/25)। दायरा: सकारात्मक जोड़े **ग्रिड-संरेखित** 16×16 ब्लॉक कॉपी करते हैं, यानी डिटेक्टर की अपनी इकाई; सब-ग्रिड शिफ़्ट, JPEG रीकंप्रेशन, स्केलिंग और रोटेशन इस सेट से बाहर हैं और दर्ज सीमाएँ बनी हुई हैं। ये एक फ़्रोज़न फ़िक्स्चर पर सिंथेटिक संख्याएँ हैं, यह दावा नहीं कि असली आकृतियाँ कितनी बार पैनल दोबारा इस्तेमाल करती हैं। डेटासेट और जनरेटर साथी रिपॉज़िटरी में रहते हैं और इस पैकेज के साथ प्रकाशित नहीं होते।

## ज्ञात सीमाएँ (v0.1)

- केवल PNG; JPEG/WebP/TIFF नहीं।
- स्केलिंग/रोटेशन/रीकंप्रेशन के प्रति मज़बूती नहीं।
- ब्लॉक ग्रिड अक्ष-संरेखित है; कुछ पिक्सेल खिसका दोहराया क्षेत्र छूट सकता है।
- रंग-चैनल या मेटाडेटा (EXIF) विश्लेषण नहीं।

## लाइसेंस

Apache-2.0. रनटाइम में कोई तृतीय-पक्ष कोड नहीं।

## परिवार और आभार

<details>
<summary>सभी प्लगइन खोलें</summary>

| प्लगइन | स्थिति |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 फ़्रोज़न — रेपो README देखें |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 फ़्रोज़न — रिपॉज़िटरी README देखें |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 फ़्रोज़न — रेपो README देखें |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 सेवानिवृत्त — रिपॉज़िटरी README देखें |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
