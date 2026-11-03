/**
 * @file src/sidepanel/main.tsx
 * @description React application entry point for the Chrome Side Panel.
 *
 * The Side Panel is the primary user-facing interface. It serves as:
 * 1. The settings control center (language, font size, AI tier)
 * 2. The primary monetization surface (display ads for free tier)
 * 3. The Pro subscription upgrade entry point
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/sidepanel.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

