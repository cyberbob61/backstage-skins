import '@backstage/cli/asset-types';
import ReactDOM from 'react-dom/client';
import '@backstage/ui/css/styles.css';
import '@fontsource-variable/inter';
import '@fontsource-variable/roboto';
import './theme/tokens.css';
import './theme/portal.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(App.createRoot());
