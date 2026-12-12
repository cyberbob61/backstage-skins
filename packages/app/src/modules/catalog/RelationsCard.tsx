import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Entity } from '@backstage/catalog-model';
import { useApi } from '@backstage/core-plugin-api';
import { catalogApiRef, useEntity } from '@backstage/plugin-catalog-react';
import { entityPath, entityTitle, specOf } from '../../lib/hooks';
import { EntityIcon, Lifecycle, Panel } from '../../components/ui';

const groups: [string, string][] = [
  ['hasPart', 'Contains'],
  ['ownerOf', 'Owns'],
  ['providesApi', 'Provides'],
  ['consumesApi', 'Consumes'],
  ['dependsOn', 'Depends on'],
  ['dependencyOf', 'Used by'],
  ['apiProvidedBy', 'Provided by'],
  ['apiConsumedBy', 'Consumed by'],
];

export const RelationsCard = () => {
  const { entity } = useEntity();
  const catalogApi = useApi(catalogApiRef);
  const [related, setRelated] = useState<Record<string, Entity>>();
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const types = groups.map(([type]) => type);
    const refs = [
      ...new Set((entity.relations ?? []).filter(r => types.includes(r.type)).map(r => r.targetRef)),
    ];
    setError(false);
    catalogApi.getEntitiesByRefs({ entityRefs: refs }).then(
      ({ items }) => {
        const found = refs.flatMap((ref, i) => (items[i] ? [[ref, items[i]!] as const] : []));
        if (active) setRelated(Object.fromEntries(found));
      },
      () => active && setError(true),
    );
    return () => {
      active = false;
    };
  }, [catalogApi, entity]);

  const sections = groups
    .map(([type, label]) => ({
      label,
      items: (entity.relations ?? [])
        .filter(r => r.type === type)
        .flatMap(r => (related?.[r.targetRef] ? [related[r.targetRef]] : [])),
    }))
    .filter(s => s.items.length > 0);

  let message = '';
  if (error) message = 'Could not load relations. Reload the page to try again.';
  else if (!related) message = 'Loading relations';
  else if (sections.length === 0) message = 'No relations declared in catalog-info.yaml.';

  return (
    <Panel flush title="Relations">
      {message && <p className="px-empty">{message}</p>}
      {sections.map(s => (
        <div key={s.label} className="px-rel">
          <h3>{s.label}</h3>
          <div>
            {s.items.map(e => (
              <Link key={entityPath(e)} to={entityPath(e)} className="px-row">
                <EntityIcon entity={e} />
                <span className="px-row-main">
                  <b>{entityTitle(e)}</b>
                  <small>{e.metadata.description ?? 'No description'}</small>
                </span>
                {specOf(e, 'lifecycle') ? <Lifecycle value={specOf(e, 'lifecycle')} /> : <small>{specOf(e, 'type')}</small>}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </Panel>
  );
};
