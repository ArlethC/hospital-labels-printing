/*
    Archivo: etiquetas.js
    Descripcion: contiene las llamadas a la api para gestionar la creaación de etiquetas y sus reportes
    Autor:
    Fecha creacion: 9/12/2024
    Version: 1.0.4
*/

import axios from 'axios';

axios.defaults.withCredentials = true;

//Traer las recetas desde la api
export const traerRecetas = async ( parametros ) => {
    return await axios.get(`/api/recetas${parametros}`);
};

//Traer las unidades de gestion clinica desde la api
export const traerUGCs = async (  ) => {
    return await axios.get(`/api/ugc`);
};

//Traer los modulos desde la api
export const traerModulos = async (  ) => {
    return await axios.get(`/api/modulos`);
};

//Traer las recetas filtradas desde la api
export const traerRecetasFiltradas = async ( parametros, filtros ) => {
    return await axios.post(`/api/filtros${parametros}`, filtros);
};

//Traer los medicamentos de una receta desde la api
export const traerMedReceta = async ( idReceta ) => {
    return await axios.get(`/api/receta/${idReceta}/medicamentos`,{
        headers: { "Cache-Control": "no-store" },
        params: { t: new Date().getTime() } 
    });
};

//Traer las citas de un paciente desde la api
export const traerCitasMed = async ( idReceta ) => {
    return await axios.get(`/api/citas/${idReceta}`);
};

//Traer el reporte de las etiquetas normales impresas en un dia desde la api
export const traerReporte2 = async (parametros) => { 
    return await axios.get(`/api/reporte2${parametros}`);
};

//Traer el reporte de las etiquetas normales impresas aplicando filtros desde la api
export const traerReporte2Filtrado= async ( parametros, filtros ) => {
    return await axios.post(`/api/reporte2/filtros${parametros}`, filtros);
};

//Traer las salas de un area desde la api
export const traerSalas= async ( ) => {
    return await axios.get(`/api/salas`);
};

//Traer el historial de etiquetas impresas desde la api
export const traerHistorial= async ( parametros ) => {
    return await axios.get(`/api/historial${parametros}`);
};

//Traer el historial de etiquetas impresas desde la api
export const filtrarHistorial= async ( parametros, filtros ) => {
    return await axios.post(`/api/historial/filtros${parametros}`, filtros);
};

//Traer los datos de la etiqueta 1 desde la api
export const traerEtiqueta1= async ( idReceta, datos ) => {
    return await axios.post(`/api/etiqueta1/${idReceta}`, datos);
};

//Traer los datos de la etiqueta 2 desde la api
export const traerEtiqueta2= async ( idReceta, datos ) => {
    return await axios.post(`/api/etiqueta2/${idReceta}`, datos);
};

//crear el registro de las etiquetas impresas en la api
export const crearEtiquetas= async ( datos ) => {
    return await axios.post(`/api/crearEtiquetas`, datos);
};

//Traer la lista de estabilidad desde la  api
export const obtenerEstabilidad= async () => {
    return await axios.get(`/api/estabilidad`);
};

//Traer el reporte de las mezclas intravenosas desde la  api
export const traerReporte1= async ( idSala ) => {
    return await axios.get(`/api/reporte1/${idSala}/repo`, { responseType: 'arraybuffer' });
};

//Traer los estados desde la api
export const traerEstados = async (  ) => {
    return await axios.get(`/api/estados`);
};