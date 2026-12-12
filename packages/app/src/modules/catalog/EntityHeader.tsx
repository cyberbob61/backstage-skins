import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EntityHeaderLayoutProps } from '@backstage/plugin-catalog-react/alpha';
import { stringifyEntityRef } from '@backstage/catalog-model';
import { alertApiRef, useApi } from '@backstage/core-plugin-api';
import { catalogApiRef, UnregisterEntityDialog, useEntity, useStarredEntity } from '@backstage/plugin-catalog-react';
import { RiArrowRightSLine, RiGithubLine, RiRefreshLine, RiStarFill, RiStarLine } from '@remixicon/react';
import { entityTitle, specOf } from '../../lib/hooks';
import { getScore, ownerOf, tierOf } from '../../lib/scorecard';
import { EntityIcon, Lifecycle, Owner, Pill, Ring } from '../../components/ui';

export const EntityHeader = ({ tabs, activeTabId }: EntityHeaderLayoutProps) => {
  const { entity } = useEntity();
  const { isStarredEntity, toggleStarredEntity } = useStarredEntity(entity);
  const [removing, setRemoving] = useState(false);
  const navigate = useNavigate();
  const catalogApi = useApi(catalogApiRef);
  const alertApi = useApi(alertApiRef);
  const refresh = () =>
    catalogApi.refreshEntity(stringifyEntityRef(entity)).then(
      () => alertApi.post({ message: 'Refresh scheduled', severity: 'info', display: 'transient' }),
      e => alertApi.post({ message: `Could not refresh: ${e.message}`, severity: 'error' }),
    );
  const slug = entity.metadata.annotations?.['github.com/project-slug'];
  const flatTabs = tabs.flatMap(t => ('items' in t ? t.items : [t]));
  const system = specOf(entity, 'system');
  const type = specOf(entity, 'type');
  const lifecycle = specOf(entity, 'lifecycle');
  const tier = tierOf(entity);
  const isOrg = entity.kind === 'Group' || entity.kind === 'User';
  return (
    <header className="px-entity">
      <div className="px-crumbs">
        <Link to="/catalog">Catalog</Link>
        <RiArrowRightSLine size={14} />
        <Link to={`/catalog?kind=${entity.kind}`}>{entity.kind}</Link>
        <RiArrowRightSLine size={14} />
        <span>{entityTitle(entity)}</span>
      </div>
      <div className="px-entity-top">
        <EntityIcon entity={entity} large />
        <div className="px-entity-main">
          <h1>{entityTitle(entity)}</h1>
          <p>{entity.metadata.description ?? 'No description'}</p>
          <div className="px-meta">
            {!isOrg && <Owner name={ownerOf(entity)} />}
            {type && <Pill>{type}</Pill>}
            {lifecycle && <Lifecycle value={lifecycle} />}
            {tier && <Pill tone={tier === '1' ? 'red' : 'neutral'}>Tier {tier}</Pill>}
            {system && <Link to={`/catalog/default/system/${system}`}>{system}</Link>}
          </div>
        </div>
        {entity.kind === 'Component' && <Ring value={getScore(entity)} size={64} />}
        <div className="px-actions">
          {slug && (
            <a className="px-btn" href={`https://github.com/${slug}`} target="_blank" rel="noreferrer">
              <RiGithubLine size={16} />Repository
            </a>
          )}
          <Link className="px-btn" to="?inspect=overview">Inspect</Link>
          <button type="button" className="px-btn" onClick={() => setRemoving(true)}>Unregister</button>
          <button type="button" className="px-icon-btn" aria-label="Refresh from source" title="Refresh from source" onClick={refresh}><RiRefreshLine size={17} /></button>
          <button type="button" className={`px-icon-btn ${isStarredEntity ? 'is-on' : ''}`} aria-label="Star" aria-pressed={isStarredEntity} onClick={() => toggleStarredEntity()}>
            {isStarredEntity ? <RiStarFill size={17} /> : <RiStarLine size={17} />}
          </button>
        </div>
      </div>
      <nav className="px-tabs" aria-label="Entity sections">
        {flatTabs.map(t => (
          <Link key={t.id} to={t.href} aria-current={t.id === activeTabId ? 'page' : undefined}>{t.label}</Link>
        ))}
      </nav>
      <UnregisterEntityDialog open={removing} entity={entity} onClose={() => setRemoving(false)} onConfirm={() => navigate('/catalog')} />
    </header>
  );
};
