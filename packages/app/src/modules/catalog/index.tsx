import { createFrontendModule } from '@backstage/frontend-plugin-api';
import apiDocsPlugin from '@backstage/plugin-api-docs/alpha';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { EntityCardBlueprint, EntityHeaderLayoutBlueprint } from '@backstage/plugin-catalog-react/alpha';

const catalogPage = catalogPlugin.getExtension('page:catalog').override({
  factory: originalFactory =>
    originalFactory({
      params: {
        noHeader: true,
        loader: () => import('./CatalogPage').then(m => <m.CatalogPage />),
      },
    }),
});

const entityPage = catalogPlugin.getExtension('page:catalog/entity').override({
  factory: originalFactory => originalFactory({ params: { noHeader: true } }),
});

const header = EntityHeaderLayoutBlueprint.make({
  name: 'portal',
  params: { loader: () => import('./EntityHeader').then(m => m.EntityHeader) },
});

const readiness = EntityCardBlueprint.make({
  name: 'readiness',
  params: {
    type: 'info',
    filter: { kind: 'component' },
    loader: () => import('./ReadinessCard').then(m => <m.ReadinessCard />),
  },
});

const relations = EntityCardBlueprint.make({
  name: 'relations',
  params: {
    type: 'content',
    filter: { kind: { $in: ['component', 'api', 'resource', 'system', 'domain', 'group'] } },
    loader: () => import('./RelationsCard').then(m => <m.RelationsCard />),
  },
});

export const catalogModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [catalogPage, entityPage, header, readiness, relations],
});

export const apisModule = createFrontendModule({
  pluginId: 'api-docs',
  extensions: [
    apiDocsPlugin.getExtension('page:api-docs').override({
      factory: originalFactory =>
        originalFactory({
          params: {
            noHeader: true,
            loader: () => import('./CatalogPage').then(m => <m.CatalogPage fixedKind="API" />),
          },
        }),
    }),
  ],
});
