/*
    Archivo: reportesRutas.js
    Descripcion: este arhivo contiene las rutas para obtener la informacion sobre los reportes de etiquetas creadas
    Autor:
    Fecha creacion: 26/11/2024
    Version: 1.0.0
*/

import { Router } from 'express';
const router = Router();

import { paginacion } from '../Utility/paginacion.js';
import { handleServerError } from "../Utility/errors.js";
import { verificarPermisos } from '../Utility/autenticacion.js';
import { reporteEtiqueta2, obtenerSalas, generarPDF, reporteEtiqueta2Filtrado } from '../Controllers/reportesControlador.js';
import { reporteEtiqueta1 } from '../middlewares/verificarParametros.js';

router.get('/reporte1/:id/repo', verificarPermisos(1), reporteEtiqueta1, generarPDF);
router.get('/reporte2', paginacion, verificarPermisos(1), reporteEtiqueta2);
router.post('/reporte2/filtros', verificarPermisos(1), paginacion, reporteEtiqueta2Filtrado);
router.get('/salas', verificarPermisos(1), obtenerSalas);

router.use(handleServerError);

export default router;