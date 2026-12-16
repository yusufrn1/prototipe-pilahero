import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { PenyediaAplikasi } from './app/konteks';
import { App } from './App';
import './gaya/global.css';

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PenyediaAplikasi>
      <App />
    </PenyediaAplikasi>
  </StrictMode>,
);
