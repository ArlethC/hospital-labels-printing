/*
    Archivo: tableCitas.jsx
    Descripcion: contiene un componente con las citas medicas y quirúrgicas de un paciente 
    Autor:
    Fecha creacion: 13/12/2024
    Version: 1.0.0
*/

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogTitle, Slide, Paper, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

import { traerCitasMed } from '../services/etiquetas';
import FlexibleDataTable from '../components/table';

//Componente para implementar una animación de transición al mosntrar la ventana con las citas del paciente
const Transition = React.forwardRef(function Transition(props, ref) {
    return <Slide direction="down" ref={ref} {...props} />;
});

const citaMedColumns = [
    { id: 'fecha_cita', label: 'Fecha', },
    { id: 'especialidad', label: 'Especialidad', },
    { id: 'medico', label: 'Médico', }
];

const citaQuiColumns = [
    { id: 'fecha_cita', label: 'Fecha', },
    { id: 'ugc', label: 'Unidad de gestión clinica', },
    { id: 'medico', label: 'Médico', }
];

/**
 * Componente de ventana flotante
 * @param {Object} props - Propiedades del componente
 * @param {Boolean} props.open - Booleano para abrir la ventana flotante
 * @param {ref} props.dialogRef - componente del DOM para interactuar con la ventana flotante y se pueda cerrar al hacer clic el cualquier parte de la pantalla
 * @param {Function} props.onClose - Maneja el cierre de la ventana flotante
 * @param {Number} props.idReceta - El id de la receta para encontrar las citas del paciente
 */

const FloatingWindow = ({ open, onClose, dialogRef, idReceta }) => {
    //Variables para almacenar la información de las citas médicas y quirúrgicas
    const [citaMed, setCitaMed] = useState([]);
    const [citaQuirur, setCitaQuirur] = useState([]);


    useEffect(() => {
        if (!idReceta) return;

        async function fetchData() {
            try {
                const respuesta = await traerCitasMed(idReceta);

                setCitaMed(respuesta.data.Medicas);
                setCitaQuirur(respuesta.data.Quirurgicas);
            } catch (error) {
                if (import.meta.env.DEV) {
                    console.error(error);
                }
            }
        }
        fetchData();
    }, [idReceta]);

    const handleClose = () => {
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            TransitionComponent={Transition}
            disableRestoreFocus
            ref={dialogRef}
            sx={(theme) => ({
                position: 'fixed',
                top: '40%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '99%',
                maxWidth: '80%',
                [theme.breakpoints.up('sm')]: { width: '70%' },
                [theme.breakpoints.up('md')]: { width: '70%' },
            })}
        >
            <Paper elevation={3} sx={(theme) => ({
                padding: theme.spacing(1),
            })}>
                <DialogTitle>
                    <IconButton sx={(theme) => ({
                        position: 'absolute',
                        top: theme.spacing(1),
                        right: theme.spacing(1),
                    })} onClick={handleClose}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <h2>Citas Médicas</h2>
                    <FlexibleDataTable
                        data={citaMed}
                        columns={citaMedColumns}
                    />
                    <h2 style={{ marginTop: '0.5rem' }}>Citas Quirúrgicas</h2>
                    <FlexibleDataTable
                        data={citaQuirur}
                        columns={citaQuiColumns}
                    />
                </DialogContent>
            </Paper>
        </Dialog>
    );
};

export default FloatingWindow;