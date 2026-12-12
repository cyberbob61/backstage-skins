import { Link } from 'react-router-dom';
import { Progress, ResponseErrorPanel } from '@backstage/core-components';
import { RiAddLine, RiArrowRightLine, RiCodeSSlashLine, RiGitRepositoryLine, RiNodeTree } from '@remixicon/react';
import { entityPath, entityTitle, specOf, useCatalog } from '../../lib/hooks';
import { average, getChecks, getLevel, getScore, ownerOf, tierOf } from '../../lib/scorecard';
import { EntityIcon, Owner, Panel, Pill, Ring, Score } from '../../components/ui';

const levels = [['Gold', 'green'], ['Silver', 'blue'], ['Bronze', 'amber'], ['Basic', 'red']] as const;

export const HomePage = () => {
  const { entities, loading, error } = useCatalog();
  if (loading) return <Progress />;
  if (error) return <div className="px-page"><ResponseErrorPanel error={error} /></div>;

  const ofKind = (kind: string) => entities.filter(e => e.kind === kind);
  const scored = ofKind('Component')
    .map(e => ({ e, score: getScore(e), missing: getChecks(e).filter(c => !c.passed) }))
    .sort((a, b) => a.score - b.score || entityTitle(a.e).localeCompare(entityTitle(b.e)));
  const avg = average(scored.map(s => s.score));
  const attention = scored.filter(s => s.missing.length > 0).slice(0, 6);
  const teams = ofKind('Group')
    .map(g => ({ g, owned: scored.filter(s => ownerOf(s.e) === g.metadata.name) }))
    .filter(t => t.owned.length > 0)
    .sort((a, b) => b.owned.length - a.owned.length);

  const kpis = [
    { label: 'Components', value: scored.length, to: '/catalog?kind=Component' },
    { label: 'APIs', value: ofKind('API').length, to: '/catalog?kind=API' },
    { label: 'Resources', value: ofKind('Resource').length, to: '/catalog?kind=Resource' },
    { label: 'Tier 1 components', value: scored.filter(s => tierOf(s.e) === '1').length, to: '/catalog?kind=Component&tier=1' },
  ];

  return (
    <main className="px-page">
      <div className="px-title">
        <div>
          <h1>Overview</h1>
          <p>Software, ownership and production readiness across the company</p>
        </div>
        <div className="px-actions">
          <Link to="/catalog-import" className="px-btn"><RiGitRepositoryLine size={16} />Register</Link>
          <Link to="/create" className="px-btn px-btn-solid"><RiAddLine size={16} />Create</Link>
        </div>
      </div>

      <div className="px-kpis">
        {kpis.map(k => (
          <Link key={k.label} to={k.to} className="px-kpi"><span>{k.label}</span><b className="px-num">{k.value}</b></Link>
        ))}
      </div>

      <div className="px-grid">
        <div className="px-col">
          <Panel flush title="Needs attention" action={<Link to="/catalog?sort=score" className="px-more">All components<RiArrowRightLine size={14} /></Link>}>
            {attention.length === 0 && (
              <p className="px-empty">
                {scored.length ? 'Every component passes all checks.' : 'No components yet. Create or register the first one.'}
              </p>
            )}
            {attention.map(({ e, score, missing }) => (
              <Link key={entityPath(e)} to={entityPath(e)} className="px-row">
                <EntityIcon entity={e} />
                <span className="px-row-main">
                  <b>{entityTitle(e)}</b>
                  <small>
                    Missing {missing.slice(0, 3).map(c => c.label.toLowerCase()).join(', ')}
                    {missing.length > 3 && ` and ${missing.length - 3} more`}
                  </small>
                </span>
                {tierOf(e) === '1' && <Pill tone="red">Tier 1</Pill>}
                <Score value={score} />
              </Link>
            ))}
          </Panel>

          <Panel title="Systems" action={<Link to="/catalog-graph" className="px-more">Graph<RiArrowRightLine size={14} /></Link>}>
            <div className="px-cards">
              {ofKind('System').sort((a, b) => entityTitle(a).localeCompare(entityTitle(b))).map(s => {
                const parts = scored.filter(c => specOf(c.e, 'system') === s.metadata.name);
                return (
                  <Link key={s.metadata.name} to={entityPath(s)} className="px-card">
                    <span className="px-card-head"><EntityIcon entity={s} /><b>{entityTitle(s)}</b></span>
                    <small>{s.metadata.description ?? 'No description'}</small>
                    <span className="px-card-foot">
                      <span>{parts.length} components</span>
                      {parts.length > 0 && <Score value={average(parts.map(p => p.score))} />}
                    </span>
                  </Link>
                );
              })}
            </div>
          </Panel>
        </div>

        <div className="px-col">
          <Panel title="Production readiness">
            <div className="px-ready">
              <Ring value={avg} />
              <div><b>{getLevel(avg)} on average</b><small>Across {scored.length} components</small></div>
            </div>
            {levels.map(([name, tone]) => {
              const n = scored.filter(s => getLevel(s.score) === name).length;
              return (
                <div key={name} className="px-level">
                  <span>{name}</span>
                  <span className={`px-bar px-ink-${tone}`}><span style={{ width: `${scored.length ? (n / scored.length) * 100 : 0}%` }} /></span>
                  <span className="px-num">{n}</span>
                </div>
              );
            })}
          </Panel>

          <Panel flush title="Teams">
            {teams.map(({ g, owned }) => (
              <Link key={g.metadata.name} to={entityPath(g)} className="px-row">
                <span className="px-row-main"><Owner name={g.metadata.name} /></span>
                <small>{owned.length} owned</small>
                <Score value={average(owned.map(o => o.score))} />
              </Link>
            ))}
          </Panel>

          <Panel flush title="Explore">
            <Link to="/api-docs" className="px-row"><RiCodeSSlashLine size={18} /><span className="px-row-main">API explorer</span><RiArrowRightLine size={15} /></Link>
            <Link to="/catalog-graph" className="px-row"><RiNodeTree size={18} /><span className="px-row-main">Dependency graph</span><RiArrowRightLine size={15} /></Link>
          </Panel>
        </div>
      </div>
    </main>
  );
};
