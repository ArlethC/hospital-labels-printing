/*
    Archivo: bitacoraControlador.js
    Descripcion: contiene las funciones para enviar los datos de la bitacora al usuario
    Fecha creacion: 26/11/2024
    Version: 1.0.0
*/

import { modeloBitacora } from "../Models/BitacoraModelo.js";
import { MENSAJES } from "../config/constantes.js";


export async function datosBitacora(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;

        const datos = await modeloBitacora.obtenerInfoBitacora(limite, offset);

        if (!datos.registros.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: datos.registros,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(datos.totalRows / limite),
                total: datos.totalRows,
                maxPag: limite,
            },
        });
    } catch (error) {
        next(error);
    }
}


export async function filtrarBitacora(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;
        const filtros = req.body;

        if(Object.keys(filtros).length == 0){
            return res.status(200).json({message: MENSAJES.SIN_FILTROS});
        };

        const datosValidados = modeloBitacora.validarDatos(filtros);

        if (datosValidados.error) {
            return res.status(400).json({ m: datosValidados.error.details })
        }

        const datos = await modeloBitacora.obtenerInfoBitacora(limite, offset, filtros);

        if (!datos.registros.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: datos.registros,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(datos.totalRows / limite),
                total: datos.totalRows,
                maxPag: limite,
            },
        });
    } catch (error) {
        next(error);
    }
}
