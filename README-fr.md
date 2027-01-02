# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Contrôle d'intégrité de figures PNG 8 bits sans dépendance pour DeepSeek Harness : détecte les blocs de pixels dupliqués ou en miroir avec confirmation NCC, preuve REP v1 et rapports SARIF 2.1.0.**

![Carte de résultat réelle dsh-image-integrity dans DeepSeek Harness Web UI](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

### Essayez d'abord ceci

> Exécute `image_check` sur `./fig1.png` pour repérer les régions dupliquées ou en miroir et formate les résultats avec `image_report`.

## Présentation

`dsh-image-integrity` inspecte les figures scientifiques (PNG 8 bits non entrelacés) afin de repérer les régions dupliquées ou en miroir au sein d'une image ou entre deux images de mêmes dimensions. Construit sans dépendance d'exécution grâce à `node:zlib`, il décode les octets PNG localement, ignore les blocs plats ou quasi-plans pour limiter les faux positifs, confirme les correspondances candidates par distance de Hamming et corrélation croisée normalisée centrée (NCC), et génère des preuves REP v1 ainsi que des rapports Markdown et SARIF 2.1.0.

Les pixels réutilisés constituent un indice objectif destiné à une inspection humaine, jamais une accusation automatique de fraude.

## Démarrage rapide

Installez `dsh-research-core` et `dsh-image-integrity` dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

Essayez une première requête : `Run image_check on ./fig1.png to screen for duplicated or mirrored regions and format the findings with image_report`. Utilisez `image_compare` pour comparer deux PNG de mêmes dimensions.

## Fonctionnalités principales

- **Détection intra-figure de doublons et miroirs (`image_check`)** : calcule l'empreinte de blocs de luminance 16×16 par seuillage moyen et confirme les blocs répétés ou inversés via NCC centrée.
- **Comparaison inter-figures (`image_compare`)** : détecte les régions partagées ou inversées horizontalement/verticalement entre deux PNG de mêmes dimensions.
- **Suppression des zones plates et dégradés** : ignore automatiquement les blocs plats ou proches d'un plan ajusté pour éviter les faux positifs sur les dégradés lisses.
- **Export Markdown, SARIF 2.1.0 et REP v1 (`image_report`)** : fournit les coordonnées, le type de correspondance, la distance de Hamming et le score NCC, avec persistance REP v1 optionnelle.

## Fonctionnement

![Flux d'empreintes de blocs PNG dsh-image-integrity](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. L'analyseur PNG vérifie la taille du fichier et la limite de pixels IHDR **avant** la décompression, en bornant `inflateSync` à la taille attendue.
2. Les pixels décodés sont convertis en luminance et découpés en blocs `blockSize × blockSize` (`16×16` par défaut) ; les blocs sous `minVariance` sont ignorés.
3. Les blocs restants sont hachés par motif binaire sur moyenne, les candidats sous `maxShiftBits` sont confirmés par NCC centrée (`>= 0.97` par défaut), puis `image_report` génère Markdown et SARIF 2.1.0.

## Commandes, outils et interface

| Outil | Rôle |
| --- | --- |
| `image_check` | Détecte les blocs texturés dupliqués ou en miroir dans un PNG 8 bits |
| `image_compare` | Détecte les blocs dupliqués ou en miroir partagés entre deux PNG 8 bits de mêmes dimensions |
| `image_report` | Met en forme un résultat d'analyse en avertissements Markdown et SARIF 2.1.0 |

## Configuration

Les seuils par défaut (`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), limites d'octets/pixels et codes d'erreur sont documentés dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Lecture seule et défense anti-bombe de décompression** : contrôle les limites IHDR avant décompression, borne `inflateSync`, impose le confinement `realpath` dans `workspaceRoot` et n'effectue aucune requête réseau.
- **PNG 8 bits non entrelacé uniquement** : rejette JPEG, 16 bits et PNG entrelacés avec `UNSUPPORTED_IMAGE` ; `image_compare` exige des dimensions identiques sans redimensionnement.
- **Indice pixel, pas verdict de fraude** : barres d'échelle, icônes et motifs légitimes peuvent partager des pixels ; une forte recompression JPEG, mise à l'échelle ou rotation peut échapper à la détection.

## Compatibilité

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · OS : Windows / macOS / Linux · Licence : Apache-2.0

## Extensions et utilisation avancée

- **Benchmark synthétique** : exécutez `pnpm run bench:images` sur le jeu synthétique de 100 paires `dsh-research-bench` pour vérifier localement précision et rappel déterministes.

## FAQ

**Pourquoi `image_check` a-t-il rejeté ma figure JPEG ?**
`dsh-image-integrity` ne décode que les PNG 8 bits non entrelacés afin d'éviter les artefacts de compression avec perte et les dépendances natives ; exportez votre figure en PNG sans perte avant analyse.

**Une région correspondante prouve-t-elle une manipulation d'image ?**
Non. Des éléments répétés légitimes (barres d'échelle, témoins, icônes) produisent aussi des correspondances ; inspectez toujours les coordonnées visuellement.

## Écosystème et interopérabilité

`dsh-image-integrity` s'intègre avec `dsh-research-core` et `dsh-research-bench`. Consultez toute la famille de plugins dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm test
pnpm build
```

Distribué sous licence [Apache-2.0](LICENSE). Plugin communautaire non affilié à DeepSeek.
