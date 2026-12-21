import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Headings: Libre Caslon (Google Fonts, self-hosted so visitors' browsers never call Google; font-display: swap).
// Display for large headings, Text for smaller ones. Only the weights in use.
// Headings: Montserrat; body: Nunito Sans (client, 2026-12-21). Self-hosted, no third-party font requests.
import '@fontsource-variable/montserrat/wght.css';
import '@fontsource-variable/montserrat/wght-italic.css';
import '@fontsource-variable/nunito-sans/wght.css';
import './styles.css';
import App from './App';
import { CartProvider, CatalogueProvider } from './state/store';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <CatalogueProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </CatalogueProvider>
    </BrowserRouter>
  </StrictMode>,
);
