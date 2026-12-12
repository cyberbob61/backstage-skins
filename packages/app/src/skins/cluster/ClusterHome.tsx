import { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Entity } from '@backstage/catalog-model';
import { Progress, ResponseErrorPanel } from '@backstage/core-components';
import { RiAlertFill, RiCheckboxCircleFill, RiCloseCircleFill } from '@remixicon/react';
import { entityPath, entityTitle, specOf } from '../../lib/hooks';
import { Scored, useOverview } from '../../lib/overview';
import { ownerOf, tierOf } from '../../lib/scorecard';

type Tone = 'green' | 'amber' | 'red';
type Slice = { label: string; value: number; tone: Tone };

// Same thresholds as the Gold and Silver levels.
const toneOf = (score: number): Tone => {
  if (score >= 85) return 'green';
  return score >= 60 ? 'amber' : 'red';
};
const states: Record<Tone, { label: string; Icon: typeof RiAlertFill }> = {
  green: { label: 'Ready', Icon: RiCheckboxCircleFill },
  amber: { label: 'Needs work', Icon: RiAlertFill },
  red: { label: 'Not ready', Icon: RiCloseCircleFill },
};
const passed = (s: Scored) => s.checks.length - s.missing.length;
const sum = (list: Scored[], of: (s: Scored) => number) => list.reduce((n, s) => n + of(s), 0);

const Status = ({ tone }: { tone: Tone }) => {
  const { label, Icon } = states[tone];
  return <span className={`cl-ink-${tone}`} role="img" aria-label={label} title={label}><Icon size={18} aria-hidden /></span>;
};

const Donut = ({ title, to, slices }: { title: string; to?: string; slices: Slice[] }) => {
  const shown = slices.filter(s => s.value > 0);
  const total = shown.reduce((n, s) => n + s.value, 0);
  let start = 0;
  return (
    <figure className="cl-donut">
      <svg viewBox="0 0 120 120" role="img" aria-label={`${title}: ${shown.map(s => `${s.label} ${s.value}`).join(', ')}`}>
        {shown.map(s => {
          const share = (s.value / total) * 100;
          const offset = -start;
          start += share;
          return <circle key={s.label} cx="60" cy="60" r="43" pathLength="100" stroke={`var(--cl-${s.tone})`} strokeDasharray={`${share} ${100 - share}`} strokeDashoffset={offset} />;
        })}
      </svg>
      <figcaption>
        {to ? <Link to={to}>{title}</Link> : <b>{title}</b>}
        {shown.map(s => <span key={s.label}><i className={`cl-ink-${s.tone}`} />{s.label}: {s.value}</span>)}
      </figcaption>
    </figure>
  );
};

const Card = ({ title, count, children }: { title: string; count?: number; children: ReactNode }) => (
  <details open className="cl-card">
    <summary><h2>{title}</h2>{count !== undefined && <span className="px-num">{count}</span>}</summary>
    {children}
  </details>
);

const Table = ({ head, rows }: { head: string[]; rows: { key: string; cells: ReactNode[] }[] }) => (
  <div className="px-table-wrap">
    <table className="cl-table">
      <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.key}>{r.cells.map((c, i) => <td key={head[i]}>{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
);

const Labels = ({ items }: { items: [string, string | undefined][] }) => (
  <span className="cl-labels">{items.map(([key, value]) => value && <span key={key}>{key}: {value}</span>)}</span>
);

export const ClusterHome = () => {
  const { loading, error, scored, ofKind } = useOverview();
  const [params] = useSearchParams();
  const team = params.get('owner');
  if (loading) return <Progress />;
  if (error) return <div className="px-page"><ResponseErrorPanel error={error} /></div>;

  const mine = (e: Entity) => !team || ownerOf(e) === team;
  const components = scored.filter(s => mine(s.e));
  const checkSlices = (list: Scored[]): Slice[] => [
    { label: 'Passed', value: sum(list, passed), tone: 'green' },
    { label: 'Missing', value: sum(list, s => s.missing.length), tone: 'red' },
  ];
  const systems = ofKind('System')
    .map(s => ({ s, parts: components.filter(c => specOf(c.e, 'system') === s.metadata.name) }))
    .filter(x => x.parts.length > 0);
  const link = (e: Entity) => <Link to={entityPath(e)}>{entityTitle(e)}</Link>;
  const simple = (kind: string) =>
    ofKind(kind).filter(mine).map(e => ({
      key: entityPath(e),
      cells: [link(e), <Labels key="labels" items={[['type', specOf(e, 'type')], ['system', specOf(e, 'system')]]} />, ownerOf(e) ?? '-', e.metadata.description ?? '-'],
    }));
  const apis = simple('API');
  const resources = simple('Resource');

  if (components.length + apis.length + resources.length === 0) {
    return <main className="px-page"><div className="cl-card"><p className="px-empty">Nothing here yet. Create or register the first component.</p></div></main>;
  }
  return (
    <main className="px-page cl-home">
      {components.length > 0 && (
        <>
          <Card title="Readiness status">
            <div className="cl-donuts">
              <Donut
                title="Components"
                slices={(['green', 'amber', 'red'] as Tone[]).map(tone => ({ label: states[tone].label, tone, value: components.filter(c => toneOf(c.score) === tone).length }))}
              />
              <Donut title="All checks" slices={checkSlices(components)} />
              {systems.map(({ s, parts }) => <Donut key={s.metadata.name} title={entityTitle(s)} to={entityPath(s)} slices={checkSlices(parts)} />)}
            </div>
          </Card>
          <Card title="Components" count={components.length}>
            <Table
              head={['Status', 'Name', 'Labels', 'Team', 'Lifecycle', 'Checks', 'Missing']}
              rows={components.map(c => ({
                key: entityPath(c.e),
                cells: [
                  <Status key="status" tone={toneOf(c.score)} />,
                  link(c.e),
                  <Labels key="labels" items={[['type', specOf(c.e, 'type')], ['tier', tierOf(c.e)], ['system', specOf(c.e, 'system')]]} />,
                  ownerOf(c.e) ?? '-',
                  specOf(c.e, 'lifecycle') ?? '-',
                  `${passed(c)} / ${c.checks.length}`,
                  c.missing.map(m => m.label).join(', ') || '-',
                ],
              }))}
            />
          </Card>
        </>
      )}
      {apis.length > 0 && <Card title="APIs" count={apis.length}><Table head={['Name', 'Labels', 'Team', 'Description']} rows={apis} /></Card>}
      {resources.length > 0 && <Card title="Resources" count={resources.length}><Table head={['Name', 'Labels', 'Team', 'Description']} rows={resources} /></Card>}
    </main>
  );
};
