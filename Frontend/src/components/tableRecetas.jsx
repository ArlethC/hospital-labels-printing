/*
    Archivo: tableRecetas.jsx
    Descripcion: contiene un componente para la lista de recetas
    Autor:
    Fecha creacion: 12/12/2024
    Version: 1.0.3
*/
import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  TablePagination,
  CircularProgress
} from '@mui/material';

import TablaMedicamentos from '../components/tableMedicamentos'

const RecetasTable = ({ recetas, page, rowsPerPage, onPageChange, onRowsPerPageChange, cargando }) => {
  // Estados para manejo  selección
  const [selectedreceta, setSelectedreceta] = useState(null);

  // Función para manejar clic en fila
  const handleRowClick = (receta) => {
    setSelectedreceta(selectedreceta?.id === receta.id ? null : receta);
  };

  return (
    <Paper className='compact-table' elevation={6}>
      <TableContainer className='compact-table-container' sx={{
        '& *': {
          scrollBehavior: 'auto !important',
          overflowAnchor: 'none !important'
        }
      }}>
        <Table>
          <TableHead >
            <TableRow className='compact-table-row'>
              <TableCell>Número receta</TableCell>
              <TableCell>Expendiente</TableCell>
              <TableCell>Paciente</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Médico</TableCell>
              <TableCell>Fecha receta</TableCell>
              <TableCell>Hora receta</TableCell>
              <TableCell>Fecha atendido</TableCell>
              <TableCell>Unidad de gestión clínica</TableCell>
              <TableCell>Usuario atiende</TableCell>
              <TableCell>Usuario aprueba</TableCell>
              <TableCell>Módulo</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cargando ? (
              <TableRow>
                <TableCell colSpan={12} align="center" style={{ height: '400px' }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) :
              recetas?.datos?.length > 0 ? (
                recetas.datos.map((receta) => (
                  <React.Fragment key={receta.id}>
                    <TableRow className='compact-table-row'
                      hover
                      onClick={() => handleRowClick(receta)}
                      sx={{
                        cursor: 'pointer',
                        backgroundColor: selectedreceta?.Id === receta.Id
                          ? '#f0f0f0'
                          : 'inherit'
                      }}
                    >
                      <TableCell>{receta.id}</TableCell>
                      <TableCell>{receta.expediente}</TableCell>
                      <TableCell>{receta.paciente}</TableCell>
                      <TableCell>{receta.estado}</TableCell>
                      <TableCell>{receta.medico}</TableCell>
                      <TableCell>{receta.fecha_receta}</TableCell>
                      <TableCell>{receta.hora}</TableCell>
                      <TableCell>{receta.fecha_atendido}</TableCell>
                      <TableCell>{receta.ugc}</TableCell>
                      <TableCell>{receta.usuario_atiende}</TableCell>
                      <TableCell>{receta.usuario_aprueba}</TableCell>
                      <TableCell>{receta.modulo}</TableCell>
                    </TableRow>

                    {/* Fila expandida con detalles de recetas */}
                    {selectedreceta?.id === receta.id && (
                      <TableRow>
                        <TableCell colSpan={12}
                          sx={{
                            backgroundColor: '#FAFAFA',
                            overflowAnchor: 'none'
                          }}
                          onMouseDown={(e) => {
                            if (!e.target.closest("input, textarea, select")) {
                              e.preventDefault();
                            }
                          }}
                        >
                          <TablaMedicamentos idReceta={receta.id} />
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={12} align="center" style={{ height: '100px' }}>
                    <Typography>No hay datos disponibles</Typography>
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Componente de Paginación de Material-UI */}
      {recetas?.paginacion?.total !== undefined ? (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={recetas.paginacion.total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={onPageChange}
          onRowsPerPageChange={onRowsPerPageChange}
          labelRowsPerPage="Filas por página"
          labelDisplayedRows={({ from, to, count }) =>
            `${from}-${to} de ${count !== -1 ? count : `más de ${to}`} filas`
          }
          slotProps={{
            select: {
              id: 'rows-per-page-select',
              name: 'rowsPerPage1',
            },
          }}
        />
      ) : null}

    </Paper>
  );
};

export default RecetasTable;