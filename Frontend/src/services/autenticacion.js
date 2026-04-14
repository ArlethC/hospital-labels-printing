/*
    Archivo: autenticacion.js
    Descripcion: contiene las llamadas a la api para gestionar la sesion del usuario
    Autor:
    Fecha creacion: 3/12/2024
    Version: 1.0.0
*/

import axios from 'axios';

axios.defaults.withCredentials = true;

export const inicioSesion = async (datos) => {
    return await axios.post('/api/inicioSesion', datos);
};

export const cerrarSesion = async ( ) => {
    return await axios.post('/api/cerrarSesion');
};