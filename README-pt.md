<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-image-integrity: a chamada image_report expandida na interface web do DeepSeek Harness, com os argumentos de entrada e a saída real">

<sub>icon.png tem 128×128 com 44/64 blocos texturados e produz 13 regiões duplicadas e 51 regiões espelhadas partilhadas; o mesmo turno fez primeiro uma chamada real a image_check. Píxeis reutilizados são uma pista, não prova de manipulação.</sub>

# dsh-image-integrity

Versão atual `0.1.16`.

**Aquele painel foi reutilizado — duplicado no lugar, ou colado espelhado de outra figura?**

*Decodificação PNG sem dependências, impressões digitais de blocos por limiar de média com confirmação NCC, relatórios de regiões duplicadas/espelhadas, evidência REP e SARIF. Ele encontra pixels reutilizados, não intenção de manipulação.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## O que ele faz

- **`image_check`** — encontra um bloco com textura que aparece duas vezes (ou espelhado) dentro de uma mesma imagem.
- **`image_compare`** — encontra blocos compartilhados entre duas imagens, incluindo cópias espelhadas.
- **`image_report`** — Markdown + SARIF 2.1.0, um aviso por região correspondente com coordenadas, distância de Hamming e NCC.

Como funciona: decodificar PNG → luma → blocos de 16×16 → padrão de bits por limiar de média (robusto a deslocamentos de brilho) + confirmação NCC de média zero. Blocos planos **ou próximos de um plano ajustado** são pulados, então um gradiente suave não é reportado como "duplicado".

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-light.svg" width="100%" alt="dsh-image-integrity estrutura: um PNG é decodificado para RGBA e luma com o teto de pixels checado no IHDR antes de inflar; os blocos de 16×16 viram impressões digitais por padrão de bits de limiar de média após pular blocos planos e quase planos; deslocamentos candidatos são confirmados por distância de Hamming e NCC contra os padrões; e matches[] vira evidência REP mais um relatório Markdown e SARIF 2.1.0; os rótulos de token do diagrama são os campos e padrões reais">
</picture>

*Estrutura: decodificar → impressão digital → corresponder; `matches[]` e o `analysis` derivado são as duas saídas, e cada correspondência carrega suas coordenadas, tipo, distância de Hamming e NCC. Os rótulos de token do diagrama são os nomes de campo e padrões reais, então a mesma imagem serve aos cinco idiomas.*

## O que ele não faz

- **Sem JPEG.** Apenas PNG de 8 bits não entrelaçado (cinza/RGB/RGBA) é decodificado. JPEG/16 bits/entrelaçado são rejeitados com um código claro — nada de lixo silencioso.
- **Sem alinhamento.** As imagens devem ter dimensões idênticas; uma divergência é reportada, nunca redimensionada.
- **Sem robustez a desfoque/compressão.** Recompressão JPEG, escala, rotação ou mistura de emendas normalmente vencem a detecção.
- **Sem acusação de má conduta.** Controles repetidos, barras de escala, ícones e textura de fundo são blocos compartilhados legítimos. O relatório diz isso.
- **Sem GUI, sem upload.** Apenas bytes locais.

## Ferramentas

### `image_check`

`{ path, persist?, blockSize?, maxShiftBits?, minVariance?, nccThreshold? }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `image_compare`

`{ pathA, pathB, persist?, ...thresholds }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `image_report`

`{ analysis, imageId? }` → `{ ok, markdown, sarif }`.

