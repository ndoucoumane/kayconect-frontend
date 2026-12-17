import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { reloadOnce } from '@/lib/chunk-reload';
import '@fontsource-variable/manrope';
import '@/styles/index.css';

// Fichiers d'une version précédente retirés par un déploiement : on recharge une fois plutôt qu'échouer.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault();
});

const container = document.getElementById('root');
if (!container) throw new Error('Élément #root introuvable dans index.html');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
