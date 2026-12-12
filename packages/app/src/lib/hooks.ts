import { useEffect, useState } from 'react';
import { Entity } from '@backstage/catalog-model';
import { useApi } from '@backstage/core-plugin-api';
import { catalogApiRef } from '@backstage/plugin-catalog-react';

export const KINDS = ['Component', 'API', 'Resource', 'System', 'Domain', 'Template', 'Group', 'User'];

export const useCatalog = () => {
  const catalogApi = useApi(catalogApiRef);
  const [state, setState] = useState<{ entities: Entity[]; loading: boolean; error?: Error }>({
    entities: [],
    loading: true,
  });
  useEffect(() => {
    let active = true;
    catalogApi
      .getEntities({ filter: { kind: KINDS } })
      .then(r => active && setState({ entities: r.items, loading: false }))
      .catch(error => active && setState({ entities: [], loading: false, error }));
    return () => {
      active = false;
    };
  }, [catalogApi]);
  return state;
};

export const entityPath = (e: Entity) =>
  `/catalog/${e.metadata.namespace ?? 'default'}/${e.kind}/${e.metadata.name}`.toLocaleLowerCase('en-US');
export const entityTitle = (e: Entity) => e.metadata.title ?? e.metadata.name;
export const specOf = (e: Entity, key: string) => e.spec?.[key]?.toString();
