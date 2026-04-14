/*
    Archivo: barralateralFarmacia.jsx
    Descripcion: contiene la pantalla para crear la barra lateral para la parte de farmacia
    Autor:
    Fecha creacion: 5/12/2024
    Version: 1.0.1
*/

import HomeIcon from '@mui/icons-material/Home';
import PrintIcon from '@mui/icons-material/Print';
import SummarizeIcon from '@mui/icons-material/Summarize';
import ListAltIcon from '@mui/icons-material/ListAlt';
import MenuIcon from '@mui/icons-material/Menu';

import Sidebar from '../../components/sidebar';
import { Button } from '@mui/material';


/**
 * Componente de barra lateral para pantallas de farmacia
 * @param {Object} props - Propiedades del componente
 * @param {Number} props.width - El ancho de la barra lateral
 * @param {Function} props.toggleSidebar - Maneja la reduccion de tamaño y cierre de la barra lateral
 * @param {Boolean} props.isMobile - Indica si se esta en una pantalla pequeña
 */

const SidebarFarmacia = ({ width, toggleSidebar, isMobile }) => {
  //Se busca si el entorno es el de pruebas
  const isPruebas = sessionStorage.getItem('appEnv') === 'testing';

  const links = [
    { path: "/home", icon: <HomeIcon />, text: "Inicio" },
    { path: "/farmacia", icon: <PrintIcon />, text: "Impresión de etiquetas" },
    { path: "/farmacia/reportes", icon: <SummarizeIcon />, text: "Reportes de etiquetas" },
    { path: "/farmacia/historial", icon: <ListAltIcon />, text: "Historial de etiquetas" },
  ];
  
  return (
    <div style={{ width: `${width}px`}}>
      {isMobile && (
        <Button aria-label="abrir barra lateral" onClick={toggleSidebar} startIcon={<MenuIcon />} variant='contained' size='small' style={{ backgroundColor: 'primary', color: 'primary.contrastText', }} />
      )}
      <Sidebar links={links} width={width} toggleSidebar={toggleSidebar} entorno={isPruebas}/>
    </div>
  );
}

export default SidebarFarmacia;