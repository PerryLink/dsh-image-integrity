# dsh-image-integrity

**Verificaciones de integridad de figuras PNG de 8 bits sin dependencias para DeepSeek Harness: detecta bloques de píxeles duplicados o reflejados con confirmación NCC, evidencia REP v1 e informes SARIF 2.1.0.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

[English](README.md) · [简体中文](README-zh.md)

![dsh-image-integrity real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,557** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-image-integrity); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-image-integrity` examina figuras científicas (PNG de 8 bits no entrelazados) en busca de regiones duplicadas o reflejadas dentro de una sola imagen o entre dos imágenes de dimensiones idénticas. Construido sin dependencias en tiempo de ejecución usando `node:zlib`, decodifica bytes PNG localmente, omite bloques planos y gradientes casi planos para evitar falsos positivos, confirma coincidencias candidatas mediante distancia de Hamming más correlación cruzada normalizada de media cero (NCC) y emite evidencia REP v1 junto con informes Markdown y SARIF 2.1.0.

Los píxeles reutilizados se presentan como un indicio objetivo para inspección humana, nunca como una afirmación automatizada de mala conducta.

## Inicio rápido

Instala `dsh-research-core` y `dsh-image-integrity` en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

Ejecuta `image_check` para analizar un solo PNG en busca de duplicados internos o reflejos, `image_compare` para comparar dos PNG del mismo tamaño e `image_report` para formatear los hallazgos en Markdown y SARIF 2.1.0.

## Capacidades principales

- **Detección de duplicación y reflejo intra-figura (`image_check`)**: Genera huellas de bloques de luminancia de 16×16 mediante patrones de bits por umbral medio y confirma bloques repetidos o reflejados con NCC de media cero.
- **Coincidencia de bloques entre figuras (`image_compare`)**: Detecta regiones compartidas o reflejadas horizontal/verticalmente entre dos imágenes PNG de las mismas dimensiones.
- **Supresión de planos y gradientes**: Omite automáticamente bloques planos y bloques cercanos a un plano ajustado para que los gradientes suaves no se marquen falsamente como duplicados.
- **Exportación Markdown, SARIF 2.1.0 y REP v1 (`image_report`)**: Genera coordenadas por región, tipo de coincidencia, distancia de Hamming y puntuaciones NCC, con persistencia opcional de evidencia REP v1.

## Cómo funciona

![dsh-image-integrity PNG block-fingerprinting flow](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. El analizador PNG valida el tamaño del archivo y comprueba el límite de píxeles IHDR **antes** de descomprimir los datos de píxeles, acotando `inflateSync` a la longitud de bytes esperada.
2. Los píxeles decodificados se convierten a luminancia y se dividen en bloques de `blockSize × blockSize` (por defecto `16×16`); se omiten los bloques planos y casi planos por debajo de `minVariance`.
3. Los bloques restantes se resumen mediante patrones de bits por umbral medio (robustos a desplazamientos de brillo), los desplazamientos candidatos dentro de `maxShiftBits` se confirman con NCC de media cero (`>= 0.97` por defecto) e `image_report` genera Markdown y SARIF 2.1.0.

## Comandos, herramientas e interfaz

| Herramienta | Propósito |
| --- | --- |
| `image_check` | Detecta bloques texturizados duplicados o reflejados dentro de un solo PNG de 8 bits |
| `image_compare` | Detecta bloques texturizados duplicados o reflejados compartidos entre dos PNG de 8 bits de iguales dimensiones |
| `image_report` | Renderiza un resultado de análisis en advertencias Markdown y SARIF 2.1.0 |

## Configuración

Todos los valores por defecto de umbrales (`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), límites de bytes/píxeles y códigos de error están documentados en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura en imágenes y defensa contra bombas de descompresión**: Comprueba los límites de píxeles IHDR antes de descomprimir, acota la salida de `inflateSync`, exige contención `realpath` dentro de `workspaceRoot` y realiza cero solicitudes de red.
- **Solo PNG de 8 bits no entrelazados**: Rechaza JPEG, PNG de 16 bits y PNG entrelazados con `UNSUPPORTED_IMAGE`; `image_compare` requiere dimensiones idénticas y nunca redimensiona.
- **Indicio de píxeles, no veredicto de mala conducta**: Los controles repetidos, barras de escala, iconos y patrones de fondo comparten píxeles legítimamente; la recompresión JPEG intensa, el escalado, la rotación o la mezcla también pueden evadir la coincidencia de bloques.

## Compatibilidad

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1` · Node.js `>=24.9.0 <25` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- automd:compat -->

## Extensiones y uso avanzado

- **Benchmark sintético**: Ejecuta `pnpm run bench:images` contra el conjunto de datos sintético de 100 pares del complemento `dsh-research-bench` para verificar localmente la precisión y cobertura deterministas.

## Preguntas frecuentes

**¿Por qué rechazó `image_check` mi figura JPEG?**
`dsh-image-integrity` decodifica únicamente PNG de 8 bits no entrelazados para evitar artefactos de compresión con pérdida y dependencias de decodificadores nativos; exporta las figuras como PNG sin pérdida antes de analizarlas.

**¿Una región coincidente demuestra manipulación de imagen?**
No. Los elementos repetidos legítimos (como barras de escala, bandas de control o iconos) también producen bloques coincidentes; inspecciona siempre las coordenadas visualmente.

## Ecosistema e interoperabilidad

`dsh-image-integrity` se integra con `dsh-research-core` y `dsh-research-bench`. Consulta los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado bajo la [Licencia Apache-2.0](LICENSE). Complemento comunitario, no afiliado a DeepSeek.

<!-- automd:footer -->