### Códigos de erro

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_IMAGE` · `STORE_ERROR`

## Compatibilidade e instalação

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`** (verificado em 2026-12-18); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (testado em `24.22.1`), apenas ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Dependências de runtime | **zero** (PNG via `node:zlib`) |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-image-integrity
dsh --profile <name> --dump-config | grep dsh-image-integrity
```

## Configuração

| Chave | Valor padrão | Significado |
|---|---|---|
| `enabled` | `true` | `false` não monta nada |
| `root` | `.image-integrity` | raiz do store e dos registros |
| `workspaceRoot` | `process.cwd()` | os caminhos devem resolver dentro dela |
| `maxBytes` | `20971520` | teto de arquivo (falha, nunca trunca) |
| `maxPixels` | `4000000` | teto de pixels decodificados |
| `persist` | `true` | guarda as imagens como evidência REP + registro |
| `blockSize` / `maxShiftBits` | `16` / `6` | lado do bloco (2–256); tolerância de bits (0–blockSize²) |
| `minVariance` / `nccThreshold` | `6` / `0.97` | piso de textura; confirmação NCC |

## Limites de segurança

- Somente leitura nas imagens; grava apenas sob `root`.
- A contenção por `realpath` rejeita escapes por link simbólico.
- Tetos rígidos de bytes e pixels; o teto de pixels é checado no IHDR
  **antes** de inflar, e o `inflateSync` é limitado pelo tamanho de saída
  esperado. As falhas são ruidosas.
- Os limiares por chamada são validados (`blockSize` 2–256, `maxShiftBits`
  0–blockSize², NCC 0–1); um limiar inválido é `INVALID_INPUT`, não um crash.
- O parser PNG checa os limites de cada chunk; formatos não suportados são rejeitados, não adivinhados.

## Avaliação

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, `docs/assets/dsh-image-integrity-tool-card-2026-12-13.png`: a saída real da ferramenta foi transformada por `make-session.mjs` numa sessão fixture v4 validada pelo host, renderizada pela interface web do DSH v0.3.0-rc.1 num `DSH_HOME` isolado e capturada com Playwright (2026-12-13; este repositório não inclui `samples/quickstart`, pelo que a entrada é a entrada legal mínima construída a partir do esquema da ferramenta e do README, marcada `input_constructed: true` no spec; pipeline de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em `docs/assets/` para ligações externas.

![dsh-image-integrity suíte de testes e benchmark: uma mockup ilustrativo (saída real renderizada) dos 23 testes — decodificação PNG, detecção de blocos duplicados e espelhados, os controles de falsos positivos em imagem plana e em gradiente e o contrato de montagem passam — seguida do stdout real do benchmark sobre 100 pares sintéticos: precision, recall e F1 das imagens manipuladas em 1.0000, taxa de falsos positivos 0.0000, nenhum par classificado errado](https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-demo.gif)

*Animado: a saída real de `pnpm test` e o stdout real de `pnpm run bench:images` em 2026-11-21 (`BENCH_DIR` apontando para o checkout do `dsh-research-bench`; conjunto sintético congelado de 100 pares, sem rede). As marcas de aprovação são omitidas porque a fonte do terminal não tem esse glifo; os nomes de arquivo, as contagens e as linhas do benchmark são literais.*

**23 testes**: ida e volta PNG, rejeição de não-PNG / 16 bits / truncado, rejeição por teto de pixels a partir do IHDR antes de inflar (configurado e padrão), primitivas de Hamming e NCC, detecção de blocos duplicados, detecção de espelho horizontal, controles de falsos positivos em imagem plana e em gradiente, tamanho de bloco efetivo em imagens pequenas, emparelhamento entre duas imagens, recusa por dimensões diferentes, runtime (registro REP válido, dois snapshots por comparação, rejeição de traversal/JPEG/excesso de bytes e pixels, rejeição de limiares inválidos), tools (esquemas, check→report, compare, relatório malformado, ramo de falha), contrato de montagem (desabilitado não monta nada, habilitado registra três ferramentas únicas) e contrato do pacote.

**Benchmark — 100 pares sintéticos.** `pnpm run bench:images` pontua o plugin contra o conjunto congelado (versão do dataset 0.1.0) no repositório companheiro [`dsh-research-bench`](https://github.com/PerryLink/dsh-research-bench) (`data/images`): 25 pares duplicate + 25 flip + 25 unrelated + 25 hard-negative de PNGs cinza de 8 bits de 64×64, semente fixa, com os positivos copiando blocos de 16×16 alinhados à grade. O adaptador roda contra o `lib/` compilado, grava [`bench/results-images.json`](bench/results-images.json) sem timestamps (rodar de novo sobre os mesmos dados gera bytes idênticos) e lê por padrão um checkout irmão `../dsh-research-bench`. Use `BENCH_DIR` ou `node bench/run-images.mjs --data <dir>` para outro local.

| Métrica (50 manipuladas / 50 limpas) | Valor |
|---|---|
| Manipulated precision | 1.0000 |
| Manipulated recall | 1.0000 |
| Manipulated F1 | 1.0000 |
| Taxa de falsos positivos (unrelated + hard-negative) | 0.0000 |
| Subtype recall — duplicate | 1.0000 |
| Subtype recall — flip (horizontal 13 / vertical 12) | 1.0000 |

Confusão: TP 50, FP 0, TN 50, FN 0; nenhum par foi classificado errado. A acurácia por categoria é 1.0000 nas quatro categorias (25/25 cada). Escopo: os positivos copiam blocos de 16×16 **alinhados à grade**, ou seja, a própria unidade do detector; deslocamentos sub-bloco, recompressão JPEG, escala e rotação ficam fora deste conjunto e continuam limitações documentadas. São números sintéticos sobre um fixture congelado, não uma afirmação sobre com que frequência figuras reais reutilizam painéis. O dataset e o gerador vivem no repositório companheiro e não são publicados com este pacote.

## Limitações conhecidas (v0.1)

- Somente PNG; sem JPEG/WebP/TIFF.
- Sem robustez a escala/rotação/recompressão.
- A grade de blocos é alinhada aos eixos; uma região duplicada deslocada alguns pixels pode passar despercebida.
- Sem análise de canais de cor ou de metadados (EXIF).

## Licença

Apache-2.0. Sem código de terceiros em runtime.

## Família e agradecimentos

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
