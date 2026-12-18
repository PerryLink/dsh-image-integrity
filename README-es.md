<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-image-integrity: la llamada image_report expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y la salida real">

<sub>icon.png mide 128×128 con 44/64 bloques texturados y arroja 13 regiones duplicadas y 51 regiones espejadas compartidas; el mismo turno hizo primero una llamada real a image_check. Los píxeles reutilizados son una pista, no una prueba de manipulación.</sub>

# dsh-image-integrity

Versión actual `0.1.14`.

**¿Ese panel está reutilizado — duplicado en el sitio, o pegado espejado desde otra figura?**

*Decodificación PNG sin dependencias, huellas de bloques por umbral de media con confirmación NCC, informes de regiones duplicadas/espejadas, evidencia REP y SARIF. Encuentra píxeles reutilizados, no intención de manipulación.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

</div>

---

## Qué hace

- **`image_check`** — encuentra un bloque con textura que aparece dos veces (o espejado) dentro de una misma imagen.
- **`image_compare`** — encuentra bloques compartidos entre dos imágenes, incluidas las copias espejadas.
- **`image_report`** — Markdown + SARIF 2.1.0, una advertencia por región coincidente con coordenadas, distancia de Hamming y NCC.

Cómo funciona: decodificar PNG → luma → bloques de 16×16 → patrón de bits por umbral de media (robusto a desplazamientos de brillo) + confirmación NCC de media cero. Los bloques planos **o cercanos a un plano ajustado** se omiten, así que un degradado suave no se informa como "duplicado".

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-flow-v5-light.svg" width="100%" alt="dsh-image-integrity estructura: un PNG se decodifica a RGBA y luma con el tope de píxeles comprobado en el IHDR antes de inflar; los bloques de 16×16 se convierten en huellas con un patrón de bits de umbral de media tras omitir los bloques planos y casi planos; los desplazamientos candidatos se confirman con distancia de Hamming y NCC frente a los valores por defecto; y matches[] se convierte en evidencia REP más un informe Markdown y SARIF 2.1.0; las etiquetas de token del diagrama son los campos y valores por defecto reales">
</picture>

*Estructura: decodificar → huella → coincidir; `matches[]` y el `analysis` derivado son las dos salidas, y cada coincidencia lleva sus coordenadas, tipo, distancia de Hamming y NCC. Las etiquetas de token del diagrama son los nombres de campo y valores por defecto reales, así que la misma imagen sirve para los cinco idiomas.*

## Lo que no hace

- **Sin JPEG.** Solo se decodifica PNG de 8 bits no entrelazado (gris/RGB/RGBA). JPEG/16 bits/entrelazado se rechazan con un código claro — sin basura silenciosa.
- **Sin alineación.** Las imágenes deben tener dimensiones idénticas; un desajuste se informa, nunca se redimensiona.
- **Sin robustez a desenfoque/compresión.** La recompresión JPEG, el escalado, la rotación o la mezcla de empalmes normalmente lo vencen.
- **Sin acusación de mala conducta.** Los controles repetidos, las barras de escala, los iconos y la textura de fondo son bloques compartidos legítimos. El informe lo dice.
- **Sin GUI, sin subida.** Solo bytes locales.

## Herramientas

### `image_check`

`{ path, persist?, blockSize?, maxShiftBits?, minVariance?, nccThreshold? }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `image_compare`

`{ pathA, pathB, persist?, ...thresholds }` → `{ ok, analysis, evidenceId?, recordPath? }`.

### `image_report`

`{ analysis, imageId? }` → `{ ok, markdown, sarif }`.

### Códigos de error

`INVALID_INPUT` · `NOT_FOUND` · `PATH_ESCAPE` · `NOT_A_FILE` · `TOO_LARGE` · `UNSUPPORTED_IMAGE` · `STORE_ERROR`

## Compatibilidad e instalación

| | |
|---|---|
| DeepSeek Harness | **`dsh-v0.3.0-rc.4`** (verificado 2026-12-18); peer `>=0.1.2-rc.1 <0.2.0 \|\| >=0.1.5-alpha.1 <0.2.0 \|\| >=0.1.6-0 <0.2.0 \|\| >=0.1.7-0 <0.2.0 \|\| >=0.2.0-0 <0.4.0-0 \|\| >=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0 \|\| >=0.3.0-0 <0.4.0-0` |
| Node | `^22.19.0 \|\| >=24.9.0` (probado en `24.22.1`), solo ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 \|\| ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 \|\| ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** (PNG mediante `node:zlib`) |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-image-integrity
dsh --profile <name> --dump-config | grep dsh-image-integrity
```

## Configuración

