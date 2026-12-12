import { BoardsHome } from '../../skins/boards/BoardsHome';
import { ClusterHome } from '../../skins/cluster/ClusterHome';
import { useSkin } from '../../skins';
import { StatusHome } from '../../skins/status/StatusHome';
import { HomePage } from './HomePage';

export const Home = () => {
  const frame = useSkin()?.frame;
  if (frame === 'boards') return <BoardsHome />;
  if (frame === 'status') return <StatusHome />;
  if (frame === 'cluster') return <ClusterHome />;
  return <HomePage />;
};
