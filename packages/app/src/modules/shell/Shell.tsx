import { Fragment, ReactNode, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  configApiRef, coreExtensionData, createExtension, createExtensionInput,
  createFrontendModule, identityApiRef, useApi,
} from '@backstage/frontend-plugin-api';
import { NavContentBlueprint, SignInPageBlueprint } from '@backstage/plugin-app-react';
import { ProxiedSignInPage } from '@backstage/core-components';
import { SearchModal, SearchModalProvider, useSearchModal } from '@backstage/plugin-search';
import { RiArrowRightSLine, RiSearchLine } from '@remixicon/react';
import { crumbsOf } from '../../lib/crumbs';
import { useSkin } from '../../skins';
import { SkinPicker } from '../../skins/SkinPicker';
import { ClusterBar } from '../../skins/cluster/ClusterBar';
import { Desktop } from '../../skins/desktop/Desktop';
import { Wallpaper } from '../../skins/desktop/Wallpaper';
import { DeskProvider, DeskWindow } from '../../skins/desktop/window';
import { themeNames, themes } from '../../theme/themes';
import { groupNav, NavGroups, NavItem } from './nav';
import '../../skins/retro.css';
import '../../skins/boards/skin.css';
import '../../skins/status/skin.css';
import '../../skins/cluster/skin.css';
import '../../skins/meadow/skin.css';
import '../../skins/aurora/skin.css';
import '../../skins/crystal/skin.css';
import '../../skins/desktop/desktop.css';

const NavLink = ({ to, icon, title, tone }: NavItem) => {
  const { pathname } = useLocation();
  const active = to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <Link to={to} title={title} className={`px-nav-item ${active ? 'is-active' : ''}`} aria-current={active ? 'page' : undefined}>
      <span className="px-nav-icon" data-tone={tone}>{icon}</span>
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
  const [name, setName] = useState('Guest');
  useEffect(() => {
    identityApi.getProfileInfo().then(p => p.displayName && setName(p.displayName), () => {});
  }, [identityApi]);
  return (
    <div className="px-user">
      <Link to="/settings" className="px-owner" title="Settings">
        <span className="px-avatar" aria-hidden>{name.slice(0, 2).toUpperCase()}</span>
        <span className="px-nav-text">{name}</span>
      </Link>
      <SkinPicker />
    </div>
  );
};

type SidebarProps = { title: string; nav: NavGroups; retro?: boolean; menuOnly?: boolean };

const Sidebar = ({ title, nav, retro, menuOnly }: SidebarProps) => {
  const group = (name: string, items: NavItem[]) => {
    if (items.length === 0) return null;
    const links = items.map(i => <NavLink key={i.to} {...i} />);
    if (retro) {
      return <details open className="sk-group"><summary title={name}><span className="px-nav-text">{name}</span></summary>{links}</details>;
    }
    return <>{name !== 'Portal' && <h3 className="px-nav-text">{name}</h3>}{links}</>;
  };
  return (
    <nav className="px-sidebar" aria-label="Main">
      {!menuOnly && (
        <>
          <Link to="/" className="px-brand" title={title}>
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
              <rect width="26" height="26" rx="7" fill="var(--px-solid)" />
              <path d="M7 8h8M7 13h12M7 18h5" stroke="var(--px-solid-text)" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            <span className="px-nav-text">{title}</span>
          </Link>
          <SearchModalProvider><Search /></SearchModalProvider>
        </>
      )}
      <div className="px-nav-scroll">
        {group('Portal', nav.main)}
        {group('Software', nav.software)}
        {group('Self-service', nav.selfService)}
        {group('Plugins', nav.plugins)}
      </div>
      <div className="px-nav-bottom">{nav.settings.map(i => <NavLink key={i.to} {...i} />)}{!menuOnly && <UserRow />}</div>
    </nav>
  );
};

const navContent = NavContentBlueprint.make({
  params: {
    component: ({ navItems }) => {
      const title = useApi(configApiRef).getOptionalString('app.title') ?? 'Portal';
      const frame = useSkin()?.frame;
      const nav = groupNav(navItems);
      if (frame === 'desktop') {
        return <Desktop title={title} nav={nav} search={<SearchModalProvider><Search /></SearchModalProvider>} />;
      }
      if (frame === 'cluster') {
        return (
          <>
            <ClusterBar title={title} search={<SearchModalProvider><Search /></SearchModalProvider>} />
            <Sidebar title={title} nav={nav} menuOnly />
          </>
        );
      }
      return <Sidebar title={title} nav={nav} retro={frame === 'retro'} />;
    },
  },
});

const TopBar = () => {
  const crumbs = crumbsOf(useLocation().pathname);
  return (
    <nav className="sk-topbar" aria-label="Breadcrumbs">
      {crumbs.map((c, i) => (
        <Fragment key={c.to}>
          {i > 0 && <RiArrowRightSLine size={15} aria-hidden />}
          <Link to={c.to} aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{c.title}</Link>
        </Fragment>
      ))}
    </nav>
  );
};

const Layout = ({ nav, children }: { nav: ReactNode; children: ReactNode }) => {
  const skin = useSkin();
  if (skin?.frame === 'desktop') {
    return (
      <DeskProvider>
        <div className="px-shell dk sk-retro sk-crystal">
          <Wallpaper />
          {nav}
          <DeskWindow>{children}</DeskWindow>
        </div>
      </DeskProvider>
    );
  }
  const retro = skin?.frame === 'retro' ? 'sk-retro' : '';
  return (
    <div className={`px-shell ${skin ? `sk-${skin.id}` : ''} ${retro}`}>
      {nav}
      <div className="px-content">
        {(skin?.frame === 'boards' || skin?.frame === 'cluster') && <TopBar />}
        {children}
      </div>
    </div>
  );
};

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
      <Layout nav={inputs.nav.get(coreExtensionData.reactElement)}>
        {inputs.content.get(coreExtensionData.reactElement)}
      </Layout>,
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
  extensions: [layout, navContent, signInPage, themeNames, ...themes],
});