| Clave | Valor por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.image-integrity` | raíz del store y de los registros |
| `workspaceRoot` | `process.cwd()` | las rutas deben resolverse dentro de ella |
| `maxBytes` | `20971520` | límite de archivo (falla, nunca trunca) |
| `maxPixels` | `4000000` | límite de píxeles decodificados |
| `persist` | `true` | guarda las imágenes como evidencia REP + registro |
| `blockSize` / `maxShiftBits` | `16` / `6` | lado del bloque (2–256); tolerancia de bits (0–blockSize²) |
| `minVariance` / `nccThreshold` | `6` / `0.97` | umbral de textura; confirmación NCC |

## Límites de seguridad

- Solo lectura sobre las imágenes; escribe solo bajo `root`.
- La contención por `realpath` rechaza los escapes por enlace simbólico.
- Topes duros de bytes y píxeles; el tope de píxeles se comprueba en el IHDR
  **antes** de inflar, y `inflateSync` está acotado por el tamaño de salida
  esperado. Las fallas son ruidosas.
- Los umbrales por llamada se validan (`blockSize` 2–256, `maxShiftBits`
  0–blockSize², NCC 0–1); un umbral inválido es `INVALID_INPUT`, no un crash.
- El parser PNG comprueba los límites de cada chunk; los formatos no soportados se rechazan, no se adivinan.

## Evaluación

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, `docs/assets/dsh-image-integrity-tool-card-2026-12-13.png`: la salida real de la herramienta se convirtió con `make-session.mjs` en una sesión fixture v4 validada por el host, la renderizó la interfaz web de DSH v0.3.0-rc.1 en un `DSH_HOME` aislado y se capturó con Playwright (2026-12-13; este repositorio no incluye `samples/quickstart`, así que la entrada es la entrada legal mínima construida a partir del esquema de la herramienta y el README, marcada `input_constructed: true` en el spec; tubería de captura: [`00-live/fleet-2026-12-13/assets/toolview-capture/README.md`](https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md)). Los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en `docs/assets/` para enlaces externos.

![dsh-image-integrity suite de tests y benchmark: una mockup ilustrativo (salida real renderizada) de los 23 tests — decodificación PNG, detección de bloques duplicados y espejados, los controles de falsos positivos en imágenes planas y en degradados y el contrato de montaje pasan — seguida del stdout real del benchmark sobre 100 pares sintéticos: precision, recall y F1 de las imágenes manipuladas en 1.0000, tasa de falsos positivos 0.0000, ningún par mal clasificado](https://raw.githubusercontent.com/PerryLink/dsh-image-integrity/main/docs/assets/dsh-image-integrity-demo.gif)

*Animado: la salida real de `pnpm test` y el stdout real de `pnpm run bench:images` el 2026-11-21 (`BENCH_DIR` apuntando al checkout de `dsh-research-bench`; conjunto sintético congelado de 100 pares, sin red). Las marcas de aprobado se omiten porque la fuente del terminal no tiene ese glifo; los nombres de archivo, los conteos y las filas del benchmark son literales.*

**23 tests**: ida y vuelta PNG, rechazo de no-PNG / 16 bits / truncado, rechazo por tope de píxeles desde el IHDR antes de inflar (configurado y por defecto), primitivas de Hamming y NCC, detección de bloques duplicados, detección de espejo horizontal, controles de falsos positivos en imagen plana y en degradado, tamaño de bloque efectivo en imágenes pequeñas, emparejamiento entre dos imágenes, rechazo por dimensiones distintas, runtime (registro REP válido, dos instantáneas por comparación, rechazo de traversal/JPEG/exceso de bytes y píxeles, rechazo de umbrales inválidos), tools (esquemas, check→report, compare, informe malformado, rama de fallo), contrato de montaje (deshabilitado no monta nada, habilitado registra tres herramientas únicas) y contrato del paquete.

**Benchmark — 100 pares sintéticos.** `pnpm run bench:images` puntúa el plugin contra el conjunto congelado (versión del dataset 0.1.0) del repositorio compañero [`dsh-research-bench`](https://github.com/PerryLink/dsh-research-bench) (`data/images`): 25 pares duplicate + 25 flip + 25 unrelated + 25 hard-negative de PNG grises de 8 bits de 64×64, semilla fija, con los positivos copiando bloques de 16×16 alineados a la cuadrícula. El adaptador se ejecuta contra el `lib/` compilado, escribe [`bench/results-images.json`](bench/results-images.json) sin marcas de tiempo (repetirlo sobre los mismos datos produce bytes idénticos) y lee por defecto un checkout hermano `../dsh-research-bench`. Usa `BENCH_DIR` o `node bench/run-images.mjs --data <dir>` para otra ubicación.

| Métrica (50 manipuladas / 50 limpias) | Valor |
|---|---|
| Manipulated precision | 1.0000 |
| Manipulated recall | 1.0000 |
| Manipulated F1 | 1.0000 |
| Tasa de falsos positivos (unrelated + hard-negative) | 0.0000 |
| Subtype recall — duplicate | 1.0000 |
| Subtype recall — flip (horizontal 13 / vertical 12) | 1.0000 |

Confusión: TP 50, FP 0, TN 50, FN 0; ningún par se clasificó mal. La exactitud por categoría es 1.0000 en las cuatro categorías (25/25 cada una). Alcance: los positivos copian bloques de 16×16 **alineados a la cuadrícula**, es decir, la propia unidad del detector; los desplazamientos sub-bloque, la recompresión JPEG, el escalado y la rotación quedan fuera de este conjunto y siguen siendo limitaciones documentadas. Son números sintéticos sobre un fixture congelado, no una afirmación sobre con qué frecuencia las figuras reales reutilizan paneles. El dataset y el generador viven en el repositorio compañero y no se publican con este paquete.

## Limitaciones conocidas (v0.1)

- Solo PNG; sin JPEG/WebP/TIFF.
- Sin robustez a escalado/rotación/recompresión.
- La cuadrícula de bloques está alineada con los ejes; una región duplicada desplazada unos píxeles puede pasar desapercibida.
- Sin análisis de canales de color ni de metadatos (EXIF).

## Licencia

Apache-2.0. Sin código de terceros en tiempo de ejecución.

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
