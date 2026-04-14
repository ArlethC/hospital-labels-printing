/*
    Archivo: barraLateralTcket.jsx
    Descripcion: contiene un componente para la barra lateral en la pantalla para imprimir el ticket de paciente
    Autor:
    Fecha creacion: 16/12/2024
    Version: 1.0.1
*/

import HomeIcon from '@mui/icons-material/Home';
import PrintIcon from '@mui/icons-material/Print';
import MenuIcon from '@mui/icons-material/Menu';
import Button from '@mui/material/Button';

import Sidebar from '../../components/sidebar';

/**
 * Componente de barra lateral 
 * @param {Object} props - Propiedades del componente
 * @param {Number} props.width - El ancho de la barra lateral
 * @param {Function} props.toggleSidebar - Maneja la reduccion de tamaño y cierre de la barra lateral
 * @param {Boolean} props.isMobile - Indica si se esta en una pantalla pequeña
 */

const SidebarTicket = ({ width, toggleSidebar, isMobile }) =>{
  //Se busca si el entorno es el de pruebas
  const isPruebas = sessionStorage.getItem('appEnv') === 'testing';

  const links = [
    { path: "/home", icon: <HomeIcon />, text: "Inicio" },
    { path: "/etiquetaPaciente", icon: <PrintIcon />, text: "Imprimir etiqueta de Paciente" },
  ];
  
  return(
    <div style={{ width: `${width}px` }}>
    {isMobile && ( 
        <Button aria-label="abrir barra lateral" onClick={toggleSidebar} startIcon={<MenuIcon />} variant='contained' style={{backgroundColor: 'primary', color: 'primary.contrastText',}}/>
    )}
    <Sidebar links={links} width={width} toggleSidebar={toggleSidebar} entorno={isPruebas} />
  </div>
  
  );
}

export default SidebarTicket;