import { ReactNode } from 'react';
import { Entity } from '@backstage/catalog-model';
import {
  RiAppsLine, RiBox3Line, RiCodeSSlashLine, RiDatabase2Line, RiFileList3Line, RiGlobalLine,
  RiHardDrive2Line, RiNodeTree, RiServerLine, RiShapesLine, RiSmartphoneLine, RiTeamLine, RiUserLine,
} from '@remixicon/react';
import { getLevel } from '../lib/scorecard';

const icons: Record<string, [typeof RiAppsLine, string]> = {
  service: [RiServerLine, 'blue'],
  website: [RiGlobalLine, 'teal'],
  mobile: [RiSmartphoneLine, 'teal'],
  library: [RiBox3Line, 'violet'],
  component: [RiAppsLine, 'blue'],
  api: [RiCodeSSlashLine, 'violet'],
  database: [RiDatabase2Line, 'amber'],
  resource: [RiHardDrive2Line, 'amber'],
  system: [RiNodeTree, 'green'],
  domain: [RiShapesLine, 'green'],
  template: [RiFileList3Line, 'teal'],
  group: [RiTeamLine, 'blue'],
  user: [RiUserLine, 'blue'],
};

export const EntityIcon = ({ entity, large }: { entity: Entity; large?: boolean }) => {
  const kind = entity.kind.toLowerCase();
  const type = entity.spec?.type?.toString().toLowerCase() ?? '';
  const usesType = kind === 'component' || kind === 'resource';
  const [Icon, tone] = (usesType && icons[type]) || icons[kind] || icons.component;
  return (
    <span className={`px-tile px-tone-${tone} ${large ? 'px-tile-lg' : ''}`} aria-hidden>
      <Icon size={large ? 24 : 17} />
    </span>
  );
};

export const Pill = ({ tone = 'neutral', children }: { tone?: string; children: ReactNode }) => (
  <span className={`px-pill px-tone-${tone}`}>{children}</span>
);

const lifecycleTone: Record<string, string> = {
  production: 'green',
  experimental: 'amber',
  deprecated: 'red',
};
export const Lifecycle = ({ value }: { value?: string }) =>
  value ? <Pill tone={lifecycleTone[value]}>{value}</Pill> : <span className="px-dim">-</span>;

const levelTone = { Gold: 'green', Silver: 'blue', Bronze: 'amber', Basic: 'red' };
const scoreTone = (score: number) => levelTone[getLevel(score)];

export const Score = ({ value }: { value: number }) => (
  <span className={`px-score px-ink-${scoreTone(value)}`} title={`Readiness: ${getLevel(value)}`}>
    <span className="px-score-track"><span style={{ width: `${value}%` }} /></span>
    <span className="px-num">{value}%</span>
  </span>
);

export const Ring = ({ value, size = 76 }: { value: number; size?: number }) => {
  const r = size / 2 - 5;
  const length = 2 * Math.PI * r;
  const circle = { cx: size / 2, cy: size / 2, r };
  return (
    <span className={`px-ring px-ink-${scoreTone(value)}`} style={{ width: size, height: size }} title={`Readiness: ${value}%`}>
      <svg width={size} height={size} aria-hidden>
        <circle {...circle} className="px-ring-bg" />
        <circle
          {...circle}
          className="px-ring-fg"
          strokeDasharray={`${(length * value) / 100} ${length}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <b>{value}</b>
    </span>
  );
};

export const Owner = ({ name }: { name?: string }) =>
  name ? (
    <span className="px-owner">
      <span className="px-avatar" aria-hidden>{name.slice(0, 2).toUpperCase()}</span>
      {name}
    </span>
  ) : (
    <Pill tone="red">No owner</Pill>
  );

export const Panel = (props: { title: string; action?: ReactNode; children: ReactNode; flush?: boolean }) => (
  <section className="px-panel">
    <header><h2>{props.title}</h2>{props.action}</header>
    <div className={props.flush ? '' : 'px-panel-body'}>{props.children}</div>
  </section>
);
