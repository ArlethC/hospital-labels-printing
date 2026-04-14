/*
    Archivo: etiquetasLabRutas.js
    Descripcion: este arhivo contiene las rutas para mostrar la informacion para crear las etiquetas de laboratorio
    Autor:
    Fecha creacion: 27/11/2024
    Version: 1.0.0
*/

import { Router } from 'express';
const router = Router();

import { etiquetaPaciente, pacientes, filtrarPacientes } from '../Controllers/etiquetaPacienteControlador.js';
import { paginacion } from '../Utility/paginacion.js';
import { handleServerError } from "../Utility/errors.js";


router.get('/pacientes', paginacion, pacientes);
router.post('/pacientes/filtros', paginacion, filtrarPacientes);
router.get('/pacientes/:id/ticket', etiquetaPaciente);

router.use(handleServerError);

export default router;