import { createContext, MouseEvent, PointerEvent, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { RiArrowLeftLine, RiArrowRightLine, RiArrowRightSLine, RiCheckboxBlankLine, RiCheckboxMultipleBlankLine, RiCloseLine, RiSubtractLine } from '@remixicon/react';
import { crumbsOf, titleOf } from '../../lib/crumbs';

type Mode = 'normal' | 'max' | 'min';
type Rect = { left: number; top: number; width: number; height: number };
type Desk = { mode: Mode; setMode: (mode: Mode) => void; pane: HTMLElement | null; setPane: (el: HTMLElement | null) => void };

const DeskContext = createContext<Desk | undefined>(undefined);
export const useDesk = () => useContext(DeskContext)!;

const isSmall = () => window.innerWidth < 900;

export const DeskProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<Mode>(isSmall() ? 'max' : 'normal');
  const [pane, setPane] = useState<HTMLElement | null>(null);
  const value = useMemo(() => ({ mode, setMode, pane, setPane }), [mode, pane]);
  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>;
};

// Stops the browser from selecting text or dragging a selection while the window moves.
const noSelect = (e: MouseEvent) => e.preventDefault();
const MIN = { width: 420, height: 260 };

/** The whole portal runs in one window that can be moved, resized, snapped and minimized. */
export const DeskWindow = ({ children }: { children: ReactNode }) => {
  const { mode, setMode, setPane } = useDesk();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const area = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<Rect>();
  const crumbs = crumbsOf(pathname);
  const title = titleOf(crumbs);

  // Opening a page brings the window back and starts it from the top.
  const wantOpen = useRef(setMode);
  const last = useRef({ pathname, mode });
  useEffect(() => {
    if (last.current.pathname !== pathname) {
      body.current?.scrollTo(0, 0);
      if (last.current.mode === 'min') wantOpen.current(isSmall() ? 'max' : 'normal');
    }
    last.current = { pathname, mode };
  }, [pathname, mode]);

  const box = useCallback(() => {
    const desk = area.current!.getBoundingClientRect();
    const win = area.current!.querySelector('.dk-window')!.getBoundingClientRect();
    return { desk, win: { left: win.left - desk.left, top: win.top - desk.top, width: win.width, height: win.height } };
  }, []);

  // Keeps the title bar reachable after the browser window shrinks.
  useEffect(() => {
    const onResize = () => {
      if (isSmall()) {
        if (last.current.mode === 'normal') wantOpen.current('max');
        return;
      }
      const desk = area.current!.getBoundingClientRect();
      setRect(r => r && {
        ...r,
        left: Math.min(r.left, Math.max(0, desk.width - 160)),
        top: Math.min(r.top, Math.max(0, desk.height - 60)),
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const drag = (e: PointerEvent<HTMLElement>, resize: boolean) => {
    if (e.button !== 0 || mode === 'max' || (e.target as Element).closest('button, a')) return;
    const handle = e.currentTarget;
    const { desk, win } = box();
    const start = { x: e.clientX, y: e.clientY };
    handle.setPointerCapture(e.pointerId);
    const onMove = (m: globalThis.PointerEvent) => {
      const dx = m.clientX - start.x;
      const dy = m.clientY - start.y;
      setRect(
        resize
          ? { ...win, width: Math.max(MIN.width, win.width + dx), height: Math.max(MIN.height, win.height + dy) }
          : { ...win, left: Math.max(120 - win.width, Math.min(desk.width - 120, win.left + dx)), top: Math.max(0, Math.min(desk.height - 40, win.top + dy)) },
      );
    };
    const onUp = (u: globalThis.PointerEvent) => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onUp);
      handle.removeEventListener('pointercancel', onUp);
      if (resize || u.type === 'pointercancel' || Math.hypot(u.clientX - start.x, u.clientY - start.y) < 4) return;
      // Dropping at the top edge maximizes, at the sides takes half of the screen.
      const half = { top: 0, width: desk.width / 2, height: desk.height };
      if (u.clientY <= desk.top + 3) {
        setRect(win);
        setMode('max');
      } else if (u.clientX <= desk.left + 3) setRect({ ...half, left: 0 });
      else if (u.clientX >= desk.right - 4) setRect({ ...half, left: desk.width / 2 });
    };
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onUp);
    handle.addEventListener('pointercancel', onUp);
  };

  const toggleMax = () => setMode(mode === 'max' ? 'normal' : 'max');
  const style = mode === 'max' ? undefined : rect;

  return (
    <div className="dk-area" ref={area}>
      <section className={`dk-window is-${mode}`} style={style} aria-label={title} hidden={mode === 'min'}>
        <header className="dk-title" onMouseDown={noSelect} onPointerDown={e => drag(e, false)} onDoubleClick={e => !(e.target as Element).closest('button') && toggleMax()}>
          <span>{title}</span>
          <button type="button" aria-label="Minimize" title="Minimize" onClick={() => setMode('min')}><RiSubtractLine size={15} /></button>
          <button type="button" aria-label={mode === 'max' ? 'Restore' : 'Maximize'} title={mode === 'max' ? 'Restore' : 'Maximize'} onClick={toggleMax}>
            {mode === 'max' ? <RiCheckboxMultipleBlankLine size={13} /> : <RiCheckboxBlankLine size={13} />}
          </button>
          <button type="button" className="dk-close" aria-label="Close window" title="Close" onClick={() => setMode('min')}><RiCloseLine size={16} /></button>
        </header>
        <div className="dk-address">
          <button type="button" aria-label="Back" title="Back" onClick={() => navigate(-1)}><RiArrowLeftLine size={17} /></button>
          <button type="button" aria-label="Forward" title="Forward" onClick={() => navigate(1)}><RiArrowRightLine size={17} /></button>
          <nav aria-label="Address">
            <Link to="/">Portal</Link>
            {crumbs.map(c => <span key={c.to}><RiArrowRightSLine size={14} /><Link to={c.to}>{c.title}</Link></span>)}
          </nav>
        </div>
        <div className="dk-body">
          <div className="dk-pane" ref={setPane} />
          <div className="px-content" ref={body}>{children}</div>
        </div>
        {mode === 'normal' && <div className="dk-grip" onMouseDown={noSelect} onPointerDown={e => drag(e, true)} />}
      </section>
    </div>
  );
};
