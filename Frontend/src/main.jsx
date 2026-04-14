import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from '@mui/material/styles';
import theme from './theme.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <App />
    </ThemeProvider>
  </React.StrictMode>
)

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register('/service-worker.js', { scope: '/' })
    .then(function(registration) {
      console.log('Service Worker registrado con éxito: ', registration);
    })
    .catch(function(error) {
      console.log('Error al registrar el Service Worker: ', error);
    });
}
