/*
    Archivo: InicioSesion.jsx
    Descripcion: contiene la pantalla para que el usuario inicie sesion 
    Autor:
    Fecha creacion: 3/12/2024
    Version: 1.0.1
*/

import { useState } from 'react';
import { TextField, Button, Container, Typography, Box, Paper, IconButton, InputAdornment } from '@mui/material';
import { useNavigate } from "react-router-dom";
import { Visibility, VisibilityOff } from "@mui/icons-material";

import { inicioSesion } from '../services/autenticacion.js';
import Notification from '../components/alert.jsx';
import useAuth from "../context/UseAuth.jsx";

/**
 * Página de Inicio de Sesión
 * Permite que el usuario ingrese sus credenciales para inicar sesión.
 * @component
 * @returns {JSX.Element} - Renderiza la página de perfil del usuario.
 */

const InicioSesion = () => {
  //Variables para almacenar el usuario y contraseña
  const [usuario, setUsuario] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mostrarContrasena, setMostrarContrasena] = useState(false);

  const navigate = useNavigate();

  //Uso del contexto de autenticación
  const { setUser } = useAuth();

  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const toggleMostrarContrasena = () => {
    setMostrarContrasena(!mostrarContrasena);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const datos = await inicioSesion({ usuario, contrasena });

      //almacenar en sessionStorage el usuario y rol
      sessionStorage.setItem('user', datos.data.usuario);
      sessionStorage.setItem('role', JSON.stringify(datos.data.rol));
      setUser({ role: datos.data.rol });

      navigate('/home');

    } catch (error) {
      setContrasena('');
      if (import.meta.env.DEV) {
        console.error(error);
      }
    }
  };

  return (
    <Container component="main" maxWidth="xs" sx={{ padding: 5 }}>
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({ ...notification, open: false })}
      />
      <Typography component="h1" variant="h4" align="center" gutterBottom>
        Módulo de etiquetas hospitalarias
      </Typography>
      <Paper
        elevation={3}
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: 4
        }}
      >
        <Typography component="h1" variant="h5">
          Iniciar Sesión
        </Typography>
        <Box component="form" onSubmit={handleLogin} sx={{ width: '100%', mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            label="Nombre de usuario"
            value={usuario}
            autoComplete="username"
            onChange={(e) => setUsuario(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            label="Contraseña"
            type={mostrarContrasena ? "text" : "password"}
            value={contrasena}
            autoComplete="current-password"
            onChange={(e) => setContrasena(e.target.value)}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={toggleMostrarContrasena} edge="end">
                      {mostrarContrasena ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{
              mt: 3, mb: 2, backgroundColor: 'primary',
              color: 'primary.contrastText'
            }}
          >
            Iniciar Sesión
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default InicioSesion;