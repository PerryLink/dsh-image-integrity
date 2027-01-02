# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Verificación de integridad de figuras PNG de 8 bits sin dependencias para DeepSeek Harness: detecta bloques de píxeles duplicados o reflejados con confirmación NCC, evidencia REP v1 e informes SARIF 2.1.0.**

![Tarjeta de resultado real de dsh-image-integrity en DeepSeek Harness Web UI](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

### Prueba esto primero

> Ejecuta `image_check` sobre `./fig1.png` para detectar regiones duplicadas o reflejadas y formatea los hallazgos con `image_report`.

## Descripción general

`dsh-image-integrity` examina figuras científicas (PNG de 8 bits no entrelazados) en busca de regiones duplicadas o reflejadas dentro de una sola imagen o entre dos imágenes de idénticas dimensiones. Construido sin dependencias de ejecución usando `node:zlib`, decodifica PNG localmente, omite bloques planos o degradados casi planos para evitar falsos positivos, confirma coincidencias candidatas mediante distancia de Hamming y correlación cruzada normalizada de media cero (NCC), y emite evidencia REP v1 junto con informes Markdown y SARIF 2.1.0.

Los píxeles reutilizados se presentan como una pista objetiva para inspección humana, nunca como una acusación automatizada de mala conducta.

## Inicio rápido

Instala `dsh-research-core` y `dsh-image-integrity` en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

Prueba un primer mensaje en el chat: `Run image_check on ./fig1.png to screen for duplicated or mirrored regions and format the findings with image_report`. Usa `image_compare` para comparar dos PNG del mismo tamaño.

## Capacidades principales

- **Detección intra-figura de duplicados y espejos (`image_check`)**: genera huellas de bloques de luminancia de 16×16 mediante patrones de bits por umbral medio y confirma bloques repetidos o reflejados con NCC de media cero.
- **Coincidencia de bloques entre figuras (`image_compare`)**: detecta regiones compartidas o reflejadas horizontal/verticalmente entre dos imágenes PNG de igual dimensión.
- **Supresión de planos y degradados**: omite automáticamente bloques planos y bloques cercanos a un plano ajustado para evitar falsos positivos en degradados suaves.
- **Exportación Markdown, SARIF 2.1.0 y REP v1 (`image_report`)**: entrega coordenadas por región, tipo de coincidencia, distancia de Hamming y puntuaciones NCC, con persistencia opcional REP v1.

## Cómo funciona

![Flujo de huellas de bloques PNG de dsh-image-integrity](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. El analizador PNG valida el tamaño del archivo y el límite de píxeles IHDR **antes** de descomprimir los datos, acotando `inflateSync` a la longitud esperada.
2. Los píxeles decodificados se convierten a luminancia y se dividen en bloques `blockSize × blockSize` (por defecto `16×16`); se omiten los bloques planos o casi planos por debajo de `minVariance`.
3. Los bloques restantes se resumen con patrones de bits por umbral medio, los candidatos dentro de `maxShiftBits` se confirman con NCC de media cero (`>= 0.97` por defecto) y `image_report` genera Markdown y SARIF 2.1.0.

## Comandos, herramientas e interfaz

| Herramienta | Propósito |
| --- | --- |
| `image_check` | Detecta bloques con textura duplicados o reflejados en un único PNG de 8 bits |
| `image_compare` | Detecta bloques duplicados o reflejados compartidos entre dos PNG de 8 bits de igual dimensión |
| `image_report` | Convierte un resultado de análisis en advertencias Markdown y SARIF 2.1.0 |

## Configuración

Todos los umbrales predeterminados (`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), límites de bytes/píxeles y códigos de error están documentados en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y defensa contra bombas de descompresión**: verifica límites de píxeles IHDR antes de descomprimir, acota `inflateSync`, exige contención `realpath` dentro de `workspaceRoot` y no realiza peticiones de red.
- **Solo PNG de 8 bits no entrelazado**: rechaza JPEG, 16 bits y PNG entrelazados con `UNSUPPORTED_IMAGE`; `image_compare` exige dimensiones idénticas y nunca redimensiona.
- **Pista de píxeles, no veredicto de mala conducta**: controles repetidos, barras de escala, iconos y fondos comparten píxeles legítimamente; la recompresión JPEG agresiva, el escalado o la rotación pueden evadir la detección por bloques.

## Compatibilidad

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · SO: Windows / macOS / Linux · Licencia: Apache-2.0

## Extensiones y uso avanzado

- **Benchmark sintético**: ejecuta `pnpm run bench:images` contra el conjunto sintético de 100 pares de `dsh-research-bench` para verificar precisión y exhaustividad deterministas localmente.

## Preguntas frecuentes

**¿Por qué `image_check` rechazó mi figura JPEG?**
`dsh-image-integrity` solo decodifica PNG de 8 bits no entrelazados para evitar artefactos de compresión con pérdida y dependencias nativas; exporta la figura como PNG sin pérdida antes de analizarla.

**¿Una región coincidente prueba manipulación de imágenes?**
No. Elementos repetidos legítimos (como barras de escala, bandas de control o iconos) también producen coincidencias; inspecciona siempre las coordenadas visualmente.

## Ecosistema e interoperabilidad

`dsh-image-integrity` se integra con `dsh-research-core` y `dsh-research-bench`. Consulta toda la familia de plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado bajo la [Licencia Apache-2.0](LICENSE). Plugin comunitario, no afiliado con DeepSeek.
