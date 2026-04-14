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
      main: '#6200ea', 
      light: '#6d31b2', 
      dark: '#0a00b6',  
      contrastText: '#ffffff', 
    },
    secondary: {
      main: '#03dac6',
      light: '#66fff9',
      dark: '#00a896',
      contrastText: '#000000',
    },
  },
});

export default theme;
