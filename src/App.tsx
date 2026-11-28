import './styles/tokens.css';
import './styles/global.css';
import './styles/components.reference.css';
import './App.css';
import { RestaurantPage } from './pages/RestaurantPage';
import { SearchPage } from './pages/SearchPage';

export function App() {

  const match = window.location.pathname.match(/^\/restaurantes\/([^/]+)$/);

  if (match) {
    return <RestaurantPage id={decodeURIComponent(match[1])} />;
  }

  return <SearchPage />;
}

export default App;