/*
    Archivo: etiquetasRutas.js
    Descripcion: este arhivo contiene las rutas para gestionar la creacion de etiquetas
    Autor:
    Fecha creacion: 21/11/2024
    Version: 1.0.0
*/

import { Router } from 'express';
const router = Router();

import { handleServerError } from "../Utility/errors.js";
import { verificarPermisos } from '../Utility/autenticacion.js';
import { detalleEtiquetas1, detalleEtiqueta2, crearEtiquetas, obtenerEstabilidad } from '../Controllers/etiquetasControlador.js';

router.post('/etiqueta1/:id', verificarPermisos(1), detalleEtiquetas1);
router.post('/etiqueta2/:id',verificarPermisos(1), detalleEtiqueta2);
router.post('/crearEtiquetas',verificarPermisos(1), crearEtiquetas);
router.get('/estabilidad', verificarPermisos(1), obtenerEstabilidad);

router.use(handleServerError);

export default router;