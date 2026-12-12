import { entityTitle, useCatalog } from './hooks';
import { average, getChecks, getScore, ownerOf, tierOf } from './scorecard';

/** Everything the overview pages show. Each skin draws it in its own way. */
export const useOverview = () => {
  const { entities, loading, error } = useCatalog();
  const ofKind = (kind: string) =>
    entities.filter(e => e.kind === kind).sort((a, b) => entityTitle(a).localeCompare(entityTitle(b)));
  const scored = ofKind('Component')
    .map(e => {
      const checks = getChecks(e);
      return { e, score: getScore(e), checks, missing: checks.filter(c => !c.passed) };
    })
    .sort((a, b) => a.score - b.score);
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
  return {
    loading, error, ofKind, scored, teams, kpis,
    avg: average(scored.map(s => s.score)),
    attention: scored.filter(s => s.missing.length > 0).slice(0, 6),
  };
};
export type Scored = ReturnType<typeof useOverview>['scored'][number];
