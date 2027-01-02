# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Verificação de integridade de figuras PNG de 8 bits sem dependências para DeepSeek Harness: detecta blocos de pixels duplicados ou espelhados com confirmação NCC, evidência REP v1 e relatórios SARIF 2.1.0.**

![Cartão de resultado real do dsh-image-integrity na DeepSeek Harness Web UI](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

### Experimente isto primeiro

> Execute `image_check` em `./fig1.png` para rastrear regiões duplicadas ou espelhadas e formate os achados com `image_report`.

## Visão geral

`dsh-image-integrity` rastreia figuras científicas (PNGs de 8 bits não entrelaçados) em busca de regiões duplicadas ou espelhadas dentro de uma única imagem ou entre duas imagens de dimensões idênticas. Construído com zero dependências de execução usando `node:zlib`, decodifica PNG localmente, ignora blocos planos e gradientes quase planos para evitar falsos positivos, confirma correspondências candidatas usando distância de Hamming e correlação cruzada normalizada de média zero (NCC), e emite evidências REP v1 junto com relatórios Markdown e SARIF 2.1.0.

Pixels reutilizados são apresentados como uma pista objetiva para inspeção humana, nunca como alegação automatizada de má conduta.

## Início rápido

Instale `dsh-research-core` e `dsh-image-integrity` no seu perfil DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

Experimente no chat: `Run image_check on ./fig1.png to screen for duplicated or mirrored regions and format the findings with image_report`. Use `image_compare` ao comparar dois PNGs de mesmo tamanho.

## Recursos principais

- **Detecção intra-figura de duplicação e espelhamento (`image_check`)**: cria impressões digitais de blocos de luminância 16×16 via padrões de bits por limiar médio e confirma blocos repetidos ou espelhados com NCC de média zero.
- **Correspondência de blocos entre figuras (`image_compare`)**: detecta regiões compartilhadas ou espelhadas horizontal/verticalmente entre duas imagens PNG de mesma dimensão.
- **Supressão de áreas planas e gradientes**: ignora automaticamente blocos planos e próximos a um plano ajustado para evitar falsos positivos em gradientes suaves.
- **Exportação Markdown, SARIF 2.1.0 e REP v1 (`image_report`)**: gera coordenadas por região, tipo de correspondência, distância de Hamming e pontuações NCC, com persistência opcional REP v1.

## Como funciona

![Fluxo de impressão digital de blocos PNG do dsh-image-integrity](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. O analisador PNG valida o tamanho do arquivo e o limite de pixels IHDR **antes** de descomprimir os dados, restringindo `inflateSync` ao comprimento esperado.
2. Os pixels decodificados são convertidos em luminância e divididos em blocos `blockSize × blockSize` (padrão `16×16`); blocos planos ou quase planos abaixo de `minVariance` são ignorados.
3. Os blocos restantes recebem hash por padrão de bits de limiar médio, candidatos dentro de `maxShiftBits` são confirmados via NCC de média zero (`>= 0.97` padrão) e `image_report` renderiza Markdown e SARIF 2.1.0.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade |
| --- | --- |
| `image_check` | Detecta blocos texturizados duplicados ou espelhados em um único PNG de 8 bits |
| `image_compare` | Detecta blocos duplicados ou espelhados compartilhados entre dois PNGs de 8 bits de mesma dimensão |
| `image_report` | Renderiza um resultado de análise em avisos Markdown e SARIF 2.1.0 |

## Configuração

Todos os limiares padrão (`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), limites de bytes/pixels e códigos de erro estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e defesa contra bombas de descompressão**: verifica limites de pixels IHDR antes da descompressão, limita a saída de `inflateSync`, impõe contenção `realpath` dentro de `workspaceRoot` e faz zero requisições de rede.
- **Apenas PNG de 8 bits não entrelaçado**: rejeita JPEG, 16 bits e PNGs entrelaçados com `UNSUPPORTED_IMAGE`; `image_compare` exige dimensões idênticas e nunca redimensiona.
- **Pista de pixels, não veredicto de má conduta**: controles repetidos, barras de escala, ícones e padrões de fundo compartilham pixels legitimamente; recompressão JPEG intensa, redimensionamento ou rotação podem escapar da detecção por blocos.

## Compatibilidade

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · SO: Windows / macOS / Linux · Licença: Apache-2.0

## Extensões e uso avançado

- **Benchmark sintético**: execute `pnpm run bench:images` contra o conjunto sintético de 100 pares do `dsh-research-bench` para verificar precisão e revocação determinísticas localmente.

## Perguntas frequentes

**Por que `image_check` rejeitou minha figura JPEG?**
`dsh-image-integrity` decodifica apenas PNGs de 8 bits não entrelaçados para evitar artefatos de compressão com perdas e dependências nativas; exporte a figura como PNG sem perdas antes da triagem.

**Uma região correspondente comprova manipulação da imagem?**
Não. Elementos repetidos legítimos (como barras de escala, bandas de controle ou ícones) também produzem blocos correspondentes; inspecione sempre as coordenadas visualmente.

## Ecossistema e interoperabilidade

`dsh-image-integrity` integra-se com `dsh-research-core` e `dsh-research-bench`. Veja toda a família de plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado sob a [Licença Apache-2.0](LICENSE). Plugin comunitário, sem afiliação com a DeepSeek.
