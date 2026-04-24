/*
    Archivo: FormularioEtiqueta.jsx
    Descripcion: contiene un componente para mostrar el formulario para ingresar los datos para la etiqueta 2 para un medicamento
    Autor:
    Fecha creacion: 17/12/2024
    Version: 1.0.1
*/

import { useState, useEffect, memo } from 'react';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Select,
} from '@mui/material';

import { obtenerEstabilidad } from '../services/etiquetas';


/**
 * Componente de formulario
 * @param {Object} props - Propiedades del componente
 * @param {String} props.paciente - Nombre del paciente
 * @param {String} props.expediente - Expediente del paciente 
 * @param {String} props.sala - Nombre de la sala 
 * @param {String} props.medicamento - Nombre del medicamento
 * @param {String} props.dosis - dosis prescrita por el médico 
 * @param {Number} props.medicamentoId - Id del medicamento
 * @param {Function} props.onClose - Maneja el ingreso de los nuevos datos en el formulario
 * @throws errores en la validación de datos como que las dosis_preparadas sean un número menor o igual a cero

 */

const MedicationForm = memo(function MedicationForm({
  paciente,
  expediente,
  sala,
  medicamento,
  dosis,
  medico,
  medicamentoId,
  onChange
}) {
  //datos previamente ingresados en los formularios
  const storedData = JSON.parse(sessionStorage.getItem('formData')) || {};

  //De los datos almacenados se buscan los que coinciden con el id del medicamento actual si es que existe
  const datosIniciales = storedData[`${medicamentoId}`] || {};

  const [datos, setDatos] = useState({
    preparacion: datosIniciales.preparacion || '',
    dosis_prep: datosIniciales.dosis_prep || 1,
    estabilidad: datosIniciales.estabilidad || '',
    id: medicamentoId || '',
  });
  const [estabilidad, setEstabilidad] = useState([]);

  //Variables para almacenar el error y mensaje de error que puede exitir al ingresar los datos en el formulario
  const [error, setError] = useState({
    dosis_prep: false
  });
  const [errorMessage, setErrorMessage] = useState({
    dosis_prep: ''
  });

  //Funcion para obtener la lista de estabilidad 
  useEffect(() => {
    async function fetchData() {
      try {
        const resultado = await obtenerEstabilidad();
        setEstabilidad(resultado.data);

        if (!datosIniciales.estabilidad && resultado.data?.length > 0) {
          setDatos(prevDatos => ({
            ...prevDatos,
            estabilidad: {
              value: resultado.data[0].value,
              label: resultado.data[0].label
            }
          }));
        };

      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(error);
        }
      }
    }

    fetchData();
  }, [datosIniciales.estabilidad]);


  //Función válida los datos ingresados por el usuario
  const handleDatos = (event) => {
    const { name, value } = event.target;

    if (name === 'dosis_prep') {
      // Validar que sea un número y mayor que 0
      const numericValue = Number(value);
      if (value !== '' && (isNaN(numericValue) || numericValue < 1)) {
        setError(prev => ({ ...prev, dosis_prep: true }));
        setErrorMessage(prev => ({
          ...prev,
          dosis_prep: 'Ingrese un número mayor que 0'
        }));
        return;
      } else {
        setError(prev => ({ ...prev, dosis_prep: false }));
        setErrorMessage(prev => ({ ...prev, dosis_prep: '' }));
      }
    }

    let newDatos = {};
    if (name === 'estabilidad') {
      const selectedOption = estabilidad.find(option => option.value === value);
      newDatos = {
        ...datos,
        [name]: {
          value: value,
          label: selectedOption ? selectedOption.label : ''
        }
      };
    } else {
      newDatos = {
        ...datos,
        [name]: value
      }
    }
    setDatos(newDatos);
    if (onChange) {
      onChange(newDatos);
    }
  };

  return (
    <Box
      component="form"
      sx={(theme) => ({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 2,
        p: 2,
        width: '100%',
        boxShadow: 5,
        [theme.breakpoints.down('sm')]: {
          gap: 1,
        },
      })}
    >
      <Box className="container-form">
        <Typography sx={{ minWidth: '2rem' }}>Paciente:</Typography>
        <TextField
          value={paciente}
          size="small"
          slotProps={{
            input: { readOnly: true },
            inputLabel: { shrink: true }
          }}
          fullWidth
          sx={{
            backgroundColor: '#f5f5f5',
          }}
          id={paciente}
        />
      </Box>
      <Box className="container-form">
        <Typography sx={{ minWidth: '2rem' }}>Médico:</Typography>
        <TextField
          value={medico}
          size="small"
          slotProps={{
            input: { readOnly: true },
            inputLabel: { shrink: true }
          }}
          fullWidth
          sx={{
            backgroundColor: '#f5f5f5',
          }}
          id={medico}
        />
      </Box>
      <Box className="container-form" >
        <Typography sx={{ minWidth: '5rem' }}>Expediente:</Typography>
        <TextField
          value={expediente}
          size="small"
          slotProps={{
            input: { readOnly: true },
            inputLabel: { shrink: true }
          }}
          fullWidth
          id={expediente}
          sx={{
            backgroundColor: '#f5f5f5',
          }}
        />
        <Typography sx={{ minWidth: '2rem' }}>Sala:</Typography>
        <TextField
          value={sala ?? ""}
          size="small"
          slotProps={{
            input: { readOnly: true },
            inputLabel: { shrink: true }
          }}
          fullWidth
          sx={{
            backgroundColor: '#f5f5f5',
          }}
          id={sala ?? ""}
        />
      </Box>
      <Box className="container-form">
        <Typography sx={{ minWidth: '6rem' }}>Medicamento:</Typography>
        <TextField
          value={medicamento}
          size="small"
          slotProps={{
            input: { readOnly: true }
          }}
          fullWidth
          sx={{
            backgroundColor: '#f5f5f5',
          }}
          id={medicamento}
        />
        <Typography sx={{ minWidth: '2rem' }}>Dosis:</Typography>
        <TextField
          value={dosis}
          size="small"
          slotProps={{
            input: { readOnly: true },
            inputLabel: { shrink: true }
          }}
          fullWidth
          sx={{
            backgroundColor: '#f5f5f5',
          }}
          id={dosis}
        />
      </Box>
      <Box className="container-form">
        <Typography sx={{ minWidth: '3rem' }}>Especificación o preparación:</Typography>
        <TextField
          name="preparacion"
          value={datos.preparacion}
          size="small"
          multiline
          maxRows={2}
          onChange={handleDatos}
          fullWidth
          id={datos.preparacion}
          inputProps={{
            maxLength: 200
          }}
        />
      </Box>
      <Box className="container-form" sx={{ width: '20%' }}>
        <Typography sx={{ minWidth: '2rem' }}>Dosis Preparadas:</Typography>
        <TextField
          name="dosis_prep"
          value={datos.dosis_prep}
          onChange={handleDatos}
          size="small"
          type="number"
          helperText={errorMessage.dosis_prep}
          error={error.dosis_prep}
          slotProps={{
            inputProps: { min: 1 }
          }}
          fullWidth
          required
          id={datos.dosis_prep}
        />
      </Box>
      <Box className="container-form">
        <Typography sx={{ minWidth: '2rem' }}>Usar antes de:</Typography>
        <Select
          name="estabilidad"
          value={datos.estabilidad && estabilidad.some((option) => option.value === datos.estabilidad.value)
            ? datos.estabilidad.value
            : ''}
          onChange={handleDatos}
          variant="outlined"
          displayEmpty
          size="small"
        >
          <MenuItem value="">{'Estabilidad'}</MenuItem>
          {estabilidad.length > 0 ? (
            estabilidad.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>Cargando opciones...</MenuItem>
          )}
        </Select>
      </Box>
    </Box>
  );
});

export default MedicationForm;