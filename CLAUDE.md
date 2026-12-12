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
| Themes | `ThemeBlueprint` named `light` and `dark` | `theme/themes.tsx` |
| Home | `HomePageLayoutBlueprint` | `modules/home` |
| Catalog, APIs | `plugin.getExtension('page:...').override()` | `modules/catalog/index.tsx` |
| Entity header | `EntityHeaderLayoutBlueprint` | `modules/catalog/EntityHeader.tsx` |
| Entity cards | `EntityCardBlueprint`, order and on/off in `app-config.yaml` | `modules/catalog` |

Backstage renders pages with two UI systems, so colors live in two places and must match:
`theme/tokens.css` (our `--px-*` variables, mapped to `--bui-*` for Backstage UI) and `theme/themes.tsx` (Material UI).

## Dependency graph

It lives in https://github.com/cyberbob61/backstage-modules, with its own CLAUDE.md. Change it there, push, then update the commit in the `ADD` line of `Dockerfile`. The app finds it through the dependency in `packages/app/package.json`. Its colors come from the `--dg-*` block in `theme/tokens.css`.

## Making another design

1. Change the palette in `tokens.css` and `themes.tsx`, then font, radius and sidebar width. Check the stock pages too: `/create`, `/settings`, `/docs`.
2. Change the layout in `Shell.tsx`, `HomePage.tsx` and `CatalogPage.tsx`. Shared pieces are in `components/ui.tsx`, styles in `theme/portal.css`.
3. Keep `lib/` as it is: data loading and scoring do not depend on the look.
4. Run `sh dev-sync.sh`, then look at every page in the browser in light, dark and narrow modes. Passing types does not mean it looks right.
5. Update the screenshots with the portal running: `node docs/screenshots.mjs http://localhost:7008`.

## Known traps

- Do not disable `theme:app/light` and `theme:app/dark` in the config. Our themes reuse these ids, so the app fails with "App has no themes" and a blank page.
- Pages show a second header unless the override passes `noHeader: true`. The entity page needs this as well.
- One entity of a disallowed kind makes the catalog reject the whole YAML file. Allowed kinds are in `catalog.rules` (`Domain` was added there).
- The backend reads config changes only after a restart. `dev-sync.sh` restarts it.
- `backstage.json` of a generated app says 1.57.0, but the installed packages match the 1.57.4 release manifest.
- With the official Helm chart, do not pass `app-config.production.yaml`: its string `backend.listen` clashes with the port variable set by the chart.
- Git Bash on Windows rewrites `/paths` in `docker exec`. Set `MSYS_NO_PATHCONV=1`.
- The build needs about 4 GB of free Docker memory, otherwise it swaps and takes very long.
