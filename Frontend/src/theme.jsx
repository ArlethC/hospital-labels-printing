/*
    Archivo: theme.jsx
    Descripcion: contiene un tema perzonalizado para los componentes de material-Ui
    Autor:
    Fecha creacion: 5/1/2025
    Version: 1.0.0
*/

import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#00a896',
      light: '#03dac6',
      dark: '#007f73',
      contrastText: '#000000',
    },
    secondary: {
      main: '#6200ea',
      light: '#6d31b2',
      dark: '#0a00b6',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f5f5f5',
      paper: '#F7F7F7',
    },
  },
});

export default theme;
