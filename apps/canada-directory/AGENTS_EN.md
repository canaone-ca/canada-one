[Русский](AGENTS.md) · [English](AGENTS_EN.md)

# Contributing to Business directory

This is a standalone static application with a RU/EN interface. See the [README](README_EN.md) for launch commands and ports. Run `node --test` before submitting a change.

Preserve translation pairs, stable IDs and the visible demo-data label. Check both languages, narrow and wide layouts, keyboard operation and offline reload. See the [data format](docs/DATA_FORMAT_EN.md).

Use local assets. Do not add secrets, personal details, analytics or dependencies on neighbouring apps. Bump the cache version in `sw.js` after shell changes; both manifests and `language.js` must be cached. Preserve MIT © Canada One. See the [trademark notice](TRADEMARK_EN.md) for branding rules.
