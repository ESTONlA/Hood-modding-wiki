# HOOD Modding Wiki

<!-- wiki-badges:start -->
[![HOOD 0.14.38](https://img.shields.io/badge/HOOD-0.14.38-5b8def?style=for-the-badge&labelColor=20232a)](docs/introduction.html#version)
[![Native Mod API 1](https://img.shields.io/badge/Native_Mod_API-1-5b8def?style=for-the-badge&labelColor=20232a)](docs/api-overview.html)
[![11 guides and reference chapters](https://img.shields.io/badge/Guides_%26_references-11-5b8def?style=for-the-badge&labelColor=20232a)](docs/introduction.html#start)
<!-- wiki-badges:end -->

Setup notes, GDScript guides and game references for modding HOOD.

<!-- wiki-count:start -->
There are 11 guides and reference chapters covering HOOD 0.14.38 and native Mod API 1. The wiki is based on the installed game's loader, manifest parser and API scripts. The [source map](docs/tools.html#source-files) lists the game scripts behind the guides.
<!-- wiki-count:end -->

Start by [installing a local mod](docs/installation.html), then [write your first mod](docs/first-mod.html) and confirm it started in the log. Follow the [testing guide](docs/debugging.html) to check your own changes.

The [manifest guide](docs/project-structure.html) explains the files a mod needs. The [co-op guide](docs/multiplayer.html) covers gameplay mod matching and host authority, and the [packaging guide](docs/packaging.html) walks through local releases and Steam Workshop publishing.

Try the [native API reference](docs/api-overview.html), [script patches guide](docs/patches.html), or [troubleshooting guide](docs/debugging.html) when looking up a specific behavior. Search ranks page titles and section headings, and matching results can jump straight to the relevant section.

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
assets/js/site.js       Navigation, search and page controls
assets/js/outline.js    Grouped article sections and section filtering
assets/js/navigation.js Page titles, order and sidebar groups
assets/js/theme.js      Applies the saved theme before rendering
assets/js/search-index.js
                        Generated search data
tools/build.mjs         Checks links and builds the site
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

The first mod guide includes copyable manifest and GDScript examples. Edit those snippets in the guide and verify changes against the native loader.

The API reference and source map live in the HTML guides. Check names and version-specific behavior against the installed game when updating the reference. Update the README badges and guide count when adding a page.

## GitHub Pages

Run `npm run check` and publish the generated `dist/` directory through your repository’s Pages configuration. It contains the site entry point, guides, styles and search index.

## Contributing

Found a mistake, figured something out, or want to improve a guide? PRs are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening one for editing, checks and what to include.
