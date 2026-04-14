/*
    Archivo: sidebar.jsx
    Descripcion: contiene un componente reutilizable para un barra lateral
    Autor:
    Fecha creacion: 6/12/2024
    Version: 1.0.8
*/

import { Link } from 'react-router-dom';
import {
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    Typography,
    useTheme
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

import logo from '../assets/Logo1.jpg';
import CerrarSesion from '../components/logout';

/**
 * Componente de barra lateral
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.links - los enlaces que tiene la barra
 * @param {Number} props.width - El ancho de la barra
 * @param {Function} props.toggleSidebar - Maneja el cierre de la barra lateral
 * @param {String} [props.entorno] - Indica si el usuario esta en el entorno de pruebas
 */

const Sidebar = ({ links, width, toggleSidebar, entorno }) => {
    const { LogoutButton } = CerrarSesion();

    //Se usa el tema de colores definido
    const theme = useTheme();

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: `${width}px`,
                height: '100vh',
                backgroundColor: theme.palette.primary.main,
                display: 'flex',
                flexDirection: 'column',
                color: theme.palette.primary.contrastText,
                overflowY: 'auto',
                transition: 'width 0.3s',
                overflow: 'hidden',
                zIndex: 1300,
                paddingTop: entorno ? '64px' : '0px',
            }}
        >
            <div style={{ padding: '10px', gap: '10px', display: 'flex' }}>
                <div>
                    <MenuIcon
                        onClick={toggleSidebar} />
                </div>
                <div>
                    <img
                        src={logo}
                        aria-label="Logo de la Empresa"
                        style={{
                            maxHeight: '100%', // Asegura que el logo no exceda el contenedor
                            maxWidth: '100%', // Ajusta el ancho máximo del logo
                            objectFit: 'contain',
                        }}
                    />
                </div>
            </div>
            <div style={{ backgroundColor: theme.palette.primary.main, padding: '5px', display: 'flex', flexDirection: 'column' }}>
                <List sx={{ width: '100%' }}>
                    {links.map((item) => (
                        <ListItem
                            key={item.text}
                            component={Link}
                            to={item.path}
                            aria-label={item.text}
                            sx={{
                                justifyContent: width > 50 ? 'initial' : 'center',
                                px: 2.5,
                                '&:hover': {
                                    backgroundColor: theme.palette.primary.main,
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: 0,
                                    mr: width > 50 ? 3 : 'auto',
                                    justifyContent: 'center',
                                    color: theme.palette.primary.contrastText,
                                }}
                            >
                                {item.icon}
                            </ListItemIcon>
                            {width > 50 &&
                                <ListItemText primary={<Typography
                                    variant="body2"
                                    sx={{
                                        color: theme.palette.primary.contrastText,
                                        textDecoration: 'none',
                                    }}
                                >
                                    {item.text}
                                </Typography>} />}
                        </ListItem>
                    ))}

                    <LogoutButton />

                </List>

            </div>
        </div>
    );
};

export default Sidebar;