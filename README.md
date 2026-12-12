# Backstage with a redesigned UI

A custom interface for [Backstage](https://backstage.io) 1.57.4: its own navigation, an overview dashboard, a new catalog, readiness scorecards, light and dark themes.

![Overview](docs/overview-light.png)

| Dark theme | Catalog | Component page |
|---|---|---|
| ![Dark](docs/overview-dark.png) | ![Catalog](docs/catalog.png) | ![Component](docs/component.png) |

## Dependency graph

[![Dependency graph](https://raw.githubusercontent.com/cyberbob61/backstage-modules/main/plugins/dependency-graph/docs/graph.png)](https://github.com/cyberbob61/backstage-modules/tree/main/plugins/dependency-graph)

The graph is a separate module from [backstage-modules](https://github.com/cyberbob61/backstage-modules) and works in any Backstage. The image build downloads it.

Nodes are connected by springs: drag one and the rest follow. You can also drag a whole system. A node stays where you drop it, and your browser remembers the layout. Double-click releases it.

An arrow points to what is needed. Select a node to see everything that breaks if it fails and everything it needs to work.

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
| `packages/app/src/lib/scorecard.ts` | Readiness checks and levels |
| `examples/` | Made-up demo data |

When you change colors, edit both `tokens.css` and `themes.tsx`.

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
