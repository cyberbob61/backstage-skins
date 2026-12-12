import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { RiAddLine, RiNotification3Line } from '@remixicon/react';
import { useOverview } from '../../lib/overview';
import { SkinPicker } from '../SkinPicker';

/** White bar over the whole page. The team selector filters the overview and the catalog through the URL. */
export const ClusterBar = ({ title, search }: { title: string; search: ReactNode }) => {
  const { pathname, search: query } = useLocation();
  const navigate = useNavigate();
  const { teams } = useOverview();

  const onTeam = (team: string) => {
    const here = pathname === '/' || pathname === '/catalog';
    const params = new URLSearchParams(here ? query : '');
    if (team) params.set('owner', team);
    else params.delete('owner');
    navigate({ pathname: here ? pathname : '/catalog', search: params.toString() });
  };

  return (
    <header className="cl-bar">
      <Link to="/" className="cl-brand" title={title}>
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
          <rect width="28" height="28" rx="6" fill="var(--px-solid)" />
          <path d="M7 9h9M7 14h14M7 19h6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
        <span>{title}</span>
      </Link>
      <select aria-label="Team" value={new URLSearchParams(query).get('owner') ?? ''} onChange={e => onTeam(e.target.value)}>
        <option value="">All teams</option>
        {teams.map(({ g }) => <option key={g.metadata.name} value={g.metadata.name}>{g.metadata.name}</option>)}
      </select>
      {search}
      <nav aria-label="Shortcuts">
        <Link to="/create" title="Create" aria-label="Create"><RiAddLine size={22} /></Link>
        <Link to="/notifications" title="Notifications" aria-label="Notifications"><RiNotification3Line size={19} /></Link>
        <SkinPicker />
      </nav>
    </header>
  );
};
