/*
    Archivo: VistaPrevia.jsx
    Descripcion: contiene la pantalla que muestra la vista previa de las etiquetas
    Autor:
    Fecha creacion: 18/12/2024
    Version: 1.0.2
*/

import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Paper, IconButton, Box, Typography, Button } from '@mui/material';
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

import { traerEtiqueta2 } from '../services/etiquetas';
import MedicalLabelPreview from '../components/previaEtiquetas';
import { generateDocLargeLabels, generateDocSmallLabels } from '../utils/pdfEtiqueta';
import { crearEtiquetas } from '../services/etiquetas';
import Notification from '../components/alert.jsx';

/**
 * Página de Vista Previa
 * Muestra la información que tendrian las etiquetas.
 * contiene un botón para generar el pdf con las etiquetas.
 *
 * @component
 * @returns {JSX.Element} - Renderiza la página de vista previa.
 */

const PantallaVistaPrevia = () => {

    const location = useLocation();
    const { state } = location;
    const navigate = useNavigate();

    const [med1, setMed1] = useState([]);
    const [med2, setMed2] = useState([]);

    const [notification, setNotification] = useState({
        open: false,
        message: '',
        severity: 'success'
    });

    /**
    * Maneja la traida de la informacion para generar las etiquetas.
    * Llama a la función `traerEtiqueta2` de los servicios que se conectan a la api si es necesario.
    * Si es necesario une los datos ingresados por el usuario y los traidos de la api para crear la etiqueta 1
    */
    useEffect(() => {
        if (state?.idReceta && state?.etiqueta2?.etiqueta2?.length > 0) {
            async function fetchData() {
                try {
                    const resultado = await traerEtiqueta2(state.idReceta, state.etiqueta2);
                    setMed2(resultado.data);
                } catch (error) {
                    if (import.meta.env.DEV) {
                        console.error(error);
                    }
                }
            }
            fetchData();
        }

        try {
            if (state?.medicamentos && state?.datosEt1) {
                const resultado = state.medicamentos.map(item => {
                    const matchingPreparacion = state.datosEt1.datos.find(prep => prep.id === item.IdDetalleRecetaMedica);
                    return {
                        ...item,
                        ...matchingPreparacion
                    };
                });

                setMed1(resultado);
            }
        } catch (error) {
            console.error("Error al procesar medicamentos:", error);
        }

    }, [state]);

    const handleBack = () => {
        navigate(-1);
    };

    const pdfEtiquetaGrande = async () => {
        try {
            const body = {
                ...state.etiqueta1,
                ...state.datosEt1
            };

            await crearEtiquetas(body);
            try {
                med1.forEach(obj1 => {
                    state.etiqueta1.etiqueta1.forEach(obj2 => {
                        if (obj1.id === obj2.id
                        ) {
                            obj1.cantidad = obj2.value;
                        }
                    });
                });

                const largeLabels = await generateDocLargeLabels(med1);
                const large = URL.createObjectURL(largeLabels);

                handlePdfClick(large);
                sessionStorage.removeItem('formData');
            } catch (error) {
                setNotification({
                    open: true,
                    message: 'Error al generar el PDF: ' + error.message,
                    severity: 'error'
                });
            }

        } catch (error) {
            if (import.meta.env.DEV) {
                console.error(error);
            }
        }

    };

    const pdfEtiquetaPequeña = async () => {
        try {
            await crearEtiquetas(state.etiqueta2);

            try {
                med2.forEach(obj1 => {
                    state.etiqueta2.etiqueta2.forEach(obj2 => {
                        if (obj1.IdDetalleRecetaMedica === obj2.id
                        ) {
                            obj1.cantidad = obj2.value;
                        }
                        obj1.Dosis = state.nuevasDosis[obj1.IdDetalleRecetaMedica] || obj1.Dosis;
                    });
                });
                const smallLabels = await generateDocSmallLabels(med2);
                const small = URL.createObjectURL(smallLabels);

                handlePdfClick(small);
            } catch (error) {
                console.log(error);
                setNotification({
                    open: true,
                    message: 'Error al generar el PDF: ' + error.message,
                    severity: 'error'
                });
            }

        } catch (error) {
            if (import.meta.env.DEV) {
                console.error(error);
            }
        }
    };

    const handlePdfClick = (url) => {
        const newWindow = window.open(url);
        if (newWindow) {
            newWindow.onload = () => {
                newWindow.print();
            };
        }
    }

    return (
        <Paper className="paper-default">
            <IconButton onClick={handleBack} sx={{ marginBottom: "1rem", alignSelf: 'flex-start' }} aria-label="boton-regresar">
                <ArrowBackIcon />
            </IconButton>
            <div style={{ marginBottom: '1rem', color: 'red', fontWeight: 'bold', textAlign: 'center' }}>
                Nota: La vista previa de las etiquetas no refleja el tamaño real de impresión.
            </div>
            {med1?.length === 0 && med2?.length === 0 && (
                <Typography variant="h6" color="textSecondary" align="center" sx={{ marginTop: 2 }}>
                    No hay datos disponibles.
                </Typography>
            )}
            {med1?.length > 0 ? (
                med1.map((medicamento) => (
                    <MedicalLabelPreview key={`med1-${medicamento.id}`} formData={medicamento} tipo="1" />
                )
                )) : (null)
            }
            {med2?.length > 0 ? (
                med2.map((med) => (
                    <MedicalLabelPreview key={`med2-${med.IdDetalleRecetaMedica}`} formData={med} />
                )
                )) : (null)
            }

            {med1?.length === 0 && med2?.length === 0 ? (
                null) : (
                <Box mt={2} display="flex" flexDirection="column" gap={2}>
                    {med1?.length > 0 && (
                        <Button
                            onClick={() => pdfEtiquetaGrande()}
                            variant="outlined"
                        >
                            Guardar etiqueta grande
                        </Button>
                    )}
                    {med2?.length > 0 && (
                        <Button
                            onClick={() => pdfEtiquetaPequeña()}
                            variant="outlined"
                        >
                            Guardar etiqueta normal
                        </Button>
                    )}
                </Box>
            )}

            <Notification
                open={notification.open}
                message={notification.message}
                severity={notification.severity}
                onClose={() => setNotification({ ...notification, open: false })}
            />

        </Paper>
    );
}

export default PantallaVistaPrevia;
