/*
    Archivo: etiquetasControlador.js
    Descripcion: Contiene la lógica para gestionar la creación de etiquetas 
    Fecha creacion: 21/11/2024
    Version: 1.0.5
*/

import { modeloEtiqueta } from '../Models/EtiquetasModelo.js';
import { MENSAJES } from "../config/constantes.js";

export async function detalleEtiquetas1(req, res, next) {
    return detalleEtiquetaGenerica(
        req,
        res,
        next,
        'etiqueta1',
        (idReceta, lista) => modeloEtiqueta.obtenerDetalleEtiqueta1(idReceta, lista)
    );
}

export async function detalleEtiqueta2(req, res, next) {
    return detalleEtiquetaGenerica(
        req,
        res,
        next,
        'etiqueta2',
        (idReceta, lista) => modeloEtiqueta.obtenerDetalleEtiqueta2(idReceta, lista)
    );
}

async function detalleEtiquetaGenerica(req, res, next, nombreEtiqueta, metodoModelo) {
    try {
        const idReceta = parseInt(req.params.id, 10);
        const listaMedicamento = req.body;

        const datosValidos = modeloEtiqueta.validarDatosBuscarEtiquetas(listaMedicamento);

        if ( datosValidos.error || !listaMedicamento.hasOwnProperty(nombreEtiqueta) ||
            idReceta < 1 || isNaN(idReceta)) {
            const mensaje = datosValidos.error
                ? MENSAJES.ERROR_DATOS
                : MENSAJES.ID_INVALIDO;

            return res.status(400).json({ message: mensaje });
        }

        const lista = listaMedicamento[nombreEtiqueta].map(item => item.id);

        const resultado = await metodoModelo(idReceta, lista);

        if (!resultado.length) {
            return res.status(404).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json(resultado);
    } catch (error) {
        next(error);
    }
}


export async function crearEtiquetas(req, res, next) {
    try {
        const usuario = req.user;
        const equipo = req.headers['x-forwarded-for'] ? req.headers['x-forwarded-for'].split(',')[0] : req.connection.remoteAddress;

        if (!usuario) {
            return res.status(401).json({ message: MENSAJES.TOKEN_INVALIDO });
        }

        const datos = req.body;

        if ((datos.hasOwnProperty('etiqueta1') && !datos.hasOwnProperty('datos'))) {
            res.status(400).json({ message: "Se necesitan los datos para crear etiquetas para mezclas intravenosas." });
        }

        let datosFormulario;

        if (datos.datos) {
            datosFormulario = modeloEtiqueta.validarDatosCrearEtiquetas(datos.datos);
        }

        const listaEtiquetas = {};

        if (datos.etiqueta1) {
            listaEtiquetas.etiqueta1 = datos.etiqueta1;
        }

        if (datos.etiqueta2) {
            listaEtiquetas.etiqueta2 = datos.etiqueta2;
        }

        const validacion = modeloEtiqueta.validarDatosBuscarEtiquetas(listaEtiquetas);

        if (datosFormulario?.error || validacion.error) {
            res.status(400).json({ message: MENSAJES.ERROR_DATOS });
        } else {
            const listaEtiquetas = {};

            if (datos.etiqueta1) {
                listaEtiquetas.etiqueta1 = datos.etiqueta1.map(item => {
                    return [item.id, item.value];
                });
            }

            if (datos.etiqueta2) {
                listaEtiquetas.etiqueta2 = datos.etiqueta2.map(item => {
                    return [item.id, item.value];
                });
            }

            const resultado = await modeloEtiqueta.crearEtiquetas(usuario, equipo, listaEtiquetas, datos.datos);

            if (!resultado.length) {
                return res.status(204).json({ message: MENSAJES.SIN_DATOS });
            }

            res.json(resultado);

        }
    } catch (error) {
        next(error);
    }
}

export async function obtenerEstabilidad(req, res, next) {
    try {
        const estabilidades = await modeloEtiqueta.obtenerEstabilidad();

        if (!estabilidades.length) {
            return res.status(404).json({ message: "No se encontraron opciones disponibles para este campo." });
        }
        res.json(estabilidades);
    } catch (error) {
        next(error);
    }
}