# dsh-image-integrity

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Abhängigkeitsfreie 8-Bit-PNG-Abbildungsprüfung für DeepSeek Harness: erkennt duplizierte oder gespiegelte Pixelblöcke mit NCC-Bestätigung, REP-v1-Nachweisen und SARIF-2.1.0-Berichten.**

![dsh-image-integrity Tool-Ergebniskarte in der DeepSeek Harness Web UI](docs/assets/dsh-image-integrity-tool-card-2026-12-13.png)

### Zuerst ausprobieren

> Führe `image_check` auf `./fig1.png` aus, um nach duplizierten oder gespiegelten Bereichen zu suchen, und formatiere die Ergebnisse mit `image_report`.

## Überblick

`dsh-image-integrity` prüft wissenschaftliche Abbildungen (nicht-interlaced 8-Bit-PNGs) auf duplizierte oder gespiegelte Bereiche innerhalb eines einzelnen Bildes oder zwischen zwei gleich großen Bildern. Ohne Laufzeitabhängigkeiten auf Basis von `node:zlib` dekodiert es PNG-Bytes lokal, überspringt flache sowie nahezu ebene Verlaufsblöcke zur Vermeidung von Fehlalarmen, bestätigt Trefferkandidaten über Hamming-Distanz und mittelwertfreie normierte Kreuzkorrelation (NCC) und erzeugt REP-v1-Nachweise sowie Markdown- und SARIF-2.1.0-Berichte.

Wiederverwendete Pixel werden als objektiver Prüfhinweis für Menschen ausgegeben, niemals als automatisiertes Fehlverhaltensurteil.

## Schnellstart

Installiere `dsh-research-core` und `dsh-image-integrity` in deinem DeepSeek-Harness-Profil:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-image-integrity
```

Teste im Chat: `Run image_check on ./fig1.png to screen for duplicated or mirrored regions and format the findings with image_report`. Nutze `image_compare` zum Vergleich zweier gleich großer PNGs.

## Kernfunktionen

- **Duplikat- & Spiegelerkennung innerhalb einer Abbildung (`image_check`)**: Erstellt Fingerabdrücke für 16×16-Luminanzblöcke per Mittelwert-Bitmuster und bestätigt wiederholte oder gespiegelte Blöcke per mittelwertfreier NCC.
- **Bildübergreifender Blockabgleich (`image_compare`)**: Erkennt gemeinsame sowie horizontal oder vertikal gespiegelte Bereiche zwischen zwei gleich großen PNG-Dateien.
- **Flächen- & Verlaufsunterdrückung**: Überspringt flache und ebenennahe Blöcke automatisch, damit glatte Verläufe nicht fälschlich markiert werden.
- **Markdown-, SARIF-2.1.0- & REP-v1-Export (`image_report`)**: Gibt Koordinaten, Trefferart, Hamming-Distanz und NCC-Werte aus, optional mit REP-v1-Nachweisspeicherung.

## Funktionsweise

![dsh-image-integrity PNG-Block-Fingerprinting-Ablauf](docs/assets/dsh-image-integrity-flow-v5-light.svg)

1. Der PNG-Parser prüft Dateigröße und IHDR-Pixellimit **vor** dem Dekomprimieren und begrenzt `inflateSync` auf die erwartete Bytelänge.
2. Dekodierte Pixel werden in Luminanz gewandelt und in `blockSize × blockSize`-Blöcke (Standard `16×16`) geteilt; flache Blöcke unter `minVariance` werden übersprungen.
3. Verbleibende Blöcke werden per Mittelwert-Bitmuster gehasht, Kandidaten innerhalb von `maxShiftBits` per mittelwertfreier NCC (`>= 0.97` Standard) bestätigt und durch `image_report` als Markdown und SARIF 2.1.0 ausgegeben.

## Befehle, Tools & UI

| Tool | Zweck |
| --- | --- |
| `image_check` | Erkennt duplizierte oder gespiegelte Texturblöcke in einem 8-Bit-PNG |
| `image_compare` | Erkennt gemeinsame duplizierte oder gespiegelte Blöcke zwischen zwei gleich großen 8-Bit-PNGs |
| `image_report` | Formatiert ein Analyseergebnis als Markdown- und SARIF-2.1.0-Warnungen |

## Konfiguration

Alle Schwellenwerte (`blockSize`, `maxShiftBits`, `minVariance`, `nccThreshold`), Byte-/Pixellimits und Fehlercodes sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur lesend & Schutz vor Dekompressionsbomben**: Prüft IHDR-Pixellimits vor dem Entpacken, begrenzt `inflateSync`, erzwingt `realpath`-Bindung an `workspaceRoot` und sendet keine Netzwerkanfragen.
- **Nur nicht-interlaced 8-Bit-PNG**: Lehnt JPEG, 16-Bit- und interlaced PNGs mit `UNSUPPORTED_IMAGE` ab; `image_compare` verlangt identische Abmessungen ohne Skalierung.
- **Pixelhinweis, kein Fehlverhaltensurteil**: Maßstabsbalken, Kontrollen, Symbole und Hintergründe teilen legitim Pixel; starke JPEG-Neukompression, Skalierung oder Drehung können den Blockabgleich umgehen.

## Kompatibilität

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an `0.4.1-alpha.1` PTC-Standardmodus) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · Lizenz: Apache-2.0

## Erweiterungen & fortgeschrittene Nutzung

- **Synthetischer Benchmark**: Führe `pnpm run bench:images` gegen den 100-Paare-Datensatz aus `dsh-research-bench` aus, um Präzision und Recall deterministisch lokal zu prüfen.

## FAQ

**Warum lehnt `image_check` meine JPEG-Abbildung ab?**
`dsh-image-integrity` dekodiert nur nicht-interlaced 8-Bit-PNGs, um verlustbehaftete Artefakte und native Decoder-Abhängigkeiten zu vermeiden; exportiere Abbildungen vorab als verlustfreies PNG.

**Beweist ein Trefferbereich eine Bildmanipulation?**
Nein. Legitime wiederholte Elemente (z. B. Maßstabsbalken, Kontrollbanden oder Symbole) erzeugen ebenfalls Treffer; prüfe die Koordinaten stets visuell.

## Ökosystem & Interoperabilität

`dsh-image-integrity` arbeitet mit `dsh-research-core` und `dsh-research-bench` zusammen. Die gesamte Plugin-Familie findest du in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm test
pnpm build
```

Lizenziert unter der [Apache-2.0-Lizenz](LICENSE). Community-Plugin, nicht mit DeepSeek verbunden.
