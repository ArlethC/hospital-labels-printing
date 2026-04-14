/*
    Archivo: ticketsLab.js
    Descripcion: contiene las llamadas a la api para crear el ticket del paciente
    Autor:
    Fecha creacion: 16/12/2024
    Version: 1.0.4
*/

import axios from 'axios';

axios.defaults.withCredentials = true;

//Traer los pacientes a los que se les genera ticket desde la api
export const traerPacientes = async ( parametros ) => {
    return await axios.get(`/api/pacientes${parametros}`);
};

//Traer los pacientes aplicando filtros desde la api
export const traerPacientesFiltrados = async ( parametros, filtros ) => {
    return await axios.post(`/api/pacientes/filtros${parametros}`, filtros);
};

//Traer el pdf del ticket desde la api
export const traerTicket = async ( id ) => {
    return await axios.get(`/api/pacientes/${id}/ticket`, { responseType: 'arraybuffer' });
};
