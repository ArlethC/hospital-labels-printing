/*
    Archivo: recetasRutas.js
    Descripcion: este arhivo contiene las rutas para obtener la informacion sobre las recetas
    Autor:
    Fecha creacion: 18/11/2024
    Version: 1.0.1
*/

import { Router } from 'express';
const router = Router();

import { handleServerError } from "../Utility/errors.js";
import { paginacion } from '../Utility/paginacion.js';
import { verificarPermisos } from '../Utility/autenticacion.js';
import { listaRecetas, medicamentosReceta, citasPaciente, filtros, obtenerUGC, obtenerModulos, obtenerEstado } from '../Controllers/recetasControlador.js';
import { middlewareIfMoreTrue } from '../middlewares/verificarParametros.js';

router.get('/ugc', obtenerUGC);
router.get('/recetas', verificarPermisos(1), middlewareIfMoreTrue, paginacion,  listaRecetas);
router.get('/receta/:id/medicamentos', verificarPermisos(1), medicamentosReceta);
router.get('/citas/:id', verificarPermisos(1), citasPaciente);
router.get('/modulos', verificarPermisos(1), obtenerModulos);
router.get('/estados', verificarPermisos(1), obtenerEstado);

router.post('/filtros', verificarPermisos(1), middlewareIfMoreTrue, paginacion, filtros);

router.use(handleServerError);

export default router;