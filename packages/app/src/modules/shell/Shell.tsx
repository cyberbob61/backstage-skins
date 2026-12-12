import { ReactNode, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  appThemeApiRef, configApiRef, coreExtensionData, createExtension, createExtensionInput,
  createFrontendModule, identityApiRef, useApi,
} from '@backstage/frontend-plugin-api';
import { NavContentBlueprint, SignInPageBlueprint } from '@backstage/plugin-app-react';
import { ProxiedSignInPage } from '@backstage/core-components';
import { SearchModal, SearchModalProvider, useSearchModal } from '@backstage/plugin-search';
import { RiContrast2Line, RiSearchLine } from '@remixicon/react';
import { darkTheme, lightTheme } from '../../theme/themes';

const NavLink = ({ to, icon, title }: { to: string; icon: ReactNode; title: string }) => {
  const { pathname } = useLocation();
  const active = to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Link to={to} title={title} className={`px-nav-item ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined}>
      <span className="px-nav-icon">{icon}</span>
      <span className="px-nav-text">{title}</span>
    </Link>
  );
};

const Search = () => {
  const { state, toggleModal } = useSearchModal();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.code === 'KeyK') {
        e.preventDefault();
        toggleModal();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleModal]);
  return (
    <>
      <button type="button" className="px-search" onClick={toggleModal} aria-label="Search">
        <RiSearchLine size={16} />
        <span className="px-nav-text">Search</span>
        <kbd className="px-nav-text">Ctrl K</kbd>
      </button>
      <SearchModal {...state} toggleModal={toggleModal} />
    </>
  );
};

const UserRow = () => {
  const identityApi = useApi(identityApiRef);
  const themeApi = useApi(appThemeApiRef);
  const [name, setName] = useState('Guest');
  useEffect(() => {
    identityApi.getProfileInfo().then(p => p.displayName && setName(p.displayName), () => {});
  }, [identityApi]);
  const toggle = () => {
    const isDark = document.body.getAttribute('data-theme-mode') === 'dark';
    themeApi.setActiveThemeId(isDark ? 'light' : 'dark');
  };
  return (
    <div className="px-user">
      <Link to="/settings" className="px-owner" title="Settings">
        <span className="px-avatar" aria-hidden>{name.slice(0, 2).toUpperCase()}</span>
        <span className="px-nav-text">{name}</span>
      </Link>
      <button type="button" className="px-icon-btn" onClick={toggle} aria-label="Switch light or dark theme" title="Switch theme">
        <RiContrast2Line size={17} />
      </button>
    </div>
  );
};

// Shorter labels than the plugins' own titles.
const labels: Record<string, string> = {
  'page:home': 'Overview',
  'page:catalog-graph': 'Dependency graph',
  'page:catalog-import': 'Register component',
};

const navContent = NavContentBlueprint.make({
  params: {
    component: ({ navItems }) => {
      const title = useApi(configApiRef).getOptionalString('app.title') ?? 'Portal';
      const nav = navItems.withComponent(i => (
        <NavLink to={i.href} icon={i.icon} title={labels[i.node.spec.id] ?? i.title} />
      ));
      nav.take('page:search');
      nav.take('page:app-visualizer');
      const home = nav.take('page:home');
      const notifications = nav.take('page:notifications');
      const catalog = nav.take('page:catalog');
      const apis = nav.take('page:api-docs');
      const graph = nav.take('page:catalog-graph');
      const docs = nav.take('page:techdocs');
      const create = nav.take('page:scaffolder');
      const register = nav.take('page:catalog-import');
      const settings = nav.take('page:user-settings');
      const rest = nav.rest({ sortBy: 'title' });
      return (
        <nav className="px-sidebar" aria-label="Main">
          <Link to="/" className="px-brand" title={title}>
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
              <rect width="26" height="26" rx="7" fill="var(--px-solid)" />
              <path d="M7 8h8M7 13h12M7 18h5" stroke="var(--px-solid-text)" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <span className="px-nav-text">{title}</span>
          </Link>
          <SearchModalProvider><Search /></SearchModalProvider>
          <div className="px-nav-scroll">
            {home}
            {notifications}
            <h3 className="px-nav-text">Software</h3>
            {catalog}
            {apis}
            {graph}
            {docs}
            <h3 className="px-nav-text">Self-service</h3>
            {create}
            {register}
            {rest.length > 0 && <h3 className="px-nav-text">Plugins</h3>}
            {rest}
          </div>
          <div className="px-nav-bottom">{settings}<UserRow /></div>
        </nav>
      );
    },
  },
});

// Replaces the built-in "app/layout" extension.
const layout = createExtension({
  name: 'layout',
  attachTo: { id: 'app/root', input: 'children' },
  inputs: {
    nav: createExtensionInput([coreExtensionData.reactElement], { singleton: true }),
    content: createExtensionInput([coreExtensionData.reactElement], { singleton: true }),
  },
  output: [coreExtensionData.reactElement],
  factory: ({ inputs }) => [
    coreExtensionData.reactElement(
      <div className="px-shell">
        {inputs.nav.get(coreExtensionData.reactElement)}
        <div className="px-content">{inputs.content.get(coreExtensionData.reactElement)}</div>
      </div>,
    ),
  ],
});

// Guests are signed in without an extra click. Swap this for a real provider before sharing the portal.
const signInPage = SignInPageBlueprint.make({
  params: {
    loader: async () => props => <ProxiedSignInPage {...props} provider="guest" />,
  },
});

export const shellModule = createFrontendModule({
  pluginId: 'app',
  extensions: [layout, navContent, signInPage, lightTheme, darkTheme],
});
