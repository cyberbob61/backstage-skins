# Redesigning Backstage: guide for AI agents

Read this before changing the UI or creating another design. `README.md` covers running the project.

## Goal

The portal should look like a modern commercial product, not like stock Backstage. The design is original: never copy code, logos, names, icons, texts or exact screens of other products. A new color scheme alone is not enough: the stock layout (dense tables, duplicate headers, empty cards) is what makes Backstage look dated. Current look: `docs/*.png`.

## Design rules

- Neutral background, white or near-black panels, thin borders, almost no shadows. One accent color for links and the active item. Primary buttons are black in light mode and white in dark mode.
- Color carries meaning: entity type (icon tile), lifecycle, readiness. Nothing is colored for decoration.
- Inter, 14px base, 24px page title, 14.5px panel title. No uppercase labels.
- Show no empty tables. A block without data is hidden or says what to do next.
- Every number comes from the Catalog API. Never invent metrics such as deploys or incidents.
- Both themes are required, and so is a narrow screen (the sidebar collapses to icons below 820px).

## How it plugs into Backstage (new frontend system)

| What | Extension | File |
|---|---|---|
| Page frame | `app/layout`, replaced by an extension with the same id | `modules/shell/Shell.tsx` |
| Menu | `NavContentBlueprint` | `modules/shell/Shell.tsx` |
| Sign-in | `SignInPageBlueprint` | `modules/shell/Shell.tsx` |
| Themes | `ThemeBlueprint`: `light`, `dark` and one per skin | `theme/themes.tsx` |
| Home | `HomePageLayoutBlueprint` | `modules/home` |
| Catalog, APIs | `plugin.getExtension('page:...').override()` | `modules/catalog/index.tsx` |
| Entity header | `EntityHeaderLayoutBlueprint` | `modules/catalog/EntityHeader.tsx` |
| Entity cards | `EntityCardBlueprint`, order and on/off in `app-config.yaml` | `modules/catalog` |

Backstage renders pages with two UI systems, so colors live in two places and must match:
`theme/tokens.css` (our `--px-*` variables, mapped to `--bui-*` for Backstage UI) and `theme/themes.tsx` (Material UI).

## Dependency graph

It lives in https://github.com/cyberbob61/backstage-modules, with its own CLAUDE.md. Change it there, push, then update the commit in the `ADD` line of `Dockerfile`. The app finds it through the dependency in `packages/app/package.json`. Its colors come from the `--dg-*` block in `theme/tokens.css`.

## Resizable tables

Also a module from backstage-modules, `plugins/resizable-tables`, added the same way. It handles every table by itself, so tables here need no extra code. Its colors come from the `--rt-*` block in `theme/tokens.css`.

## Create page

Also from backstage-modules, `plugins/create-page`. Its colors come from the `--cp-*` block in `theme/tokens.css`, sizes and tabs of a skin are at the end of its `skin.css`. `enableBackstageUi` in `app-config.yaml` gives the template forms bordered inputs, `groups` splits the templates into sections by `spec.type`.

The templates live in https://github.com/cyberbob61/backstage-templates. The image has a pinned copy in `templates/`, `preview-config.yaml` registers it. Change them there, push, then update the commit in the last `ADD` line of `Dockerfile`.

## Module manager

The Modules tab in Settings, `plugins/module-manager` in backstage-modules. It can switch off any package that Backstage discovers, so the portal's own code must not call an API of an optional plugin without a fallback. Its colors come from the `--mm-*` block in `theme/tokens.css`.

## Skins

The rules above describe the default pair: Paper (theme id `light`) and Ink (theme id `dark`). Keep these ids, see the traps below. Each extra skin is a Backstage theme that may also change the page frame.

- `skins/index.ts` lists them: id, title, frame, font, radius, colors. Both the `--px-*` variables and Material UI read the colors from there.
- `frame` picks the layout: `boards` (sidebar, top bar, own home), `status` (menu and tables, own home), `retro` (menu with collapsible groups and colored icons), `desktop` (window, taskbar, start menu; only Crystal desktop), `cluster` (header over the whole page, blue path bar, text menu, own home). `Shell.tsx` and `modules/home/Home.tsx` switch on it.
- `skins/<id>/skin.css` restyles the shared `px-*` classes under `.sk-<id>`. Parts common to the three retro skins are in `skins/retro.css`.
- `modules/shell/nav.ts` groups the menu once for every frame, `lib/overview.ts` holds the numbers for every home page.

To add one: add an entry to `skins/index.ts`, write `skin.css`, import it in `Shell.tsx`, and add the id to `docs/screenshots.mjs`. A skin borrows the look of menus, buttons and tables. Only Crystal desktop imitates a whole desktop, the owner wants every other skin to keep the normal page with a menu.

Take the idea of an era or a genre, then draw it yourself. Do not name a skin after a product and do not reuse its logo, icons, wallpaper or sounds.

## Making another design

1. Change the palette in `tokens.css` and `themes.tsx`, then font, radius and sidebar width. Check the stock pages too: `/create`, `/settings`, `/docs`.
2. Change the layout in `Shell.tsx`, `HomePage.tsx` and `CatalogPage.tsx`. Shared pieces are in `components/ui.tsx`, styles in `theme/portal.css`.
3. Keep `lib/` as it is: data loading and scoring do not depend on the look.
4. Run `sh dev-sync.sh`, then look at every page in the browser in light, dark and narrow modes. Passing types does not mean it looks right.
5. To look at every page in every skin at once: `node docs/screenshots.mjs http://localhost:3000 --check <folder> [width] [skin]`. Use width 600 for narrow screens.
6. Update the screenshots with the portal running: `node docs/screenshots.mjs http://localhost:7008`.

## Known traps

- Settings names the `light` and `dark` themes from its translations, not from the theme title. The override is `themeNames` in `themes.tsx`.
- Inside the desktop window `100vh` and `@media` see the browser, not the window. Use `height: 100%` and wrapping layouts.
- Light and dark must stay first in the theme list: without a saved choice Backstage takes the first theme of the matching variant.
- Do not run `dev-sync.sh --types-only` while the dev server is open. It swaps the sources under the server, which then serves a blank page until a full `dev-sync.sh`.
- Do not disable `theme:app/light` and `theme:app/dark` in the config. Our themes reuse these ids, so the app fails with "App has no themes" and a blank page.
- Pages show a second header unless the override passes `noHeader: true`. The entity page needs this as well.
- One entity of a disallowed kind makes the catalog reject the whole YAML file. Allowed kinds are in `catalog.rules` (`Domain` was added there).
- The backend reads config changes only after a restart. `dev-sync.sh` restarts it.
- `backstage.json` of a generated app says 1.57.0, but the installed packages match the 1.57.4 release manifest.
- With the official Helm chart, do not pass `app-config.production.yaml`: its string `backend.listen` clashes with the port variable set by the chart.
- Git Bash on Windows rewrites `/paths` in `docker exec`. Set `MSYS_NO_PATHCONV=1`.
- The build needs about 4 GB of free Docker memory, otherwise it swaps and takes very long.
