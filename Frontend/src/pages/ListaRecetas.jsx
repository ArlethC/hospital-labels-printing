/*
    Archivo: ListaRecetas.jsx
    Descripcion: contiene la pantalla para que el usuario mire, busque recetas ademas de ver los medicamentos y la cita del paciente de la receta 
    Autor:
    Fecha creacion: 9/12/2024
    Version: 2.0.5
*/

import { Paper, Typography } from '@mui/material';
import { useState, useEffect } from 'react';

import GenericFilterBox from '../components/searchBar';
import RecetasTable from '../components/tableRecetas';
import { traerRecetas, traerUGCs, traerModulos, traerRecetasFiltradas, traerEstados } from '../services/etiquetas';
import { validarFiltros, aplicarFiltrosGenerico } from '../utils/validacion';
import Notification from '../components/alert.jsx';

/**
 * Página de Lista de recetas
 * Muestra una lista de recetas y sus detalles.
 * @component
 * @returns {JSX.Element} - Renderiza la página la lista de recetas.
 */

const Recetas = () => {
    //Estados para manejar la paginacion
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [recetas, setRecetas] = useState({});
    const [loading, setLoading] = useState(true);

    const [ugcsData, setUgcsData] = useState([]);
    const [modulosData, setModulosData] = useState([]);
    const [estadosData, setEstadosData] = useState([]);
    const [filtersLoaded, setFiltersLoaded] = useState(false);

    //Estado para guardar los filtros para ser usados en la paginación
    const [datosFiltros, setDatosFiltros] = useState(null);

    //Estado para manejar los permisos del usuario
    const [permiso, setPermiso] = useState(false);

    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    /**
     * Maneja la llamada a la api para retornar los datos.
     * Sirve para la paginación y búsqueda con filtros .
    */
    const actualizarDatos = async (pagina, limite, filtrosActuales = null) => {
        try {
            setLoading(true);
            const parametros = `?pag=${pagina}&limit=${limite}&more=${sessionStorage.more}`;

            let respuesta;
            if (filtrosActuales) {
                respuesta = await traerRecetasFiltradas(parametros, filtrosActuales);
            } else {
                respuesta = await traerRecetas(parametros);
            }
            
            setRecetas(respuesta.data);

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
        const rol = sessionStorage.getItem("role");

        if (rol.includes(1)) {
            setPermiso(true);
        }
    }, []);

    const cargarDatosFiltros = async () => {
        if (filtersLoaded) return; // Evita llamadas repetidas
    
        try {
            setLoading(true);
            const [ugcsResponse, modulosResponse, estadosResponse] = await Promise.all([
                traerUGCs(),
                traerModulos(),
                traerEstados()
            ]);
    
            setUgcsData(ugcsResponse?.data || []);
            setModulosData(modulosResponse?.data || []);
            setEstadosData(estadosResponse?.data || []);
            setFiltersLoaded(true);
        } catch (error) {
            if (import.meta.env.DEV) {
                console.error(error);
            }
        } finally {
            setLoading(false);
        }
    };

    // Función para construir los filtros
    const createFilters = () => [
        { name: 'id', type: 'number', label: 'Número receta' },
        { name: 'expediente', type: 'text', label: 'Expediente' },
        { name: 'paciente', type: 'text', label: 'Paciente' },
        {
            name: 'estado',
            type: 'select',
            label: 'Estado',
            placeholder: 'Estado',
            options: estadosData.map((estado) => ({
                    value: estado.estado,
                    label: estado.estado,
                })),
        },
        { name: 'medico', type: 'text', label: 'Médico' },
        { name: 'fecha_receta', type: 'date', label: 'Fecha receta' },
        { name: 'hora', type: 'time', label: 'Hora receta' },
        { name: 'fecha_atendido', type: 'date', label: 'Fecha atendido' },
        {
            name: 'ugc',
            type: 'select',
            label: 'UGC',
            placeholder: 'Todas las UGC',
            options: ugcsData.map((ugc) => ({
                    value: ugc.codigo,
                    label: ugc.valor,
                })),
        },
        { name: 'usuario_atiende', type: 'text', label: 'Usuario atiende' },
        { name: 'usuario_aprueba', type: 'text', label: 'Usuario aprueba' },
        {
            name: 'modulo',
            type: 'select',
            label: 'Módulo',
            placeholder: 'Módulo',
            options: modulosData.map((modulo) => ({
                    value: modulo.modulo,
                    label: modulo.modulo,
                })),
        }
    ];
    
    // Cargar filtros solo cuando se interactúe con ellos
    const handleOpenFilters = () => {
        if (!filtersLoaded) {
            cargarDatosFiltros();
        }
    };

    // Función para manejar cambio de página
    const manejarCambioPag = async (event, newPage) => {
        await actualizarDatos(newPage + 1, rowsPerPage, datosFiltros);
        setPage(newPage);
    };

    // Función para manejar cambios en filas por página
    const manejarCambioFilasXPag = async (event) => {
        const newRowsPerPage = parseInt(event.target.value, 10);
        await actualizarDatos(1, newRowsPerPage, datosFiltros);
        setPage(0);
        setRowsPerPage(newRowsPerPage);
    };

    //Función para aplicar filtros a las recetas
    const aplicarFiltros = async (filtros) => {
        sessionStorage.setItem('more', filtros.permissionEnabled);
        const verificarStorage = true;
        await aplicarFiltrosGenerico(
            filtros,
            validarFiltros,
            actualizarDatos,
            rowsPerPage,
            setDatosFiltros,
            setPage,
            setNotification,
            verificarStorage);
    };

    const limpiarFiltros = async () => {
        if (sessionStorage.getItem('more') !== 'false'){
            sessionStorage.removeItem('more');
        }
        setDatosFiltros(null);
        await actualizarDatos(1, rowsPerPage);
        setPage(0);
    };

    return (
        <Paper className="paper-default">
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={() => setNotification({ ...notification, open: false })}
            />
            <Typography variant="h4" gutterBottom style={{ paddingTop: '1rem', alignSelf: 'flex-start' }}>
                Impresión de etiquetas
            </Typography>
            <GenericFilterBox
                filtersConfig={createFilters()}
                dateRangeFilter={true}
                permissionCheckbox={true}
                userHasPermission={permiso}
                onSearch={aplicarFiltros}
                onClear={limpiarFiltros}
                onOpen={handleOpenFilters} 
            />
            <RecetasTable
                recetas={recetas}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={manejarCambioPag}
                onRowsPerPageChange={manejarCambioFilasXPag}
                cargando={loading}
            />
        </Paper>
    );
};

export default Recetas;
