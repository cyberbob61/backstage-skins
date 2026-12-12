# Backstage with a redesigned UI

A custom interface for [Backstage](https://backstage.io) 1.57.4: its own navigation, an overview dashboard, a new catalog, readiness scorecards, and nine skins to switch between.

![Overview](docs/overview-light.png)

| Ink, the dark skin | Catalog | Component page |
|---|---|---|
| ![Ink](docs/overview-dark.png) | ![Catalog](docs/catalog.png) | ![Component](docs/component.png) |

## Skins

Pick one with the palette icon or in Settings. It switches at once, and your browser remembers the choice. Until you pick one, the portal uses Paper or Ink to match your system.

| Skin | Look | Overview | Catalog |
|---|---|---|---|
| Paper | Default light skin: white panels, thin lines, black buttons | ![Paper](docs/overview-light.png) | ![Paper catalog](docs/catalog.png) |
| Ink | Default dark skin, the pair of Paper | ![Ink](docs/overview-dark.png) | |
| Boards | Dark monitoring dashboard: gauge, bars, a grid of checks, filter by owner | ![Boards](docs/skins/boards-home.png) | ![Boards catalog](docs/skins/boards-catalog.png) |
| Status | Classic status page: dense tables where the cell color is the message | ![Status](docs/skins/status-home.png) | ![Status catalog](docs/skins/status-catalog.png) |
| Cluster | Admin console: white header with a team selector, blue path bar, text menu, donuts and tables in cards, Roboto | ![Cluster](docs/skins/cluster-home.png) | ![Cluster catalog](docs/skins/cluster-catalog.png) |
| Meadow | Early 2000s: bright blue menu with boxed groups, beige controls, segmented bars | ![Meadow](docs/skins/meadow-home.png) | ![Meadow catalog](docs/skins/meadow-catalog.png) |
| Aurora | 2007: dark teal glass menu, glossy buttons and bars | ![Aurora](docs/skins/aurora-home.png) | ![Aurora catalog](docs/skins/aurora-catalog.png) |
| Crystal | 2009: light menu with pale blue glass | ![Crystal](docs/skins/crystal-home.png) | ![Crystal catalog](docs/skins/crystal-catalog.png) |
| Crystal desktop | Crystal as a whole desktop: the portal runs in a window over a wallpaper, with a start menu and a taskbar | ![Crystal desktop](docs/skins/crystal-desktop-home.png) | ![Crystal desktop catalog](docs/skins/crystal-desktop-catalog.png) |

In Crystal desktop you can drag the window, resize it by the corner, drop it on the left or right edge to take half of the screen, or on the top edge to maximize.

The styles and the wallpaper are made for this project in plain CSS and SVG.

## Dependency graph

[![Dependency graph](https://raw.githubusercontent.com/cyberbob61/backstage-modules/main/plugins/dependency-graph/docs/graph.png)](https://github.com/cyberbob61/backstage-modules/tree/main/plugins/dependency-graph)

The graph is a separate module from [backstage-modules](https://github.com/cyberbob61/backstage-modules) and works in any Backstage. The image build downloads it.

Nodes are connected by springs: drag one and the rest follow. You can also drag a whole system. A node stays where you drop it, and your browser remembers the layout. Double-click releases it.

An arrow points to what is needed. Select a node to see everything that breaks if it fails and everything it needs to work.

## Resizable tables

Drag the line between two headings to change the column width. Point at a table and use − and + below it to change its size. This is another module from backstage-modules, [resizable-tables](https://github.com/cyberbob61/backstage-modules/tree/main/plugins/resizable-tables).

## Create page

[![Create page](https://raw.githubusercontent.com/cyberbob61/backstage-modules/main/plugins/create-page/docs/templates.png)](https://github.com/cyberbob61/backstage-modules/tree/main/plugins/create-page)

Template cards with your last run, a list of runs with Run again, a panel that says what a template will do, and a compact reference of actions and extensions. The module is [create-page](https://github.com/cyberbob61/backstage-modules/tree/main/plugins/create-page).

The templates come from [backstage-templates](https://github.com/cyberbob61/backstage-templates): a new service, a Kubernetes namespace, an application, a preview environment, an S3 bucket, a PostgreSQL database, an SQS queue and a removal. Here they only show the files they make. Its README explains how to connect a real infrastructure repository.

## Modules

Settings has a Modules tab that lists the installed plugins and modules and switches them on and off in your browser. It comes from [module-manager](https://github.com/cyberbob61/backstage-modules/tree/main/plugins/module-manager). If a page stops working, open the portal with `?enable-all-modules`.

## Run it

You only need Docker. The first build takes several minutes and wants about 4 GB of free memory.

```sh
docker build -t dev-portal .
docker run --rm -p 127.0.0.1:7008:7007 \
  -v "$(pwd)/preview-config.yaml:/app/preview-config.yaml:ro" \
  dev-portal node packages/backend --config app-config.yaml --config preview-config.yaml
```

Open http://localhost:7008.

This preview signs everyone in as a guest and keeps data in memory. Before sharing the portal, set up a real sign-in provider (see `signInPage` in `Shell.tsx`) and PostgreSQL.

## What is inside

The image is built from `@backstage/create-app`, then the files from this repository replace the default frontend.

| Path | Purpose |
|---|---|
| `packages/app/src/theme/tokens.css` | Colors, radius, sidebar width |
| `packages/app/src/theme/themes.tsx` | The same colors for Material UI pages |
| `packages/app/src/modules/shell` | Layout, navigation, sign-in |
| `packages/app/src/modules/home` | Overview dashboard |
| `packages/app/src/modules/catalog` | Catalog, API list, entity page |
| `packages/app/src/skins` | Seven extra skins and the list of them |
| `packages/app/src/lib/scorecard.ts` | Readiness checks and levels |
| `examples/` | Made-up demo data |

When you change colors, edit both `tokens.css` and `themes.tsx`. Extra skins keep all colors in `skins/index.ts`.

## Readiness checks

The score comes only from `catalog-info.yaml`: owner, description, `tier` label, `github.com/project-slug`, a link of type `docs` (or TechDocs), a link of type `runbook`, and `pagerduty.com/service-id`.

## Development

```sh
sh dev-sync.sh
```

This starts the UI on http://localhost:3000. Run it again after editing.

## Changing the design

[CLAUDE.md](CLAUDE.md) describes the design rules, extension points and known traps. It is written for AI agents and works for people too.

## Not redesigned yet

Create, Docs, Settings and Search use the new colors and font but keep the standard Backstage layout.

## License

Apache License 2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE). Backstage is a CNCF project. This repository is not affiliated with it.
