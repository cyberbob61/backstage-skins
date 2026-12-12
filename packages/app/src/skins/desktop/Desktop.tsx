import { ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import type { NavGroups, NavItem } from '../../modules/shell/nav';
import { SkinPicker } from '../SkinPicker';
import { useDesk } from './window';

const useClock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
};

const Mark = () => (
  <svg width="20" height="20" viewBox="0 0 26 26" aria-hidden>
    <path d="M5 7h10M5 13h16M5 19h7" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
  </svg>
);

const Icon = ({ item }: { item: NavItem }) => <i className="dk-icon" data-tone={item.tone}>{item.icon}</i>;

const Clock = () => {
  const now = useClock();
  return <time title={now.toLocaleDateString()}>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time>;
};

type Props = { title: string; nav: NavGroups; search: ReactNode };

export const Desktop = ({ title, nav, search }: Props) => {
  const { mode, setMode, pane } = useDesk();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const all = [...nav.main, ...nav.software, ...nav.selfService, ...nav.plugins];
  const isActive = ({ to }: NavItem) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`));
  const show = () => mode === 'min' && setMode(window.innerWidth < 900 ? 'max' : 'normal');
  const toggle = () => (mode === 'min' ? show() : setMode('min'));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e: Event) => {
      const outside = e instanceof KeyboardEvent ? e.key === 'Escape' : !menu.current?.contains(e.target as Node);
      if (outside) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const itemLink = (item: NavItem, className: string, text = true) => (
    <Link
      key={item.to} to={item.to} title={item.title} onClick={() => { show(); setOpen(false); }}
      className={`${className} ${isActive(item) ? 'is-active' : ''}`} aria-current={isActive(item) ? 'page' : undefined}
    >
      <Icon item={item} />{text && <span>{item.title}</span>}
    </Link>
  );
  const paneGroup = (name: string, items: NavItem[]) =>
    items.length > 0 && (
      <details open key={name}><summary>{name}</summary>{items.map(i => itemLink(i, 'dk-pane-link'))}</details>
    );

  return (
    <>
      <div className="dk-icons">{all.slice(0, 7).map(i => itemLink(i, 'dk-shortcut'))}</div>
      {pane && createPortal(
        <nav aria-label="Main">
          {paneGroup('Portal', nav.main)}
          {paneGroup('Software', nav.software)}
          {paneGroup('Self-service', nav.selfService)}
          {paneGroup('Plugins', nav.plugins)}
        </nav>,
        pane,
      )}
      <div className="dk-taskbar">
        <div ref={menu}>
          <button type="button" className="dk-start" aria-expanded={open} aria-label="Start" onClick={() => setOpen(!open)}><Mark /></button>
          {open && (
            <div className="dk-menu">
              <header><span className="px-avatar" aria-hidden>GU</span>{title}</header>
              <div>
                <div>{[...nav.main, ...nav.software].map(i => itemLink(i, 'dk-menu-link'))}</div>
                <div>{[...nav.selfService, ...nav.plugins, ...nav.settings].map(i => itemLink(i, 'dk-menu-link'))}</div>
              </div>
            </div>
          )}
        </div>
        <div className="dk-tasks">
          {all.map(i => itemLink(i, 'dk-pin', false))}
        </div>
        <div className="dk-tray">
          {search}
          <SkinPicker />
          <Clock />
          <button type="button" className="dk-peek" aria-label="Show desktop" title="Show desktop" onClick={toggle} />
        </div>
      </div>
    </>
  );
};
