import { Entity, parseEntityRef } from '@backstage/catalog-model';

/** Readiness is computed only from what is declared in catalog-info.yaml. */
export type Check = { id: string; label: string; hint: string; passed: boolean };
export type Level = 'Gold' | 'Silver' | 'Bronze' | 'Basic';

const hasLink = (e: Entity, type: string) => Boolean(e.metadata.links?.some(l => l.type === type));

export const ownerOf = (e: Entity): string | undefined => {
  const ref =
    e.relations?.find(r => r.type === 'ownedBy')?.targetRef ??
    (e.spec?.owner as string | undefined);
  return ref
    ? parseEntityRef(ref, { defaultKind: 'group', defaultNamespace: 'default' }).name
    : undefined;
};

export const tierOf = (e: Entity) => e.metadata.labels?.tier;

export const getChecks = (e: Entity): Check[] => {
  const a = e.metadata.annotations ?? {};
  return [
    { id: 'owner', label: 'Owner', hint: 'Set spec.owner', passed: Boolean(ownerOf(e)) },
    { id: 'description', label: 'Description', hint: 'Add metadata.description', passed: Boolean(e.metadata.description) },
    { id: 'tier', label: 'Criticality tier', hint: 'Add the "tier" label', passed: Boolean(tierOf(e)) },
    { id: 'repo', label: 'Repository', hint: 'Add github.com/project-slug', passed: Boolean(a['github.com/project-slug']) },
    { id: 'docs', label: 'Documentation', hint: 'Add a link with type "docs" or TechDocs', passed: hasLink(e, 'docs') || Boolean(a['backstage.io/techdocs-ref']) },
    { id: 'runbook', label: 'Runbook', hint: 'Add a link with type "runbook"', passed: hasLink(e, 'runbook') },
    { id: 'oncall', label: 'On-call', hint: 'Add pagerduty.com/service-id', passed: Boolean(a['pagerduty.com/service-id']) },
  ];
};

export const getScore = (e: Entity) => {
  const checks = getChecks(e);
  return Math.round((checks.filter(c => c.passed).length / checks.length) * 100);
};

export const getLevel = (score: number): Level => {
  if (score >= 85) return 'Gold';
  if (score >= 60) return 'Silver';
  if (score >= 40) return 'Bronze';
  return 'Basic';
};

export const average = (values: number[]) =>
  values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
