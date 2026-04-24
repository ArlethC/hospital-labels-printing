/*
    Archivo: tableMedicamentos.jsx
    Descripcion: contiene un componente con los detalles de los medicamentos de una receta 
    Autor:
    Fecha creacion: 13/12/2024
    Version: 1.0.4
*/

import { useState, useEffect, useRef } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Typography,
  TextField,
  IconButton,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useNavigate } from "react-router-dom";

import { traerMedReceta } from "../services/etiquetas";
import FloatingWindow from "../components/tableCitas";
import Notification from "../components/alert.jsx";
import MedicamentoCheckbox from "../components/RowChecbox.jsx";
import { crearEtiquetas, traerEtiqueta2 } from "../services/etiquetas";
import { generateDocSmallLabels } from "../utils/pdfEtiqueta";

const TablaMedicamentos = ({ idReceta }) => {
  const navigate = useNavigate();
  const [medicamentos, setMedicamentos] = useState([]);
  const [editId, setEditId] = useState(null);
  const [dosisValue, setDosisValue] = useState("");
  const [etiqueta1, setEtiqueta1] = useState([]);
  const [etiqueta2, setEtiqueta2] = useState([]);
  const [showWindow, setShowWindow] = useState(false);
  const [dosisEditadas, setDosisEditadas] = useState({});

  //variable para manipular la ventan flotante de las citas del paciente
  const dialogRef = useRef(null);

  const [errors, setErrors] = useState({});
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const handleShowWindow = () => {
    dialogRef.current = document.activeElement;
    setShowWindow(true);
  };

  //Funcion para que la ventana flotante se cierre cuando se haga clic en cualquier parte de la pantalla
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dialogRef.current && !dialogRef.current.contains(event.target)) {
        setShowWindow(false);
        dialogRef.current.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleCloseWindow = () => {
    setShowWindow(false);

    if (dialogRef.current) {
      dialogRef.current.focus();
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const resultado = await traerMedReceta(idReceta);

        setMedicamentos(resultado.data);
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error(error);
        }
      }
    }

    fetchData();
  }, [idReceta]);

  const handleCheckboxChange = (id, checked) => {
    setEtiqueta1((prevList) => {
      if (checked) {
        return [...prevList, { id, value: 1 }];
      } else {
        return prevList.filter((item) => item.id !== id);
      }
    });
  };

  const handleQuantityChange = (id, value) => {
    const numericValue = parseInt(value, 10);

    setEtiqueta1((prevQuantities) => {
      const index = prevQuantities.findIndex((item) => item.id === id);

      if (index !== -1) {
        if (value === "" || isNaN(numericValue) || numericValue < 1) {
          return prevQuantities.filter((item) => item.id !== id);
        }

        const updatedQuantities = [...prevQuantities];
        updatedQuantities[index].value = numericValue;
        return updatedQuantities;
      } else {
        return [...prevQuantities, { id, numericValue }];
      }
    });
  };

  const handleCheckboxChange2 = (id, checked) => {
    setEtiqueta2((prevList) => {
      if (checked) {
        return [...prevList, { id, value: 1 }];
      } else {
        return prevList.filter((item) => item.id !== id);
      }
    });
  };

  const handleQuantityChange2 = (id, value) => {
    const numericValue = parseInt(value, 10);

    setEtiqueta2((prevQuantities) => {
      const index = prevQuantities.findIndex((item) => item.id === id);

      if (index !== -1) {
        if (value === "" || isNaN(numericValue) || numericValue < 1) {
          return prevQuantities.filter((item) => item.id !== id);
        }

        const updatedQuantities = [...prevQuantities];
        updatedQuantities[index].value = numericValue;
        return updatedQuantities;
      } else {
        return [...prevQuantities, { id, numericValue }];
      }
    });
  };

  /**
   * Maneja la validación de la información sobre las etiquetas y sus cantidades.
   * Si todo es corecto navega a la pantalla corespondiente.
   */
  const handleSave = async () => {
    const newErrors = {};

    // Validar campos obligatorios para cada medicamento
    medicamentos.forEach((medicamento) => {
      const etiqueta1Item = etiqueta1.find(
        (item) => item.id === medicamento.id_med
      );
      if (etiqueta1Item) {
        if (!etiqueta1Item.value || isNaN(etiqueta1Item.value)) {
          newErrors[medicamento.id_med] = {
            ...newErrors[medicamento.id_med],
            etiqueta1: "Este campo es obligatorio",
          };
        }
      }

      const etiqueta2Item = etiqueta2.find(
        (item) => item.id === medicamento.id_med
      );
      if (etiqueta2Item) {
        if (!etiqueta2Item.value || isNaN(etiqueta2Item.value)) {
          newErrors[medicamento.id_med] = {
            ...newErrors[medicamento.id_med],
            etiqueta2: "Este campo es obligatorio",
          };
        }
      }
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      //validar que etiqueta1 o etiqueta2 tengan datos
      if (
        Object.keys(etiqueta1).length === 0 &&
        Object.keys(etiqueta2).length === 0
      ) {
        setNotification({
          open: true,
          message: "Por favor seleccione al menos una etiqueta para continuar.",
          severity: "error",
        });
        return null;
      }

      //Redirige a la pantalla según el usuario quiera solamente etiquetas de tipo 2 o tipo 1
      if (etiqueta1.length !== 0) {
        const nuevo = {
          etiqueta1: etiqueta1.filter((item) => item.value !== ""),
        };

        navigate("/farmacia/formulario1", {
          state: {
            idReceta: idReceta,
            initialmedicamentos: nuevo,
            datosetiqueta2: etiqueta2,
            nuevasDosis: dosisEditadas,
          },
        });
      } else {
        const nuevo = {
          etiqueta2: etiqueta2.filter((item) => item.value !== ""),
        };

        try {
          //traer los datos de la etiqueta 2
          const resultado = await traerEtiqueta2(idReceta, nuevo);
          const result = await crearEtiquetas(nuevo);

          try {
            resultado.data.forEach((obj1) => {
              nuevo.etiqueta2.forEach((obj2) => {
                if (obj1.id_detalle_receta === obj2.id) {
                  obj1.cantidad = obj2.value;
                } 
              });

              obj1.dosis = dosisEditadas[obj1.id_detalle_receta] || obj1.dosis;
            });

            const smallLabels = await generateDocSmallLabels(resultado.data);
            const small = URL.createObjectURL(smallLabels);

            const newWindow = window.open(small);
            if (newWindow) {
              newWindow.onload = () => {
                newWindow.print();
              };
            }
          } catch (error) {
            setNotification({
              open: true,
              message: "Error al generar el PDF: " + error.message,
              severity: "error",
            });
          }
        } catch (error) {
          if (import.meta.env.DEV) {
            console.error(error);
          }
        }
      }
    }
  };

  const handleCancel = () => {
    // Aquí se resetearían los valores de los checkboxes y las cantidades
    setEtiqueta1([]);
    setEtiqueta2([]);
    setErrors({});
  };

  const handleEditClick = (medicamento) => {
    setEditId(medicamento.id_med);
    setDosisValue(medicamento.dosis);
  };

  const handleSaveDosis = (medicamento) => {
    medicamento.dosis = dosisValue;
    setDosisEditadas((prev) => ({
      ...prev,
      [medicamento.id_med]: dosisValue.trim(),
    }));
    setEditId(null);
    setDosisValue("");
  };

  return (
    <div
      style={{ padding: "1rem", border: "2px solid #f0f0f0",flexDirection: "column",}}
    >
      <Button
        variant="contained"
        sx={{
          backgroundColor: "primary.light",
          color: "primary.contrastText",
          borderRadius: "8px",
          display: "block",
          marginLeft: "auto",
          marginBottom: "1rem",
        }}
        onClick={handleShowWindow}
        ref={dialogRef}
      >
        Citas
      </Button>
      <TableContainer
        className="compact-table-container"
        sx={{
          backgroundColor: "#FFFFFF",
          overflowAnchor: "none",
          "& .MuiTable-root": {
            borderCollapse: "separate",
            borderSpacing: 0,
          },
        }}
        tabIndex={-1}
      >
        <Table
          aria-label="Tabla de Medicamentos"
          sx={{
            tableLayout: "fixed",
            "& .MuiTableCell-root": {
              height: "48px",
              overflow: "visible",
            },
          }}
        >
          <TableHead>
            <TableRow className="compact-table-row">
              <TableCell sx={{ width: "80px" }}>Código</TableCell>
              <TableCell>Medicamento</TableCell>
              <TableCell sx={{ width: "80px" }}>Cantidad recetada</TableCell>
              <TableCell sx={{ width: "80px" }}>Cantidad Entregada</TableCell>
              <TableCell sx={{ width: "210px" }}>Dosis</TableCell>
              <TableCell>Observaciones</TableCell>
              <TableCell>
                <span>Etiqueta normal</span>
              </TableCell>
              <TableCell>
                <span>Etiqueta grande</span>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {medicamentos?.length > 0 ? (
              medicamentos.map((medicamento) => (
                <TableRow
                  className="compact-table-row"
                  key={medicamento.id_med}
                  onClick={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  sx={{
                    backgroundColor:
                      medicamento.yaimpreso === 1 ? "#F1DFF1" : "inherit",
                    overflowAnchor: "none",
                    "& td": {
                      overflowAnchor: "none",
                      scrollBehavior: "auto",
                    },
                  }}
                >
                  <TableCell sx={{ width: "80px" }}>
                    {medicamento.articulo}
                  </TableCell>
                  <TableCell>{medicamento.descripcion}</TableCell>
                  <TableCell sx={{ width: "80px" }}>
                    {medicamento.cantidad}
                  </TableCell>
                  <TableCell sx={{ width: "80px" }}>
                    {medicamento.cantidad_entregada}
                  </TableCell>
                  <TableCell
                    sx={{
                      width: "210px",
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                    }}
                  >
                    {editId === medicamento.id_med ? (
                      <TextField
                        size="small"
                        fullWidth
                        multiline
                        value={dosisValue}
                        onChange={(e) => setDosisValue(e.target.value)}
                        onBlur={() => handleSaveDosis(medicamento)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveDosis(medicamento);
                        }}
                      />
                    ) : (
                      <>
                        <div>{medicamento.dosis}</div>
                        <IconButton
                          size="small"
                          onClick={() => handleEditClick(medicamento)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </>
                    )}
                  </TableCell>
                  <TableCell>{medicamento.observaciones}</TableCell>
                  <TableCell>
                    <MedicamentoCheckbox
                      medicamento={medicamento}
                      etiqueta={etiqueta2}
                      handleCheckboxChange={handleCheckboxChange2}
                      handleQuantityChange={handleQuantityChange2}
                      errors={errors}
                      idPrefix="etiqueta2"
                    />
                  </TableCell>
                  <TableCell>
                    <MedicamentoCheckbox
                      medicamento={medicamento}
                      etiqueta={etiqueta1}
                      handleCheckboxChange={handleCheckboxChange}
                      handleQuantityChange={handleQuantityChange}
                      errors={errors}
                      idPrefix="etiqueta1"
                    />
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography>No hay datos disponibles</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <div
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        style={{
          marginTop: "1rem",
          textAlign: "right",
          display: "flex",
          justifyContent: "flex-end",
          gap: "5rem",
        }}
      >
        <Button
          variant="contained"
          sx={{ backgroundColor: "#D32F2F", borderRadius: "8px" }}
          onClick={handleCancel}
          style={{ marginLeft: "8px" }}
        >
          Cancelar
        </Button>
        <Button
          variant="contained"
          sx={{
            backgroundColor: "primary",
            color: "primary.contrastText",
            borderRadius: "8px",
          }}
          onClick={handleSave}
        >
          Crear etiqueta
        </Button>
      </div>
      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({ ...notification, open: false })}
      />
      <FloatingWindow
        open={showWindow}
        onClose={handleCloseWindow}
        dialogRef={dialogRef}
        idReceta={idReceta}
        style={{ display: showWindow ? "block" : "none" }}
      />
    </div>
  );
};

export default TablaMedicamentos;
