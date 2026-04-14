/*
    Archivo: RowChecbox.jsx
    Descripcion: contiene un componente para crear la fila con el checkbox en la tabla de medicamentos
    Autor:
    Fecha creacion: 2/01/2025
    Version: 1.0.0
*/

import {
    Checkbox,
    TextField,
    Box
} from '@mui/material';

const MedicamentoCheckbox = ({ medicamento, etiqueta, handleCheckboxChange, handleQuantityChange, errors, idPrefix }) => {
    const isChecked = etiqueta.some(item => item.id === medicamento.IdMed);
    const quantity = etiqueta.find(item => item.id === medicamento.IdMed)?.value || 1;

    const handleChange = (event) => {
        event.stopPropagation();
        handleCheckboxChange(medicamento.IdMed, event.target.checked);
    };

    const handleQuantityInputChange = (event) => {
        event.stopPropagation();
        handleQuantityChange(medicamento.IdMed, event.target.value);
    };

    return (
        <Box
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            sx={{
                display: "flex",
                alignItems: "center",
                minWidth: "8rem",
                height: "2rem",
                isolation: "isolate" 
            }}
        >
            <Checkbox
                disableRipple
                inputProps={{
                    tabIndex: -1,
                    onClick: (e) => e.stopPropagation(),
                    onMouseDown: (e) => e.stopPropagation()
                }}
                id={`${idPrefix}-${medicamento.IdMed}`}
                checked={isChecked}
                onChange={handleChange}
                onFocus={(event) => event.preventDefault()}
                sx={{
                    '&.MuiCheckbox-root': {
                        padding: '1rem'
                    }
                }}
            />
            <Box
                sx={{
                    width: "5.5rem",
                    display: isChecked ? "block" : "none",
                    ml: 1
                }}
            >
                <TextField
                    value={quantity}
                    onChange={handleQuantityInputChange}
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    variant="outlined"
                    type="number"
                    size="small"
                    error={!!errors[medicamento.IdMed]?.[idPrefix]}
                    helperText={errors[medicamento.IdMed]?.[idPrefix] || ""}
                    sx={{ width: "100%" }}
                    slotProps={{
                        inputProps: {
                            min: 1,
                            onClick: (e) => e.stopPropagation(),
                            onMouseDown: (e) => e.stopPropagation()
                        }
                    }}
                    onFocus={(event) => event.preventDefault()}
                />
            </Box>
        </Box>
    );
};

export default MedicamentoCheckbox;
