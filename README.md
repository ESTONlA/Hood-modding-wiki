# HOOD Modding Wiki

<!-- wiki-badges:start -->
[![HOOD 0.14.38](https://img.shields.io/badge/HOOD-0.14.38-5b8def?style=for-the-badge&labelColor=20232a)](docs/introduction.html#version)
[![Native Mod API 1](https://img.shields.io/badge/Native_Mod_API-1-5b8def?style=for-the-badge&labelColor=20232a)](docs/api-overview.html)
[![61 guides and reference chapters](https://img.shields.io/badge/Guides_%26_references-61-5b8def?style=for-the-badge&labelColor=20232a)](docs/introduction.html#start)
[![Wiki v1.5.0](https://img.shields.io/badge/Wiki-v1.5.0-5b8def?style=for-the-badge&labelColor=20232a)](docs/changelog.html#v1-5-0)
[![7,898 PCK entries](https://img.shields.io/badge/PCK_entries-7898-5b8def?style=for-the-badge&labelColor=20232a)](docs/pck-reference.html)
<!-- wiki-badges:end -->

Setup notes, GDScript guides and game references for modding HOOD.

<!-- wiki-count:start -->
There are 61 guides and reference chapters covering HOOD 0.14.38 and native Mod API 1. The [PCK browser](docs/pck-reference.html) indexes all 7,898 directory entries and 4,742 resource references from the installed game pack. The [game data catalogs](docs/game-catalogs.html) show IDs and values loaded by the unmodded game. The [source atlas](docs/source-atlas.html) and [344 exported fields](docs/resource-fields.html) connect those values to scripts, declarations, and line numbers.
<!-- wiki-count:end -->

Start with [SirWise's beginner tutorial](docs/sirwise-tutorial.html), shared here with permission, or follow [your first mod](docs/first-mod.html) and confirm it started in the log. The [eight downloadable example projects](docs/mod-examples.html) cover item variants, crafting, vehicles, phone apps, quests, world additions, settings, script patches, and host messages.

The [manifest guide](docs/project-structure.html) explains the files a mod needs. The [co-op guide](docs/multiplayer.html) covers gameplay mod matching and host authority, and the [packaging guide](docs/packaging.html) walks through local releases and Steam Workshop publishing.

The [wiki changelog](docs/changelog.html) tracks documentation releases. Download a [starter or checklist](docs/mod-templates.html) for your own project.

For a complete walkthrough, start with [your first test session](docs/first-session.html). The [Godot scene workshop](docs/godot-scene-setup.html) goes from an empty project to a custom prop in HOOD. The [dealer vehicle tutorial](docs/vehicle-variant-walkthrough.html) takes a car from the stock scene through purchase and save tests. Other walkthroughs cover [ATM limits](docs/banking-and-atms.html), [laundering batches](docs/businesses-and-laundering.html), [vehicle upgrades](docs/vehicle-upgrades.html), and [road placement](docs/pedestrian-and-road-tests.html).

Use the sidebar to move from setup and example mods to individual gameplay systems, reference tables, and testing. Site search ranks guide titles and section headings. Use the PCK browser to search resource paths and source symbols, or the game data catalogs for exact item and recipe IDs.

## Run locally

```sh
npm run dev
```

You just need Node.js. The command builds the site and opens a local preview. Stop the preview with Ctrl+C.

You can also open `docs/introduction.html` straight in your browser. Some browsers restrict copying code from local files, so use the preview server if the copy buttons don’t work.

## Where everything lives

```text
docs/                   Individual HTML guides
assets/css/site.css     Styles and both color themes
assets/css/reference.css
                        Sidebar, guide cards, and reference tables
assets/js/site.js       Navigation, search and page controls
assets/js/outline.js    Grouped article sections and section filtering
assets/js/navigation.js Page titles, order and sidebar groups
assets/js/theme.js      Applies the saved theme before rendering
assets/js/search-index.js
                        Generated search data
assets/data/pck-index.js
                        Generated pack metadata and source symbol index
assets/data/game-catalogs.js
                        Catalogs exported from the game with mods disabled
assets/examples/        Source files for the downloadable projects
assets/downloads/       Example project ZIP
assets/templates/       Copyable starter projects and checklists
assets/data/wiki-releases.json
                        Wiki release history
tools/build.mjs         Checks links and builds the site
tools/release-notes.mjs  Renders wiki releases and Discord announcement text
tools/import-pck.py     Refreshes the pack index from a local game build
tools/export-catalogs.gd
                        Reads item, recipe, dealer, job, and quest catalogs
tools/serve.mjs         Local preview server
dist/                   Generated site for publishing
```

Edit the text inside `<article>` in any `docs/*.html` file. Give section headings an `id` so they appear in the table of contents.

The article menu groups `h3` subsections under each `h2`. Readers can filter the list, open individual groups or expand them all. Keep `outline.js` before `site.js` when copying a page template.

The sidebar’s page list is in `assets/js/navigation.js`. Add a guide there and create its HTML file. The build checks that they match. CSS stays in `assets/css/site.css`.

Dark mode is on by default. The theme toggle remembers your choice.

## Build

```sh
npm run check
```

This checks the JavaScript, local links and heading anchors, updates search, and puts the finished site in `dist/`.

The first mod guide includes copyable manifest and GDScript examples. The downloadable examples are in `assets/examples/`. Verify changes against the native loader and update the example archive and matching guide snippets together.

The API reference and source map live in the HTML guides. To refresh pack metadata, run the following command with Python 3 and the matching local HOOD version.

```sh
python tools/import-pck.py "../HOOD.pck" --game-version 0.14.38
```

The importer records metadata and leaves the game's files in the pack. The separate catalog exporter reads game records from a headless, mod-free HOOD process. See the [maintenance guide](docs/tools.html#refresh-catalogs) for its invocation. Check version-specific behavior against the installed build and update the README badges and counts when the snapshot changes.

## GitHub Pages

Run `npm run check` and publish the generated `dist/` directory through your repository’s Pages configuration. It contains the site entry point, guides, styles and search index.

## Contributing

Found a mistake, figured something out, or want to improve a guide? PRs are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening one for editing, checks and what to include.
