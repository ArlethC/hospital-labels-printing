/*
    Archivo: PantallaFormulario.jsx
    Descripcion: contiene la pantalla para mostrar todos los formularios para la etiqueta 1
    Autor:
    Fecha creacion: 17/12/2024
    Version: 1.0.2
*/

import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Divider,
  Typography,
  Paper,
  Snackbar,
  Alert,
  IconButton
} from '@mui/material';
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useLocation, useNavigate } from 'react-router-dom';

import MedicationForm from '../components/FormularioEtiqueta';
import { traerEtiqueta1 } from '../services/etiquetas';

/**
 * Página Formulario
 * Muestra los formularios para ingresar la información para generar las etiquetas de tipo 1.
 *
 * @component
 * @returns {JSX.Element} - Renderiza la página de Formularios.
 */

const ListaMedicamentos = () => {
  const [medicamentos, setMedicamentos] = useState({});

  const [formData, setFormData] = useState({});

  //Variables para mostrar los mensajes de error
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('success');

  const location = useLocation();

  //Para obtener los datos que provienen del componente tabla medicamentos
  const { state } = location;
  const navigate = useNavigate();

  /**
   * Maneja la obtención de los datos de la api.
   * Llama a la función `traerEtiqueta1` de los services que llaman a la api.
  */
  useEffect(() => {
    async function fetchData() {
      try {
        if (state?.idReceta && state?.initialmedicamentos) {
          const resultado = await traerEtiqueta1(state.idReceta, state.initialmedicamentos);
          setMedicamentos(resultado.data);
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(error);
        }
      }
    }
    fetchData();
  }, [state]);

  const handleBack = () => {
    navigate(-1);
  };

  /**
 * Maneja el cambio de los datos en cada formulario.
 */
  const handleFormChange = useCallback((id, data) => {
    setFormData((prev) => {
      if (JSON.stringify(prev[id]) === JSON.stringify(data)) return prev; // Evita actualizaciones innecesarias
      return { ...prev, [id]: data };
    });
  }, []);

  /**
   * Maneja la validacion de los datos ingresados de todos los formulario.
   * Si todo sale bien navega a la siguiente pantalla.
  */
  const handleSubmit = useCallback(() => {
    const storedData = JSON.parse(sessionStorage.getItem('formData')) || {};

    //Unir los datos almacenados en sessionStorage con los ingresados por el usuario en el formulario
    const mergedData = medicamentos.reduce((acc, medicamento) => {
      const { IdDetalleRecetaMedica } = medicamento;

      if (storedData[IdDetalleRecetaMedica]) {
        acc[IdDetalleRecetaMedica] = {
          ...storedData[IdDetalleRecetaMedica],
        };
      }

      if (formData[IdDetalleRecetaMedica]) {
        acc[IdDetalleRecetaMedica] = {
          ...acc[IdDetalleRecetaMedica],
          ...formData[IdDetalleRecetaMedica],
        };
      }
      return acc;
    }, {});


    if (Object.keys(mergedData).length === 0) {
      setSnackbarMessage('Por favor complete todos los campos');
      setSnackbarSeverity('error');
      setOpenSnackbar(true);
      return;
    }

    //Validar que cada dato sea del tipo de dato correcto
    const invalidEntries = Object.entries(mergedData).filter(([_id, datos]) => {
      const dosisPrep = Number(datos.dosisPrep);
      return (
        !datos.preparacion ||
        !datos.dosisPrep ||
        !datos.estabilidad.value ||
        isNaN(dosisPrep) ||
        dosisPrep <= 0
      );
    });

    if (invalidEntries.length > 0) {
      setSnackbarMessage(
        invalidEntries.some(([_, datos]) => !datos.preparacion || !datos.estabilidad?.value)
          ? 'Por favor complete todos los campos requeridos'
          : 'La dosis preparada debe ser un número mayor que 0'
      );
      setSnackbarSeverity('error');
      setOpenSnackbar(true);
      return;
    }

    const datosFinales = {
      datos: Object.entries(mergedData).map(([id, datos]) => ({
        id: parseInt(id),
        preparacion: datos.preparacion,
        dosisPrep: parseInt(datos.dosisPrep),
        estabilidad: datos.estabilidad,
      })),
    };

    const etiqueta2 = state.datosetiqueta2 || [];

    const nuevo = {
      "etiqueta2": etiqueta2.filter((item) => item.value !== '')
    };

    // Guarda los datos combinados en sessionStorage
    sessionStorage.setItem('formData', JSON.stringify(mergedData));

    navigate('/farmacia/vistaPrevia', { state: { idReceta: state.idReceta, etiqueta1: state.initialmedicamentos, etiqueta2: nuevo, medicamentos: medicamentos, datosEt1: datosFinales, nuevasDosis: state.nuevasDosis, } });
  }, [formData, state, medicamentos, navigate]);

  return (
    <Paper className="paper-default">
      <IconButton aria-label="regresar" onClick={handleBack} sx={{ paddingTop: "0.5rem", alignSelf: 'flex-start' }}>
        <ArrowBackIcon />
      </IconButton>
      <Typography variant="h4" sx={{ paddingBottom: "1rem", alignSelf: 'flex-start' }} >Formulario de medicamentos</Typography>
      {medicamentos?.length > 0 ? (
        <>
          {medicamentos.map((medicamento) => (
            <Box key={medicamento.IdDetalleRecetaMedica} sx={{ width: '90%' }}>
              <MedicationForm
                paciente={medicamento.Paciente}
                expediente={medicamento.Expediente}
                sala={medicamento.Sala}
                medicamento={medicamento.medicamento}
                dosis={medicamento.Dosis}
                medico={medicamento.Medico}
                medicamentoId={medicamento.IdDetalleRecetaMedica}
                onChange={(datos) =>
                  handleFormChange(medicamento.IdDetalleRecetaMedica, datos)
                }
              />
              <Divider sx={{ my: 2 }} />
            </Box>
          ))}
          <Box
            display="flex"
            justifyContent="center"
            sx={{ marginTop: 2 }}
            width="100%"
          >
            <Button variant="contained" onClick={handleSubmit} sx={{ backgroundColor: 'primary', color: 'primary.contrastText' }}>
              Vista previa
            </Button>
          </Box>
        </>
      ) : (
        <Typography>No hay datos disponibles</Typography>
      )}
      {openSnackbar && (
        <Snackbar
          open={openSnackbar}
          autoHideDuration={6000}
          onClose={() => setOpenSnackbar(false)}
        >
          <Alert
            onClose={() => setOpenSnackbar(false)}
            severity={snackbarSeverity}
            sx={{ width: '100%' }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      )}
    </Paper>
  );
};

export default ListaMedicamentos;