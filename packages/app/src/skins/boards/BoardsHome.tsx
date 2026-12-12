import { ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import { Progress, ResponseErrorPanel } from '@backstage/core-components';
import { entityPath, entityTitle, specOf } from '../../lib/hooks';
import { useOverview } from '../../lib/overview';
import { average, getLevel, ownerOf, tierOf } from '../../lib/scorecard';

const tones = { Gold: 'green', Silver: 'blue', Bronze: 'amber', Basic: 'red' };
const toneOf = (score: number) => tones[getLevel(score)];

const Box = ({ title, area, children }: { title: string; area: string; children: ReactNode }) => (
  <section className="bd-box" style={{ gridArea: area }}><h2>{title}</h2><div>{children}</div></section>
);

const Stat = ({ value, tone }: { value: ReactNode; tone: string }) => (
  <span className={`bd-stat px-tone-${tone}`}>{value}</span>
);

/** Half-circle gauge with the level thresholds drawn on its outer edge. */
const Gauge = ({ value }: { value: number }) => {
  const arc = (from: number, to: number, r: number) => {
    const at = (v: number) => {
      const a = Math.PI * (1 - v / 100);
      return `${100 + r * Math.cos(a)} ${100 - r * Math.sin(a)}`;
    };
    return `M${at(from)}A${r} ${r} 0 0 1 ${at(to)}`;
  };
  const zones = [[0, 39, 'red'], [40, 59, 'amber'], [60, 84, 'blue'], [85, 100, 'green']] as const;
  return (
    <svg viewBox="0 0 200 112" className="bd-gauge" role="img" aria-label={`Average readiness ${value}%`}>
      <path d={arc(0, 100, 74)} stroke="var(--px-surface-2)" strokeWidth="22" />
      <path d={arc(0, value, 74)} stroke={`var(--px-${toneOf(value)})`} strokeWidth="22" />
      {zones.map(([a, b, tone]) => <path key={tone} d={arc(a, b, 92)} stroke={`var(--px-${tone})`} strokeWidth="4" />)}
      <text x="100" y="98" textAnchor="middle" fill={`var(--px-${toneOf(value)})`}>{value}%</text>
    </svg>
  );
};

const Bars = ({ items }: { items: { key: string; label: string; to?: string; value: number }[] }) => (
  <div className="bd-bars">
    {items.map(({ key, label, to, value }) => (
      <div key={key}>
        {to ? <Link to={to}>{label}</Link> : <span>{label}</span>}
        <i className={`px-ink-${toneOf(value)}`}><i style={{ width: `${value}%` }} /></i>
        <b className={`px-num px-ink-${toneOf(value)}`}>{value}%</b>
      </div>
    ))}
  </div>
);

export const BoardsHome = () => {
  const { loading, error, scored, teams, kpis, ofKind } = useOverview();
  const [owner, setOwner] = useState('');
  if (loading) return <Progress />;
  if (error) return <div className="px-page"><ResponseErrorPanel error={error} /></div>;

  const shown = scored.filter(s => !owner || ownerOf(s.e) === owner);
  const avg = average(shown.map(s => s.score));
  const checks = shown[0]?.checks ?? [];
  const passing = checks.map((c, i) => ({
    key: c.id,
    label: c.label,
    value: Math.round((shown.filter(s => s.checks[i].passed).length / shown.length) * 100),
  }));
  const systems = ofKind('System')
    .map(s => ({ s, parts: shown.filter(c => specOf(c.e, 'system') === s.metadata.name) }))
    .filter(x => x.parts.length > 0);
  const noOwner = shown.filter(s => !ownerOf(s.e)).length;

  return (
    <main className="px-page">
      <div className="bd-vars">
        <label>Owner
          <select value={owner} onChange={e => setOwner(e.target.value)}>
            <option value="">All</option>
            {teams.map(({ g }) => <option key={g.metadata.name} value={g.metadata.name}>{g.metadata.name}</option>)}
          </select>
        </label>
        <span className="px-spacer" />
        <Link to="/catalog-import">Register</Link>
        <Link to="/create">Create</Link>
      </div>
      {shown.length === 0 ? (
        <p className="px-empty">No components yet. Create or register the first one.</p>
      ) : (
        <div className="bd-grid">
          <Box title="Average readiness" area="gauge"><Gauge value={avg} /></Box>
          <Box title="Components" area="a"><Stat tone="blue" value={shown.length} /></Box>
          <Box title="Tier 1" area="b"><Stat tone="violet" value={shown.filter(s => tierOf(s.e) === '1').length} /></Box>
          <Box title="Without owner" area="c"><Stat tone={noOwner ? 'red' : 'green'} value={noOwner} /></Box>
          <Box title="APIs in catalog" area="d"><Stat tone="teal" value={kpis[1].value} /></Box>
          <Box title="Checks by component" area="heat">
            <table className="bd-heat">
              <thead><tr><th>Component</th>{checks.map(c => <th key={c.id}>{c.label}</th>)}<th>Total</th></tr></thead>
              <tbody>
                {shown.map(({ e, score, checks: list }) => (
                  <tr key={entityPath(e)}>
                    <td><Link to={entityPath(e)}>{entityTitle(e)}</Link></td>
                    {list.map(c => (
                      <td key={c.id}><i className={c.passed ? 'is-ok' : 'is-bad'} role="img" aria-label={c.passed ? 'Passed' : 'Missing'} title={c.passed ? `${c.label}: passed` : c.hint} /></td>
                    ))}
                    <td className={`px-num px-ink-${toneOf(score)}`}>{score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
          <Box title="Passing by check" area="checks"><Bars items={passing} /></Box>
          <Box title="Readiness by system" area="systems">
            <Bars items={systems.map(({ s, parts }) => ({ key: s.metadata.name, label: entityTitle(s), to: entityPath(s), value: average(parts.map(p => p.score)) }))} />
          </Box>
        </div>
      )}
    </main>
  );
};
