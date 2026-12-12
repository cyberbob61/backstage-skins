import { MouseEvent, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Entity, stringifyEntityRef } from '@backstage/catalog-model';
import { Progress, ResponseErrorPanel } from '@backstage/core-components';
import { useStarredEntities } from '@backstage/plugin-catalog-react';
import { RiAddLine, RiLayoutGridLine, RiListCheck2, RiSearchLine, RiStarFill, RiStarLine } from '@remixicon/react';
import { entityPath, entityTitle, KINDS, specOf, useCatalog } from '../../lib/hooks';
import { getScore, ownerOf, tierOf } from '../../lib/scorecard';
import { EntityIcon, Lifecycle, Owner, Score } from '../../components/ui';

const plural: Record<string, string> = {
  Component: 'Components', API: 'APIs', Resource: 'Resources', System: 'Systems',
  Domain: 'Domains', Template: 'Templates', Group: 'Teams', User: 'People',
};

const uniq = (values: (string | undefined)[]) =>
  [...new Set(values.filter((v): v is string => Boolean(v)))].sort((a, b) => a.localeCompare(b));

const None = () => <span className="px-dim">-</span>;

export const CatalogPage = ({ fixedKind }: { fixedKind?: string }) => {
  const { entities, loading, error } = useCatalog();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { isStarredEntity, toggleStarredEntity } = useStarredEntities();

  // "filters[kind]" keeps links made by other Backstage pages working.
  const requested = fixedKind ?? params.get('kind') ?? params.get('filters[kind]') ?? 'Component';
  const kind = KINDS.find(k => k.toLowerCase() === requested.toLowerCase()) ?? 'Component';
  const get = (key: string) => params.get(key) ?? '';
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const setKind = (value: string) => {
    const next = new URLSearchParams({ kind: value });
    if (get('view')) next.set('view', get('view'));
    setParams(next);
  };

  const ofKind = useMemo(() => entities.filter(e => e.kind === kind), [entities, kind]);
  const isComponent = kind === 'Component';
  const isOrg = kind === 'Group' || kind === 'User';
  const q = get('q').toLowerCase();
  const matchesText = (e: Entity) =>
    [entityTitle(e), e.metadata.name, e.metadata.description, ...(e.metadata.tags ?? [])].some(v =>
      v?.toLowerCase().includes(q),
    );
  const rows = ofKind
    .filter(matchesText)
    .filter(e => !get('type') || specOf(e, 'type') === get('type'))
    .filter(e => !get('owner') || ownerOf(e) === get('owner'))
    .filter(e => !get('lifecycle') || specOf(e, 'lifecycle') === get('lifecycle'))
    .filter(e => !get('tier') || tierOf(e) === get('tier'))
    .filter(e => !get('starred') || isStarredEntity(e))
    .sort(
      (a, b) =>
        (get('sort') === 'score' ? getScore(a) - getScore(b) : 0) ||
        entityTitle(a).localeCompare(entityTitle(b)),
    );

  const select = (key: string, label: string, options: string[]) =>
    options.length > 0 && (
      <select aria-label={label} className={`px-select ${get(key) ? 'is-set' : ''}`} value={get(key)} onChange={e => set(key, e.target.value)}>
        <option value="">{label}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  const toggle = (key: string, value: string, label: string) => (
    <button type="button" className={`px-select ${get(key) ? 'is-set' : ''}`} aria-pressed={Boolean(get(key))} onClick={() => set(key, get(key) ? '' : value)}>
      {label}
    </button>
  );
  const star = (e: Entity) => {
    const on = isStarredEntity(e);
    const onClick = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      toggleStarredEntity(e);
    };
    return (
      <button type="button" className={`px-icon-btn ${on ? 'is-on' : ''}`} aria-pressed={on} aria-label={`Star ${entityTitle(e)}`} onClick={onClick}>
        {on ? <RiStarFill size={16} /> : <RiStarLine size={16} />}
      </button>
    );
  };

  if (error) return <div className="px-page"><ResponseErrorPanel error={error} /></div>;

  return (
    <main className="px-page">
      <div className="px-title">
        <div>
          <h1>{fixedKind ? plural[kind] : 'Catalog'}</h1>
          <p>{fixedKind ? 'Contracts between services, with their owners' : 'Everything we build and run, and who owns it'}</p>
        </div>
        <div className="px-actions"><Link to="/create" className="px-btn px-btn-solid"><RiAddLine size={16} />Create</Link></div>
      </div>

      {!fixedKind && <div className="px-tabs" role="group" aria-label="Entity kind">
        {KINDS.map(k => ({ k, n: entities.filter(e => e.kind === k).length }))
          .filter(t => t.n > 0 || t.k === kind)
          .map(({ k, n }) => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>
              {plural[k]}<span className="px-num">{n}</span>
            </button>
          ))}
      </div>}

      <div className="px-toolbar">
        <label className="px-input">
          <RiSearchLine size={16} />
          <input value={get('q')} placeholder={`Filter ${plural[kind]}`} aria-label="Filter by name" onChange={e => set('q', e.target.value)} />
        </label>
        {select('type', 'Type', uniq(ofKind.map(e => specOf(e, 'type'))))}
        {!isOrg && select('owner', 'Owner', uniq(ofKind.map(ownerOf)))}
        {select('lifecycle', 'Lifecycle', uniq(ofKind.map(e => specOf(e, 'lifecycle'))))}
        {select('tier', 'Tier', uniq(ofKind.map(tierOf)))}
        {toggle('starred', '1', 'Starred')}
        <span className="px-spacer" />
        {isComponent && toggle('sort', 'score', 'Lowest readiness first')}
        <span className="px-toggle">
          <button type="button" aria-label="Table view" aria-pressed={get('view') !== 'cards'} onClick={() => set('view', '')}><RiListCheck2 size={16} /></button>
          <button type="button" aria-label="Card view" aria-pressed={get('view') === 'cards'} onClick={() => set('view', 'cards')}><RiLayoutGridLine size={16} /></button>
        </span>
      </div>

      {loading && <Progress />}
      {!loading && rows.length === 0 && <div className="px-panel"><p className="px-empty">Nothing matches these filters.</p></div>}

      {rows.length > 0 && get('view') === 'cards' && (
        <div className="px-cards px-cards-wide">
          {rows.map(e => (
            <Link key={stringifyEntityRef(e)} to={entityPath(e)} className="px-card">
              <span className="px-card-head"><EntityIcon entity={e} /><b>{entityTitle(e)}</b>{star(e)}</span>
              <small>{e.metadata.description ?? 'No description'}</small>
              <span className="px-card-foot">{!isOrg && <Owner name={ownerOf(e)} />}{isComponent && <Score value={getScore(e)} />}</span>
            </Link>
          ))}
        </div>
      )}

      {rows.length > 0 && get('view') !== 'cards' && (
        <div className="px-panel px-table-wrap">
          <table className="px-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Type</th>
                {!isOrg && <th>Owner</th>}
                {!isOrg && <th>Lifecycle</th>}
                {isComponent && <th>Tier</th>}
                {isComponent && <th>Readiness</th>}
                <th aria-label="Star" />
              </tr>
            </thead>
            <tbody>
              {rows.map(e => (
                <tr key={stringifyEntityRef(e)} onClick={() => navigate(entityPath(e))}>
                  <td>
                    <span className="px-name">
                      <EntityIcon entity={e} />
                      <span>
                        <Link to={entityPath(e)} onClick={event => event.stopPropagation()}>{entityTitle(e)}</Link>
                        <small>{e.metadata.description ?? 'No description'}</small>
                      </span>
                    </span>
                  </td>
                  <td>{specOf(e, 'type') ?? <None />}</td>
                  {!isOrg && <td><Owner name={ownerOf(e)} /></td>}
                  {!isOrg && <td><Lifecycle value={specOf(e, 'lifecycle')} /></td>}
                  {isComponent && <td>{tierOf(e) ? `Tier ${tierOf(e)}` : <None />}</td>}
                  {isComponent && <td><Score value={getScore(e)} /></td>}
                  <td>{star(e)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};
