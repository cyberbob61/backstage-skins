import { ReactNode } from 'react';
import { NavContentNavItems } from '@backstage/plugin-app-react';
import { pageTitles } from '../../lib/crumbs';

export type NavItem = { to: string; icon: ReactNode; title: string; tone: string };
export type NavGroups = Record<'main' | 'software' | 'selfService' | 'plugins' | 'settings', NavItem[]>;

const tones: Record<string, string> = {
  'page:home': 'blue', 'page:notifications': 'amber', 'page:catalog': 'amber', 'page:api-docs': 'violet',
  'page:catalog-graph': 'green', 'page:techdocs': 'blue', 'page:scaffolder': 'green', 'page:catalog-import': 'teal',
};

/** Sorts plugin pages into the groups that every skin shows. */
export const groupNav = (nav: NavContentNavItems): NavGroups => {
  nav.take('page:search');
  nav.take('page:app-visualizer');
  const take = (...ids: string[]): NavItem[] =>
    ids.flatMap(id => {
      const item = nav.take(id);
      return item ? [{ to: item.href, icon: item.icon, title: pageTitles[item.href] ?? item.title, tone: tones[id] ?? 'teal' }] : [];
    });
  const groups = {
    main: take('page:home', 'page:notifications'),
    software: take('page:catalog', 'page:api-docs', 'page:catalog-graph', 'page:techdocs'),
    selfService: take('page:scaffolder', 'page:catalog-import'),
    settings: take('page:user-settings'),
  };
  const plugins = nav
    .rest()
    .map(i => ({ to: i.href, icon: i.icon, title: i.title, tone: 'teal' }))
    .sort((a, b) => a.title.localeCompare(b.title));
  return { ...groups, plugins };
};
