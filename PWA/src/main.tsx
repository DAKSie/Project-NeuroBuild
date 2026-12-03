import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-400-italic.css';
import '@fontsource/opendyslexic/latin-400.css';
import '@fontsource/playpen-sans/latin-400.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { prefetchIcons } from './components/AppIcon';
import './styles/fonts.css';
import './styles/globals.css';

// Before the first render, so every visit asks for the same full set (and finds it cached offline).
void prefetchIcons();

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
