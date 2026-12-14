import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App'
import "./index.css";

import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import { AuthProvider } from './features/auth/context/AuthContext';

import "react-loading-skeleton/dist/skeleton.css";
import { registerSW } from "virtual:pwa-register";

registerSW({ immediate: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AuthProvider>
    <React.StrictMode>
      <App />
    </React.StrictMode>
  </AuthProvider>
)
