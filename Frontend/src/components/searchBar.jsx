/*
    Archivo: searchBar.jsx
    Descripcion: contiene un componente reutilizable para gestionar filtros en búsquedas
    Autor:
    Fecha creacion: 9/12/2024
    Version: 2.0.2
*/

import { useState } from 'react';
import {
    Box,
    TextField,
    MenuItem,
    Select,
    Button,
    Paper,
    Checkbox,
    FormControlLabel,
    Typography,
} from '@mui/material';
import Search from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';

/**
 * Componente de caja de filtros de búsqueda Flexible
 * @param {Object} props - Propiedades del componente
 * @param {Array} props.filtersConfig - Datos para mostrar en la caja de filtros
 * @param {Function} [props.onSearch] - Manejador para buscar los datos filtrados
 * @param {Function} [props.onClear] - Manejador para limpiar los filtros de búsqueda
 * @param {Boolean} [props.dateRangeFilter] - Habilitar para buscar por rangos de fechas
 * @param {Boolean} [props.permissionCheckbox] - Habilitar un checkbox especial para buscar recetas de mas de 6 días
 * @param {Boolean} [props.userHasPermission] - Habilitar el checkbox anterior si el usuario tiene los permisos
 */

const GenericFilterBox = ({
    filtersConfig = [],
    onSearch,
    onClear,
    dateRangeFilter = false,
    permissionCheckbox = false,
    userHasPermission = false,
    onOpen,
}) => {
    const [filters, setFilters] = useState(() => {
        const initialFilters = filtersConfig.reduce((acc, filter) => {
            acc[filter.name] = '';
            return acc;
        }, {});

        const permissionEnabledFromStorage = JSON.parse(sessionStorage.getItem('more')) || false;
        return {
            ...initialFilters,
            fecha_inicio: '',
            fecha_fin: '',
            permissionEnabled: permissionEnabledFromStorage,
        };
    });

    const handleFilterChange = (event) => {
        const { name, value, type, checked } = event.target;
        const newValue = type === 'checkbox' ? checked : value;

        setFilters((prevFilters) => {
            const updatedFilters = { ...prevFilters, [name]: newValue };

            // Ejecutar búsqueda inmediatamente para ciertos tipos de filtros
            if (type === 'checkbox' || type === "select") {
                onSearch(updatedFilters);
            }

            return updatedFilters;
        });
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Enter') {
            onSearch(filters);
        }
    };

    const handleDateChange = (event) => {
        const { name, value } = event.target;

        setFilters((prevFilters) => {
            const updatedFilters = { ...prevFilters, [name]: value };

            // Evitar ejecutar búsqueda para rangos de fecha
            if (name !== 'fecha_inicio' && name !== 'fecha_fin') {
                onSearch(updatedFilters);
            }

            return updatedFilters;
        });
    };

    const handleSearch = () => {
        onSearch(filters);
    };

    const handleClear = () => {
        onClear();
        setFilters({
            fecha_inicio: '',
            fecha_fin: '',
            permissionEnabled: false,
        })
    };

    return (
        <Paper elevation={5}
            sx={{
                padding: '1rem',
                width: '100%',
                margin: '0 auto'
            }}>
            <Box display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-around">
                {dateRangeFilter && (
                    <Box display="flex" flexWrap="wrap" alignItems="center"  >
                        <Box ml={'1rem'} mb={'0.5rem'}>
                            <TextField
                                name="fecha_inicio"
                                type="date"
                                label="Fecha Inicio"
                                value={filters.fecha_inicio || ""}
                                onChange={handleFilterChange}
                                slotProps={{
                                    inputLabel: { shrink: true }
                                }}
                                variant="outlined"
                                size="small"
                                sx={{
                                    "& input::-webkit-calendar-picker-indicator": {
                                        filter: "invert(1)",
                                        cursor: "pointer",
                                    },
                                }}
                            />
                        </Box>
                        <Box ml={'1rem'} mb={'0.5rem'}>
                            <TextField
                                name="fecha_fin"
                                type="date"
                                label="Fecha Fin"
                                value={filters.fecha_fin || ""}
                                onChange={handleFilterChange}
                                slotProps={{
                                    inputLabel: { shrink: true }
                                }}
                                variant="outlined"
                                size="small"
                                sx={{
                                    "& input::-webkit-calendar-picker-indicator": {
                                        filter: "invert(1)",
                                        cursor: "pointer",
                                    },
                                }}
                            />
                        </Box>

                        {permissionCheckbox && userHasPermission && (
                            <Box ml={'1rem'} mb={'0.5rem'} alignItems="right">
                                <FormControlLabel
                                    label="Recetas de más de 6 días"
                                    control={
                                        <Checkbox
                                            name="permissionEnabled"
                                            checked={filters.permissionEnabled}
                                            onChange={handleFilterChange}
                                        />
                                    }

                                />
                            </Box>
                        )}
                    </Box>
                )}

                {filtersConfig?.length > 0 ? (
                    filtersConfig.map((filter) => {
                        if (filter.type === 'text' || filter.type === 'number') {
                            return (
                                <Box key={filter.name} sx={{ mb: { xs: 0.8, sm: 0 } }}>
                                    <TextField
                                        name={filter.name}
                                        value={filters[filter.name] || ""}
                                        onChange={handleFilterChange}
                                        onKeyDown={handleKeyDown}
                                        label={filter.label}
                                        type={filter.type}
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                height: '32px',
                                            },
                                            // width: 'auto',
                                            minWidth: '120px',
                                            maxWidth: '200px',
                                            '& .MuiInputLabel-root': {
                                                top: '-7px',
                                                '&.Mui-focused, &.MuiFormLabel-filled': {
                                                    top: '0px'
                                                }
                                            },
                                        }}
                                    />
                                </Box>
                            );
                        } else if (filter.type === 'select') {
                            return (
                                <Box key={filter.name} sx={{ mb: { xs: 0.8, sm: 0 } }}>
                                    <Select
                                        name={filter.name}
                                        value={filters[filter.name] || ""}
                                        onChange={(event) => handleFilterChange({ target: { ...event.target, type: "select" } })}
                                        variant="outlined"
                                        displayEmpty
                                        size="small"
                                        sx={{
                                            height: '32px',
                                            maxWidth: '200px'
                                        }}
                                        onOpen={onOpen}
                                    >
                                        <MenuItem value="">{filter.placeholder}</MenuItem>
                                        {filter.options.map((option) => (
                                            <MenuItem key={option.value} value={option.value}>
                                                {option.label}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </Box>
                            );
                        } else if (filter.type === 'date') {
                            return (
                                <Box key={filter.name} sx={{ mb: { xs: 0.8, sm: 0 } }}>
                                    <TextField
                                        name={filter.name}
                                        type="date"
                                        value={filters[filter.name] || ""}
                                        onChange={handleDateChange}
                                        label={filter.label}
                                        slotProps={{
                                            inputLabel: { shrink: true }
                                        }}
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                height: '32px',
                                            },
                                            minWidth: '120px',
                                            maxWidth: '150px',
                                            '& .MuiInputLabel-root': {
                                                top: '-7px',
                                                '&.MuiInputLabel-shrink': {
                                                    top: '0px'
                                                }
                                            },
                                            "& input::-webkit-calendar-picker-indicator": {
                                                filter: "invert(1)",
                                                cursor: "pointer",
                                            },
                                        }}
                                    />
                                </Box>
                            );
                        }
                        return null;
                    })
                ) : (
                    <Typography variant="body2">Cargando datos...</Typography>
                )}

            </Box>


            {(filtersConfig.length > 0 || dateRangeFilter || (permissionCheckbox && userHasPermission)) && (
                <Box sx={{
                    mt: '1rem',
                    display: 'flex',
                    justifyContent: 'space-around',
                    flexDirection: { xs: 'column', sm: 'row' }, // Cambia a vertical en pantallas pequeñas
                    alignItems: 'center',
                    gap: { xs: '0.8rem', sm: '1rem' } // Espaciado variable entre botones
                }}>
                    <Button variant="contained" onClick={handleClear} startIcon={<ClearIcon />} sx={{ order: { xs: 1, sm: 0 }, backgroundColor: 'primary.dark', color: 'primary.contrastText', textTransform: 'none', borderRadius: '8px' }}>
                        Borrar filtros
                    </Button>
                    <Button variant="contained" onClick={handleSearch} startIcon={<Search />}
                        sx={{ order: { xs: 0, sm: 1 }, backgroundColor: 'primary', color: 'primary.contrastText', borderRadius: '8px' }}>
                        Buscar
                    </Button>
                </Box>
            )}
        </Paper>
    );
};

export default GenericFilterBox;