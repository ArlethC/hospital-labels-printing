/*
    Archivo: table.jsx
    Descripcion: contiene un componente para crear una tabla
    Autor:
    Fecha creacion: 55/12/2024
    Version: 1.0.1
*/

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
  Paper,
  TablePagination,
  CircularProgress,
} from '@mui/material';


/**
 * Componente de tabla
 * @param {Object} props - Propiedades del componente
 * @param {Array} props.data - arreglo de objetos que contiene los datos a mostrar en la tabla
 * @param {Array} props.columns - arreglo de objetos que contiene los nombres de las colimnas de la tabla
 * @param {Function} [props.onRowClick] - Maneja el clic en una fila de la tabla
 */

const FlexibleDataTable = ({
  data,
  columns,
  onRowClick,
  paginacion = false,
  onChangePag,
  onChangeRow,
  page,
  rowsPerPage,
  total,
  loading
}) => {
  //Variables para ordenar los datos
  const [orderBy, setOrderBy] = useState('');
  const [orderDirection, setOrderDirection] = useState('asc');

  const handleSort = (columnId) => {
    const isAsc = orderBy === columnId && orderDirection === 'asc';
    setOrderDirection(isAsc ? 'desc' : 'asc');
    setOrderBy(columnId);
  };

  const sortedData = orderBy
    ? [...data].sort((a, b) => {
      const compare = a[orderBy] > b[orderBy] ? 1 : -1;
      return orderDirection === 'asc' ? compare : -compare;
    })
    : data;

  const cambiarFila = (event) => {
    onChangeRow(event);
  };

  const cambiarPag = (event, newPage) => {
    onChangePag(event, newPage);
  };

  return (
    <Paper className='compact-table' elevation={6}>
      <TableContainer className='compact-table-container'>
        <Table>
          <TableHead>
            <TableRow className='compact-table-row'>
              {columns?.map((column) => (
                <TableCell
                  key={column.id}
                  sortDirection={orderBy === column.id ? orderDirection : false}
                >
                  {column.sortable ? (
                    <TableSortLabel
                      active={orderBy === column.id}
                      direction={orderBy === column.id ? orderDirection : 'asc'}
                      onClick={() => handleSort(column.id)}
                    >
                      {column.label}
                    </TableSortLabel>
                  ) : (
                    column.label
                  )}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={columns.length} align="center" style={{ height: '400px' }}>
                  <CircularProgress />
                </TableCell>
              </TableRow>
            ) :
              sortedData?.length > 0 ? (
                sortedData.map((row, rowIndex) => (
                  <TableRow className='compact-table-row'
                    key={rowIndex}
                    hover={!!onRowClick}
                    onClick={() => onRowClick && onRowClick(row)}
                    sx={{ cursor: onRowClick ? 'pointer' : 'default' }}
                  >
                    {columns.map((column) => (
                      <TableCell key={column.id}>
                        {column.render
                          ? column.render(row[column.id], row)
                          : row[column.id]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))) : (
                <TableRow>
                  <TableCell colSpan={columns.length} align="center">
                    <Typography>No hay datos disponibles</Typography>
                  </TableCell>
                </TableRow>
              )}
          </TableBody>
        </Table>
      </TableContainer>

      {paginacion === true && Number(total) > 0 && sortedData?.length > 0 && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={cambiarPag}
          onRowsPerPageChange={cambiarFila}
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
      )
      }

    </Paper>
  );
};

export default FlexibleDataTable;
