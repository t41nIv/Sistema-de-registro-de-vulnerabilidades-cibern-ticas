import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename="/Sistema-de-registro-de-vulnerabilidades-cibern-ticas">
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);


