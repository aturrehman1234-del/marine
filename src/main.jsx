import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts/fonts.css';
import './styles/base.css';
import './styles/sky.css';
import './styles/cover.css';
import './styles/scenes.css';
import './styles/letter.css';
import './styles/ui.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
