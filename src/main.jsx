import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/anybody/700.css';
import '@fontsource/anybody/800.css';
import '@fontsource/barlow/400.css';
import '@fontsource/barlow/600.css';
import '@fontsource/barlow/700.css';
import './styles/base.css';
import './styles/premium.css';
import './styles/finder.css';
import App from './App.jsx';
import { ShopProvider } from './ShopContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShopProvider>
      <App />
    </ShopProvider>
  </StrictMode>,
);
