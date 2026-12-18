import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const root = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
if (root.dataset.renderedPath === window.location.pathname && !window.location.search) {
  hydrateRoot(root, app, { onRecoverableError: error => console.warn('Hydration recovery:', error) });
} else {
  createRoot(root).render(app);
}
