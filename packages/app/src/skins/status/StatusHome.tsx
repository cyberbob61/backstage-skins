import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Progress, ResponseErrorPanel } from '@backstage/core-components';
import { entityPath, entityTitle } from '../../lib/hooks';
import { Scored, useOverview } from '../../lib/overview';
import { ownerOf } from '../../lib/scorecard';

const states = ['OK', 'WARNING', 'CRITICAL'] as const;
type State = (typeof states)[number];
// Same thresholds as the Gold and Silver levels.
const stateOf = ({ score }: Scored): State => {
  if (score >= 85) return 'OK';
  return score >= 60 ? 'WARNING' : 'CRITICAL';
};

export const StatusHome = () => {
  const { loading, error, scored, kpis } = useOverview();
  const [state, setState] = useState<State>();
  const [onlyProblems, setOnlyProblems] = useState(true);
  const [loadedAt] = useState(() => new Date());
  if (loading) return <Progress />;
  if (error) return <div className="px-page"><ResponseErrorPanel error={error} /></div>;

  const checks = scored.flatMap(s => s.checks);
  const passed = checks.filter(c => c.passed).length;
  const rows = scored
    .filter(s => !state || stateOf(s) === state)
    .map(s => ({ ...s, list: onlyProblems ? s.missing : s.checks }))
    .filter(s => s.list.length > 0);

  return (
    <main className="px-page st-home">
      <div className="st-top">
        <table className="st-info">
          <caption>Catalog status</caption>
          <tbody>
            <tr><th>Loaded</th><td>{loadedAt.toLocaleString()}</td></tr>
            {kpis.map(k => <tr key={k.label}><th>{k.label}</th><td><Link to={k.to}>{k.value}</Link></td></tr>)}
          </tbody>
        </table>
        <table className="st-totals">
          <caption>Component readiness totals</caption>
          <thead><tr>{states.map(s => <th key={s}>{s}</th>)}<th>All</th></tr></thead>
          <tbody>
            <tr>
              {states.map(s => {
                const n = scored.filter(x => stateOf(x) === s).length;
                return (
                  <td key={s} className={n ? `st-${s}` : ''}>
                    <button type="button" aria-label={`Show ${s}`} aria-pressed={state === s} onClick={() => setState(state === s ? undefined : s)}>{n}</button>
                  </td>
                );
              })}
              <td><button type="button" aria-label="Show all" aria-pressed={!state} onClick={() => setState(undefined)}>{scored.length}</button></td>
            </tr>
          </tbody>
        </table>
        <table className="st-totals">
          <caption>Check totals</caption>
          <thead><tr><th>Passed</th><th>Missing</th><th>All</th></tr></thead>
          <tbody>
            <tr>
              <td className="st-OK">{passed}</td>
              <td className={checks.length > passed ? 'st-CRITICAL' : ''}>{checks.length - passed}</td>
              <td>{checks.length}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h1>Check details for {state ? `${state} components` : 'all components'}</h1>
      <label className="st-only">
        <input type="checkbox" checked={onlyProblems} onChange={e => setOnlyProblems(e.target.checked)} /> Show only missing checks
      </label>
      <div className="px-table-wrap">
        <table className="st-details">
          <thead><tr><th>Component</th><th>Owner</th><th>Readiness</th><th>Check</th><th>Status</th><th>Status information</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6}>Nothing to show.</td></tr>}
            {rows.map(s =>
              s.list.map((c, i) => (
                <tr key={`${entityPath(s.e)}-${c.id}`} className={i === 0 ? 'is-first' : ''}>
                  {i === 0 && (
                    <>
                      <td rowSpan={s.list.length}><Link to={entityPath(s.e)}>{entityTitle(s.e)}</Link></td>
                      <td rowSpan={s.list.length}>{ownerOf(s.e) ?? 'none'}</td>
                      <td rowSpan={s.list.length} className={`st-${stateOf(s)}`}>{stateOf(s)} {s.score}%</td>
                    </>
                  )}
                  <td>{c.label}</td>
                  <td className={c.passed ? 'st-OK' : 'st-CRITICAL'}>{c.passed ? 'PASSED' : 'MISSING'}</td>
                  <td>{c.passed ? 'Declared in catalog-info.yaml' : c.hint}</td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};
