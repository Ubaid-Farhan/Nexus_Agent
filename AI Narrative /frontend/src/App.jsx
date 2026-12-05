import { useRoute } from './lib/router';
import Landing from './pages/Landing.jsx';
import Player from './pages/Player.jsx';
import Compare from './pages/Compare.jsx';
import Book from './pages/Book.jsx';
import Create from './pages/Create.jsx';
import AdminApp from './admin/AdminApp.jsx';

export default function App() {
  const { path, params } = useRoute();
  if (path === '/admin') return <AdminApp />;
  if (path === '/play') return <Player key={`${params.scenario ?? ''}:${params.run ?? ''}`} params={params} />;
  if (path === '/compare') return <Compare params={params} />;
  if (path === '/create') return <Create params={params} />;
  if (path === '/book') return <Book params={params} />;
  return <Landing />;
}
