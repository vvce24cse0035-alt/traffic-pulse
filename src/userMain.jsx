import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import UserPage from './pages/UserPage.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UserPage />
  </StrictMode>
);
