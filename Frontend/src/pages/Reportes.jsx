/*
    Archivo: Reportes.jsx
    Descripcion: contiene un la pantalla principal para mostrar los reportes
    Autor:
    Fecha creacion: 15/12/2024
    Version: 1.0.3
*/

import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Button,
  ListItemText,
  List,
  Box,
  Paper,
  CircularProgress
} from '@mui/material';
import ListItem from '@mui/material/ListItem';
import { useNavigate } from 'react-router-dom';

import { traerSalas, traerReporte1 } from '../services/etiquetas';
import Notification from '../components/alert.jsx';

/**
 * Página de Reportes
 * Muestra la información de las areas y sus salas para generar el reporte de las etiquetas de tipo 1.
 * Muestra un boton para navegar a la pantalla de Reporte2.
 *
 * @component
 * @returns {JSX.Element} - Renderiza la página de Reportes.
 */

const ReportesEtiquetas = () => {
  const [salas, setSalas] = useState([]);

  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  /**
   * Maneja la traida de la informacion de las salas.
   * Llama a la función `traerAreas` de los servicios que se conectan a la api.
  */
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const resultado = await traerSalas();

        setSalas(resultado.data);

      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(error);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  /**
   * Maneja la traida del reporte segun la sala seleccionada.
   * Llama a la función `traerReporte1` de los servicios que se conectan a la api.
  */
  const handleRoomSelection = async (room) => {
    if (typeof room.id_sala !== 'number') {
      return;
    }

    try {
      const response = await traerReporte1(room.id_sala);

      if (response.status === 204) {
        setNotification({
          open: true,
          message: `No existen datos para generar el reporte en la sala ${room.nombre_sala}`,
          severity: 'info'
        });
      } else {
        const blob = new Blob([response.data], { type: 'application/pdf' });

        const url = URL.createObjectURL(blob);
        window.open(url);

      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error(error);
      }
    }
  };

  const handleReporte2 = () => {
    // Navega a la página para ver el reporte de las etiquetas de tipo 2
    navigate(`/farmacia/reporte2`);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Paper className="paper-default">
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({ ...notification, open: false })}
      />
      <Typography variant="h4" gutterBottom >
        Reportes de etiquetas
      </Typography>
      <Container
        maxWidth="md"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 4
        }}
      >
        <Box sx={{ flex: 1, marginRight: 4 }}>
          <Typography variant="h6" gutterBottom>
            Reporte de las etiquetas normales
          </Typography>
          <Typography variant="body1">
            Reporte de las etiquetas normales generadas a todos los medicamentos durante el día
          </Typography>
        </Box>
        <Box>
          <Button
            variant="contained"
            sx={{ backgroundColor: 'primary', color: 'primary.contrastText', }}
            onClick={handleReporte2}
          >
            Ver Reporte
          </Button>
        </Box>
      </Container>
      <Container
        maxWidth="md"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          padding: 4
        }}
      >
        <Typography variant="h6" gutterBottom>
          Reporte de las etiquetas generadas para mezclas intravenosas
        </Typography>
        <Typography variant="body1" sx={{ mb: 2 }}>
          Selecciona una sala para ver el reporte
        </Typography>

        <List component="nav" sx={{ width: '100%', bgcolor: 'background.paper' }}>
          {salas.length === 0 ? (
            <ListItem>
              <ListItemText primary="No se encontraron áreas disponibles." sx={{ textAlign: 'center', color: 'gray' }} />
            </ListItem>
          ) : (
            salas.map((area) => (
              <React.Fragment key={area.id_sala}>
                <ListItem
                  onClick={() => handleRoomSelection(area)}
                  sx={{
                    border: '1px solid #ddd',
                    borderRadius: 1,
                    mb: 1,
                  }}
                >
                  <ListItemText primary={area.nombre_sala} />
                </ListItem>

              </React.Fragment>
            )))}
        </List>
      </Container>
    </Paper>
  );
};

export default ReportesEtiquetas;