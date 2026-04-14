/*
    Archivo: TicketLab.jsx
    Descripcion: contiene la pantalla para mostrar la lista de pacientes
    Autor:
    Fecha creacion: 16/12/2024
    Version: 1.0.5
*/

import { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
} from '@mui/material';

import GenericFilterBox from '../components/searchBar';
import { traerPacientes, traerPacientesFiltrados, traerTicket } from '../services/ticketsLab';
import { validarFiltrosPacientes, aplicarFiltrosGenerico } from '../utils/validacion';
import Notification from '../components/alert.jsx';
import { traerUGCs } from '../services/etiquetas';
import FlexibleDataTable from '../components/table';

/**
 * Página de Tickets de pacientes
 * Muestra la información los pacientes.
 * genera un pdf con el ticket para un paciente.
 *
 * @component
 * @returns {JSX.Element} - Renderiza la página de Tickets de pacientes.
 */

const PacientesTable = () => {
  // Estados para manejo de paginación
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [selectPaciente, setSelectPaciente] = useState(null);
  const [pacientes, setPacientes] = useState({
    datos: [],
    paginacion: { total: 0 }
  });
  const [filtros, setFiltros] = useState(null);
  const [filters, setFilters] = useState([]);

  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  useEffect(() => {
    async function fetchData() {
      try {

        const ugcsDeDB = await traerUGCs();

        // Actualizar los filtros con las UGCs
        setFilters(createFilters(ugcsDeDB?.data || []));
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(error);
        }
      }
    }
    fetchData();
  }, []);

  const createFilters = (ugcsList) => [
    { name: 'ordenServicio', type: 'text', label: 'Número de pedido' },
    { name: 'CodExpediente', type: 'text', label: 'Expediente' },
    { name: 'NombrePaciente', type: 'text', label: 'Paciente' },
    { name: 'fechaCita', type: 'date', label: 'Fecha de ingreso' },
    { name: 'DoctorIngresa', type: 'text', label: 'Doctor ingresa' },
    {
      name: 'UGC',
      type: 'select',
      label: 'UGC',
      placeholder: 'Todas las UGC',
      options: ugcsList.length === 0
        ? [{ value: '', label: 'No se encontraron datos' }]
        : ugcsList.map((ugc) => ({
          value: ugc.codigo,
          label: ugc.Valor,
        })),
    },

  ];

  /**
   * Maneja la traida de la informacion de los pacientes.
   * Llama a la función `traerPacientesFiltrados` o `traerPacientes` de los servicios que se conectan a la api.
   * Funciona para paginación y para buscar usando filtros
  */
  const actualizarDatos = async (pagina, limite, filtrosActuales = null) => {
    try {
      setLoading(true);
      const parametros = `?pag=${pagina}&limit=${limite}`;

      let respuesta;
      if (filtrosActuales) {
        respuesta = await traerPacientesFiltrados(parametros, filtrosActuales);
      } else {
        respuesta = await traerPacientes(parametros);
      }

      setPacientes(respuesta.data);

    } catch (error) {
      if (import.meta.env.DEV) {
        console.error(error);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    actualizarDatos(1, 10);
  }, []);

  // Manejador de cambio de página
  const manejarCambioPag = async (event, newPage) => {
    await actualizarDatos(newPage + 1, rowsPerPage, filtros);
    setPage(newPage);
  };

  const aplicarFiltros = async (filtros) => {
    await aplicarFiltrosGenerico(
      filtros,
      validarFiltrosPacientes,
      actualizarDatos,
      rowsPerPage,
      setFiltros,
      setPage,
      setNotification);
  }

  const limpiarFiltros = async () => {
    if (!filtros ) return;
        setFiltros(null);
        await actualizarDatos(1, rowsPerPage);
        setPage(0);
  }

  // Función para manejar cambios en filas por página
  const manejarCambioFilasXPag = async (event) => {
    const newRowsPerPage = parseInt(event.target.value, 10);

    await actualizarDatos(1, newRowsPerPage, filtros);
    setPage(0);
    setRowsPerPage(newRowsPerPage);
  };

  /**
   * Maneja la traida desde la api del pdf con el ticket para el paciente.
   * Llama a la función `traerTicket` de los servicios que se conectan a la api.
  */
  const handleRowClick = async (paciente) => {
    setSelectPaciente(selectPaciente?.ordenServicio === paciente.ordenServicio ? null : paciente);

    if (!paciente.ordenServicio) {
      return;
    }

    try {
      const response = await traerTicket(paciente.ordenServicio);

      if (response.status === 204) {
        setNotification({
          open: true,
          message: 'No existen datos para el paciente seleccionado',
          severity: 'info'
        });
      } else {
        const blob = new Blob([response.data], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const newWindow = window.open(url);
        if (newWindow) {
            newWindow.onload = () => {
                newWindow.print();
            };
        }
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error(error);
      }
    }
  };

  const pacientesColums = [
    { id: 'ordenServicio', label: 'Número de pedido', },
    { id: 'CodExpediente', label: 'Expendiente', },
    { id: 'NombrePaciente', label: 'Paciente', },
    { id: 'fechaCita', label: 'Fecha de ingreso', },
    { id: 'DoctorIngresa', label: 'Doctor ingresa', },
    { id: 'UGC', label: 'Unidad de gestión clínica', },
  ];

  return (
    <Paper className="paper-default">
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({ ...notification, open: false })}
      />
      <Typography variant="h4" gutterBottom style={{ paddingTop: '1rem', alignSelf: 'flex-start' }}>
        Imprimir etiqueta de paciente
      </Typography>
      <GenericFilterBox
        filtersConfig={filters}
        dateRangeFilter={false}
        permissionCheckbox={false}
        userHasPermission={false}
        onSearch={aplicarFiltros}
        onClear={limpiarFiltros}
      />
      <FlexibleDataTable
        data={pacientes.datos}
        columns={pacientesColums}
        onRowClick={handleRowClick}
        paginacion={true}
        onChangePag={manejarCambioPag}
        onChangeRow={manejarCambioFilasXPag}
        page={page}
        rowsPerPage={rowsPerPage}
        total={pacientes?.paginacion?.total ?? 0}
        loading={loading}
      />
    </Paper>
  );
};

export default PacientesTable;