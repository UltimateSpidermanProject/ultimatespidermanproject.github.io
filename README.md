# [USMProject](https://ultimatespidermanproject.github.io/)

Watch the [USMProject trailer](https://youtu.be/joiFiHivtjc), compare the same gameplay in [Original and Remaster](https://ultimatespidermanproject.github.io/#editions), or search the [modding wiki](https://ultimatespidermanproject.github.io/modding/).

This repository hosts the static website for USMProject, an unofficial fan project for the PC edition of *Ultimate Spider-Man* (2005). The [engine and tools](https://github.com/UltimateSpidermanProject/USMProject) are available as source code. Playing requires your own PC copy of the game.

[Download for Windows](https://github.com/UltimateSpidermanProject/USMProject/releases/latest/download/USMProject-Windows.zip) · [Original only](https://github.com/UltimateSpidermanProject/USMProject/releases/latest/download/USMProject-Original.zip) · [Latest release](https://github.com/UltimateSpidermanProject/USMProject/releases/latest)

[Source code](https://github.com/UltimateSpidermanProject/USMProject/tree/main) · [Build instructions](https://ultimatespidermanproject.github.io/modding/building.html) · [Engine license](https://github.com/UltimateSpidermanProject/USMProject/blob/main/LICENSE)

[Join Discord](https://discord.gg/N8xvCjch9Y) for development updates.

## Website

GitHub Pages serves this branch directly. Open `index.html` for a local preview, or run `python -m http.server 8000 --bind 127.0.0.1` in the repository and visit [localhost](http://127.0.0.1:8000/) to use the embedded player.

The homepage follows the latest stable GitHub release. It prefers the `-Portable.zip` package for each edition when available. The standard Windows and Original links work without JavaScript. A new release with the same package names needs no site edit.

The asset browser indexes identifiers and format metadata. It does not supply the corresponding sounds, textures or models. The screenshots show gameplay from a PC installation. All third-party names, trademarks and game artwork belong to their respective owners. This project is independent of the original developers and publisher.

The website language picker covers the homepage, asset browser, character profiles and wiki. The site reads translations from `i18n/` and keeps resource names, pack IDs, commands and manifest examples intact. When editing page text or interface labels, update the matching source keys in the locale files. A link with `?lang=pt-BR` (before any `#` fragment) opens directly in that language.

## Reuse

The [noncommercial license](LICENSE) applies to the original site code and documentation made available under it. You can adapt and share those contributions for free for noncommercial purposes. Keep the license, credit the contributors and identify your changes.

The [mod manager guide](https://ultimatespidermanproject.github.io/modding/modtool.html) credits the USM Mod Tool contributors. Their work retains its [MIT terms](Mod-manager-MIT.txt). The site license does not grant rights to the original game, artwork, screenshots, footage, asset metadata or other third-party material. The engine is distributed separately from this website.
