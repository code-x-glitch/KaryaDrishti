import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './i18n';
import App from './App';

// Apply stored theme early to reduce wrong-theme flash.
const stored = localStorage.getItem('kd-theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const resolved = stored === 'dark' || (stored === 'system' && prefersDark) ? 'dark' : 'light';
document.documentElement.setAttribute('data-theme', resolved);
document.documentElement.style.colorScheme = resolved;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
