/*
    Archivo: Historial.jsx
    Descripcion: contiene la pantalla del historial de etiquetas impresas
    Autor:
    Fecha creacion: 15/12/2024
    Version: 1.0.1
*/

import { useState, useEffect } from 'react';
import {
    Paper,
    Typography,
} from '@mui/material';

import GenericFilterBox from '../components/searchBar';
import { traerHistorial, filtrarHistorial } from '../services/etiquetas';
import { aplicarFiltrosGenerico, validarFiltrosHistorial } from '../utils/validacion';
import Notification from '../components/alert.jsx';
import FlexibleDataTable from '../components/table';

/**
 * Página de Historial
 * Muestra la información de todas las etiquetas que han sido impresas.
 * @component 
 * @returns {JSX.Element} - Renderiza la página de Historial.
 */

const Historial = () => {
    //Variables para la paginación
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const [bitacora, setBitacora] = useState({
        datos: [],
        paginacion: { total: 0 }
    });

    const [filtros, setFiltros] = useState(null);
    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success'
    });
    const [loading, setLoading] = useState(true);

    const filtrosBox = [
        { name: 'usuarioCreacion', type: 'text', label: 'Usuario' },
        { name: 'equipo', type: 'text', label: 'Equipo' },
        { name: 'fechaCreacion', type: 'date', label: 'Fecha' },
        { name: 'idReceta', type: 'number', label: 'Número de receta' },
    ];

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
                respuesta = await filtrarHistorial(parametros, filtrosActuales);
            } else {
                respuesta = await traerHistorial(parametros);
            }

            setBitacora(respuesta.data);
            console.log('llamada historial')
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
            validarFiltrosHistorial,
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
    };

    const bitacoraColums = [
        { id: 'usuarioCreacion', label: 'Usuario', },
        { id: 'equipo', label: 'Equipo', },
        { id: 'fechaCreacion', label: 'Fecha', },
        { id: 'descripcion', label: 'Descripción', },
    ];

    return (
        <Paper className="paper-default">
            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={() => setNotification({ ...notification, open: false })}
            />
            <Typography variant="h4" gutterBottom sx={{ alignSelf: 'flex-start', paddingTop: "0.5rem" }}
                style={{ color: 'black' }}>
                Historial de impresión de etiquetas
            </Typography>
            {/* Componente para crear la caja de filtros */}
            <GenericFilterBox
                filtersConfig={filtrosBox}
                dateRangeFilter={false}
                permissionCheckbox={false}
                userHasPermission={false}
                onSearch={aplicarFiltros}
                onClear={limpiarFiltros}
                sx={{
                    '@media (max-width: 600px)': {
                        fontSize: '0.75rem',
                        '& th, & td': { padding: '4px 8px' },
                    },
                }}
            />
            <FlexibleDataTable
                data={bitacora.datos}
                columns={bitacoraColums}
                paginacion={true}
                onChangePag={manejarCambioPag}
                onChangeRow={manejarCambioFilasXPag}
                page={page}
                rowsPerPage={rowsPerPage}
                total={bitacora?.paginacion?.total ?? 0}
                loading={loading}
            />
        </Paper>
    );
};

export default Historial;