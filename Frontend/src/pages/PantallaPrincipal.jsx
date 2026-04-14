/*
    Archivo: PantallaPrincipal.jsx
    Descripcion: contiene el menu principal de toda la aplicacion
    Autor:
    Fecha creacion: 3/12/2024
    Version: 1.0.1
*/
import { Link } from 'react-router-dom';
import { Button, Box, AppBar, Toolbar, Typography } from '@mui/material';
import MedicationIcon from '@mui/icons-material/Medication';
import ReceiptIcon from '@mui/icons-material/Receipt';

import CerrarSesion from '../components/logout';

/**
 * Componente de una barra superior.
 * Llama a la función `CerrarSesion` del componente CerrarSesion.
 */
const TopBar = ({ username }) => {
    const { LogoutButton } = CerrarSesion()
    return (
        <AppBar position="static" sx={{ backgroundColor: 'primary,dark', color: 'primary.contrastText'}} >
            <Toolbar>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    Bienvenido {username}
                </Typography>
                <LogoutButton />
            </Toolbar>
        </AppBar>
    );
};

/**
 * Página Principal
 * Muestra la pantalla principal.
 *
 * @component
 * @returns {JSX.Element} - Renderiza la página principal.
 */
const Principal = () => {
    const usuario = sessionStorage.user;
    
    return (
        <div className="layout">
            <Box sx={{ display: 'flex', flexDirection: 'column',}}>
                <TopBar
                    username={usuario}
                />
            </Box>
            <Box
                className="responsive-container"
                sx={{
                    gap: 10,
                }}
            >
                <Button
                    component={Link}
                    to="/farmacia"
                    variant="contained"
                    size='large'
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 0.5,
                        backgroundColor: 'primary',
                        color: 'primary.contrastText',
                    }}
                >
                    <MedicationIcon sx={{ fontSize: 48 }} />
                    Farmacia
                </Button>
                <Button
                    component={Link}
                    to="/etiquetaPaciente"
                    variant="contained"
                    size='large'
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 0.5,
                        backgroundColor: 'primary.light',
                        color: 'primary.contrastText',
                    }}
                >
                    <ReceiptIcon sx={{ fontSize: 48 }} />
                    Etiqueta de paciente
                </Button>
            </Box>
        </div>
    );
};

export default Principal;