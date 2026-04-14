/*
    Archivo: loginRutas.js
    Descripcion: Contiene las rutas para gestionar la sesion del usuario
    Autor:
    Fecha creacion: 13/11/2024
    Version: 1.0.0 
*/

import { Router } from 'express';
const router = Router();

import { handleServerError } from "../Utility/errors.js";
import { inicioSesion, cerrarSesion } from '../Controllers/loginControlador.js';

router.post('/inicioSesion', inicioSesion);
router.post('/cerrarSesion', cerrarSesion);

router.use(handleServerError);

export default router;