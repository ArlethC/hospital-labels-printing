/*
    Archivo: bitacoraRutas.js
    Descripcion: este arhivo contiene las rutas para mostrar la bitocora de impresion de etiquetas
    Autor:
    Fecha creacion: 26/11/2024
    Version: 1.0.0
*/

import { Router } from 'express';
const router = Router();

import { paginacion } from '../Utility/paginacion.js';
import { handleServerError } from "../Utility/errors.js";
import { verificarPermisos } from '../Utility/autenticacion.js';
import { datosBitacora, filtrarBitacora } from '../Controllers/bitcoraControlador.js';

router.get('/historial', verificarPermisos(2),  paginacion, datosBitacora);
router.post('/historial/filtros', verificarPermisos(2), paginacion, filtrarBitacora);

router.use(handleServerError);

export default router;