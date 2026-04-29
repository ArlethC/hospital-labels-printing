/*
    Archivo: Reporte2.jsx
    Descripcion: contiene la pantalla para mostrar el reporte de las etiquetas de tipo 2
    Autor:
    Fecha creacion: 16/12/2024
    Version: 1.0.0
*/

import { useState, useEffect } from 'react';
import {
  Paper, IconButton
} from '@mui/material';
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";

import { traerReporte2, traerReporte2Filtrado } from '../services/etiquetas';
import { validarReporte, aplicarFiltrosGenerico } from '../utils/validacion';
import GenericFilterBox from '../components/searchBar';
import Notification from '../components/alert.jsx';
import FlexibleDataTable from '../components/table';

/**
 * Página de Reporte de etiquetas tipo 2
 * Muestra la información las etiquetas de tipo 2 generadas durante el día.
 *
 * @component
 * @returns {JSX.Element} - Renderiza la página de Reporte de etiquetas tipo 2.
 */

const Reporte2 = () => {
  //Variables para la paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [reporte, setReporte] = useState({
    datos: [],
    paginacion: {}
  });

  const [filtros, setFiltros] = useState(null);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  const [loading, setLoading] = useState(true);

  /**
       * Maneja la llamada a la api para retornar los datos.
       * Sirve para la paginación y búsqueda con filtros .
      */
  const actualizarDatos = async (pagina, limite, filtrosActuales = null) => {
    try {
      setLoading(true);
      const parametros = `?pag=${pagina}&limit=${limite}`;
      let respuesta;
      if (filtrosActuales) {
        respuesta = await traerReporte2Filtrado(parametros, filtrosActuales);
      } else {
        respuesta = await traerReporte2(parametros);
      }

      setReporte(respuesta.data);

    } catch (error) {
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    actualizarDatos(1, rowsPerPage);
  }, []);

  // Manejador de cambio de página
  const manejarCambioPag = async (event, newPage) => {
    await actualizarDatos(newPage + 1, rowsPerPage, filtros);
    setPage(newPage);
  };

  // Manejador de cambio de filas por página
  const manejarCambioFilasXPag = async (event) => {
    const newRowsPerPage = parseInt(event.target.value, 10);
    await actualizarDatos(1, newRowsPerPage, filtros);
    setPage(0);
    setRowsPerPage(newRowsPerPage);
  };

  const aplicarFiltros = async (filtros) => {
    await aplicarFiltrosGenerico(
          filtros,
          validarReporte,
          actualizarDatos,
          rowsPerPage,
          setFiltros,
          setPage,
          setNotification);
  };

  const limpiarFiltros = async () => {
    if (!filtros ) return;
        setFiltros(null);
        await actualizarDatos(1, rowsPerPage);
        setPage(0);
  };

  const filtrosBox = [
    { name: 'id', type: 'number', label: 'Número receta' },
    { name: 'paciente', type: 'text', label: 'Paciente' },
    { name: 'expediente', type: 'text', label: 'Expediente' },
  ];

  const reporteColums = [
    { id: 'id', label: 'Número receta', },
    { id: 'paciente', label: 'Paciente', },
    { id: 'expediente', label: 'Expediente', },
    { id: 'descripcion', label: 'Medicamento', },
    { id: 'cantidad_etiquetas', label: 'Cantidad de etiquetas', },
  ];

  const navigate = useNavigate();

  const handleBackClick = () => {
    navigate("/farmacia/reportes");
  };

  return (
    <Paper className="paper-default">
      <IconButton aria-label="regresar" onClick={handleBackClick} sx={{ paddingTop: "0.5rem", alignSelf: 'flex-start' }}>
        <ArrowBackIcon />
      </IconButton>
      <h2 style={{ marginBottom: "1rem", alignSelf: 'flex-start' }}>Reporte de etiquetas normales</h2>
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({ ...notification, open: false })}
      />
      <GenericFilterBox
        filtersConfig={filtrosBox}
        dateRangeFilter={false}
        permissionCheckbox={false}
        userHasPermission={false}
        onSearch={aplicarFiltros}
        onClear={limpiarFiltros}
      />
      <FlexibleDataTable
        data={reporte.datos}
        columns={reporteColums}
        paginacion={true}
        onChangePag={manejarCambioPag}
        onChangeRow={manejarCambioFilasXPag}
        page={page}
        rowsPerPage={rowsPerPage}
        total={reporte?.paginacion?.total ?? 0}
        loading={loading}
      />
    </Paper>
  );
};

export default Reporte2;