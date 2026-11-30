import React from 'react';
import ReactDOM from 'react-dom/client';
import { Root } from './Root';
import { shouldAutoEnterGame } from './router';
import './index.css';

// Capacitor native APK or installed standalone PWA goes straight into `#/play` when hash is empty (§3.1).
if (typeof window !== 'undefined' && shouldAutoEnterGame()) {
  const h = window.location.hash;
  if (!h || h === '#' || h === '#/') {
    window.location.replace('#/play');
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
