# SDG check

A plugin for [happenings](https://github.com/federated-happenings/happenings). It notes which of the UN's 17 Sustainable Development Goals an event is about, and which words gave it away:

> **SDG-Check** Thema: Ziel 12 Nachhaltiger Konsum. Erkannt an: repair

It goes by a [list of words](assembly/goals.ts), mostly German, and needs no language model. A word in the title is enough; words in the description need company. It says what an event is about, not what it achieves.

**Wrong or missing?** The list is the place to change. Add a line to the tests that shows what you mean.

## Build

```sh
npm ci
npm run build   # build/sdg.wasm
npm test
```

Try the file in the app under *Mehr → Betreiben → Plugins → Eigene Datei*.

## A plugin of your own

This repository is meant as a template. A plugin is a WebAssembly module with three exports and no imports, and with [manifest.toml](manifest.toml) inside:

| | |
| --- | --- |
| `memory` | its memory |
| `alloc(size) → address` | room for the input |
| `run(address, size) → address << 32 \| size` | JSON in, JSON out |

In goes `{"api": 1, "event": {"title": "…"}}` with the fields the manifest names. Out comes `null` or `{"text": "One sentence.", "tags": [{"id": "sdg:12", "label": "12 Nachhaltiger Konsum"}]}`. The details are in [docs/plugins.md](https://github.com/federated-happenings/happenings/blob/main/docs/plugins.md). Any language that compiles to WebAssembly will do; this one uses AssemblyScript.

To get into the app's directory, open a pull request in [plugins](https://github.com/federated-happenings/plugins).

AGPL-3.0
