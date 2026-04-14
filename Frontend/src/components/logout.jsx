/*
    Archivo: logout.jsx
    Descripcion: contiene la logica y boton para que el usuario cierre sesion
    Autor:
    Fecha creacion: 5/12/2024
    Version: 1.0.0
*/

import { cerrarSesion } from '../services/autenticacion.js';
import { useNavigate } from "react-router-dom";

import LogoutIcon from '@mui/icons-material/Logout';
import Button from '@mui/material/Button';

/**
 * Componente de boton para cerrar sesión
 * @return {Object}  return - Propiedades del componente
 * @return {Function} [return.logout] - Maneja el cierre de sesion del usuario
 * @return {Button} [return.LogoutButton] - Habilita la funcion de cerrar sesion
 */

function CerrarSesion() {
    const navigate = useNavigate();

    const logout = async () => {
        try {
            //Eliminar todos los datos almacenados en sessionStorage
            sessionStorage.clear();

            navigate('/');
            window.location.reload();

            //Cerrar sesión en el backend
            await cerrarSesion();
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error(error);
            }
        }
    };

    // Devuelve un botón directamente
    const LogoutButton = () => (
        <Button
            color="default"
            onClick={logout}
            startIcon={<LogoutIcon />}
            sx={{
                gap: 1, padding: 3,
                '&:hover': {
                    backgroundColor: 'rgba(0,0,0,0.1)',
                    borderRadius: '8px',
                    cursor: 'pointer'
                }
            }}
        >
            Cerrar Sesión
        </Button>
    );

    return { logout, LogoutButton };
}

export default CerrarSesion;
