import { TanstackQuery } from '~/components';
import { setupI18n } from '~/locales';
import { setupLoading } from '~/plugins';
import { createRoot } from 'react-dom/client';

import App from './app';
import './styles/index.css';

async function setupApp() {
  setupI18n();
  setupLoading();

  const rootElement = document.getElementById('root');
  if (!rootElement) {
    return;
  }

  createRoot(rootElement).render(
    <TanstackQuery>
      <App />
    </TanstackQuery>,
  );
}

setupApp();
