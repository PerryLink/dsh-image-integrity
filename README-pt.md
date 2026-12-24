# dsh-image-integrity

**Verificações de integridade de figuras PNG de 8 bits sem dependências para DeepSeek Harness: detecta blocos de pixels duplicados ou espelhados com confirmação NCC, evidência REP v1 e relatórios SARIF 2.1.0.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24.9-brightgreen.svg)]()

[English](README.md) · [简体中文](README-zh.md)

![dsh-image-integrity real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,557** (2026-11-08 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-image-integrity); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-image-integrity` examina figuras científicas (PNGs de 8 bits não entrelaçados) em busca de regiões duplicadas ou espelhadas dentro de uma única imagem ou entre duas imagens de dimensões idênticas. Construído sem dependências de execução usando `node:zlib`, decodifica bytes PNG localmente, ignora blocos planos e gradientes quase planos para evitar falsos positivos, confirma correspondências candidatas usando distância de Hamming mais correlação cruzada normalizada de média zero (NCC) e emite evidências REP v1 junto com relatórios Markdown e SARIF 2.1.0.

Pixels reutilizados são apresentados como um indício objetivo para inspeção humana, nunca como uma alegação automatizada de má conduta.

## Início rápido

Instale `dsh-research-core` e `dsh-image-integrity` no seu perfil DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

Execute `image_check` para verificar um único PNG em busca de duplicatas internas ou espelhamentos, `image_compare` para comparar dois PNGs de mesmo tamanho e `image_report` para formatar os achados em Markdown e SARIF 2.1.0.

## Recursos principais

- **Detecção de duplicação e espelhamento intra-figura (`image_check`)**: Gera impressões digitais de blocos de luminância 16×16 via padrões de bits por limiar médio e confirma blocos repetidos ou espelhados com NCC de média zero.
- **Correspondência de blocos entre figuras (`image_compare`)**: Detecta regiões compartilhadas ou espelhadas horizontal/verticalmente entre duas imagens PNG de mesma dimensão.
- **Supressão de áreas planas e gradientes**: Ignora automaticamente blocos planos e blocos próximos a um plano ajustado para que gradientes suaves não sejam marcados falsamente como duplicatas.
- **Exportação Markdown, SARIF 2.1.0 e REP v1 (`image_report`)**: Emite coordenadas por região, tipo de correspondência, distância de Hamming e pontuações NCC, com persistência opcional de evidência REP v1.

## Como funciona

![dsh-image-integrity PNG block-fingerprinting flow](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. O analisador PNG valida o tamanho do arquivo e verifica o limite de pixels IHDR **antes** de descomprimir os dados de pixels, limitando `inflateSync` ao tamanho de bytes esperado.
2. Os pixels decodificados são convertidos em luminância e divididos em blocos `blockSize × blockSize` (padrão `16×16`); blocos planos e quase planos abaixo de `minVariance` são ignorados.
3. Os blocos restantes recebem hash por padrões de bits de limiar médio (robustos a deslocamentos de brilho), deslocamentos candidatos dentro de `maxShiftBits` são confirmados via NCC de média zero (`>= 0.97` padrão) e `image_report` renderiza Markdown e SARIF 2.1.0.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade |
| --- | --- |
| `image_check` | Detecta blocos texturizados duplicados ou espelhados em um único PNG de 8 bits |
| `image_compare` | Detecta blocos texturizados duplicados ou espelhados compartilhados entre dois PNGs de 8 bits de mesma dimensão |
| `image_report` | Renderiza um resultado de análise em avisos Markdown e SARIF 2.1.0 |

## Configuração

Todos os padrões de limiar (`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), limites de bytes/pixels e códigos de erro estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura em imagens e defesa contra bomba de descompressão**: Verifica limites de pixels IHDR antes da descompressão, limita a saída de `inflateSync`, impõe contenção `realpath` dentro de `workspaceRoot` e faz zero requisições de rede.
- **Apenas PNG de 8 bits não entrelaçado**: Rejeita JPEG, PNG de 16 bits e PNG entrelaçado com `UNSUPPORTED_IMAGE`; `image_compare` exige dimensões idênticas e nunca redimensiona.
- **Indício de pixels, não veredito de má conduta**: Controles repetidos, barras de escala, ícones e padrões de fundo compartilham pixels legitimamente; recompressão JPEG pesada, redimensionamento, rotação ou mesclagem também podem escapar da correspondência de blocos.

## Compatibilidade

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1` · Node.js `>=24.9.0 <25` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- automd:compat -->

## Extensões e uso avançado

- **Benchmark sintético**: Execute `pnpm run bench:images` contra o conjunto de dados sintético de 100 pares do `dsh-research-bench` para verificar localmente a precisão e revocação determinísticas.

## Perguntas frequentes

**Por que `image_check` rejeitou minha figura JPEG?**
`dsh-image-integrity` decodifica apenas PNGs de 8 bits não entrelaçados para evitar artefatos de compressão com perdas e dependências de decodificador nativo; exporte figuras como PNG sem perdas antes da triagem.

**Uma região correspondente prova manipulação de imagem?**
Não. Elementos repetidos legítimos (como barras de escala, faixas de controle ou ícones) também produzem blocos correspondentes; sempre inspecione as coordenadas visualmente.

## Ecossistema e interoperabilidade

`dsh-image-integrity` integra-se com `dsh-research-core` e `dsh-research-bench`. Veja todos os 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado sob a [Licença Apache-2.0](LICENSE). Plugin comunitário, não afiliado à DeepSeek.

<!-- automd:footer -->
