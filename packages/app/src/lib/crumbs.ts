/** Short page names used by every navigation. */
export const pageTitles: Record<string, string> = {
  '/': 'Overview',
  '/catalog': 'Catalog',
  '/api-docs': 'APIs',
  '/catalog-graph': 'Dependency graph',
  '/docs': 'Docs',
  '/create': 'Create',
  '/catalog-import': 'Register component',
  '/notifications': 'Notifications',
  '/search': 'Search',
  '/settings': 'Settings',
};

export type Crumb = { title: string; to: string };

const pretty = (part: string) => {
  const text = decodeURIComponent(part).replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** "/catalog/default/component/orders" becomes Catalog, Component, Orders. */
export const crumbsOf = (pathname: string): Crumb[] => {
  const [first = '', ...rest] = pathname.split('/').filter(Boolean);
  const root = `/${first}`;
  const crumbs = [{ title: pageTitles[root] ?? pretty(first), to: root }];
  if (root === '/catalog' && rest.length >= 3) {
    const [namespace, kind, name] = rest;
    crumbs.push({ title: pretty(kind), to: `/catalog?kind=${kind}` });
    crumbs.push({ title: pretty(name), to: `/catalog/${namespace}/${kind}/${name}` });
  } else {
    rest.forEach((part, i) => crumbs.push({ title: pretty(part), to: `${root}/${rest.slice(0, i + 1).join('/')}` }));
  }
  return crumbs;
};

/** Name of the open page: the entity in the catalog, the section everywhere else. */
export const titleOf = (crumbs: Crumb[]) => crumbs[crumbs[0].to === '/catalog' ? crumbs.length - 1 : 0].title;
