/*
    Archivo: recetasControlador.js
    Descripcion: este arhivo contiene el código para gestionar la información de las recetas médicas.
    Fecha creacion: 18/11/2024
    Version: 1.0.1
*/

import { modeloReceta } from '../Models/RecetasModelo.js';
import { modeloCita } from '../Models/CitasModelo.js';
import { MENSAJES } from "../config/constantes.js";

export async function listaRecetas(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;
        const masReceta = req.query.more;

        const siRecetasAnteriores = masReceta === 'true';

        let recetas = [];

        if (siRecetasAnteriores) {
            recetas = await modeloReceta.obtenerRecetas({ limite, offset, siRecetasAnteriores });
        } else {
            recetas = await modeloReceta.obtenerRecetas({ limite, offset });
        }

        if (!recetas.recetas.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: recetas.recetas,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(recetas.totalRows / limite),
                total: recetas.totalRows,
                maxPag: limite,
            },
        });

    } catch (error) {
        next(error);
    }
}

export async function medicamentosReceta(req, res, next) {
    try {
        res.set("Cache-Control", "no-store");
        res.set("Pragma", "no-cache");
        res.set("Expires", "0");

        const idReceta = req.params.id;

        if (!idReceta || !/^[0-9]+$/.test(idReceta)) {
            return res.status(400).json({ message: MENSAJES.ERROR_CAD_NUMERO });
        }
        const medicamentos = await modeloReceta.medicamentosReceta(idReceta);

        if (!medicamentos.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }
        res.json(medicamentos);

    } catch (error) {
        next(error);
    }
}

export async function citasPaciente(req, res, next) {
    try {
        const idReceta = req.params.id;

        if (!idReceta || !/^[0-9]+$/.test(idReceta)) {
            return res.status(400).json({ message: MENSAJES.ERROR_CAD_NUMERO });
        }
        const citas = await modeloCita.citasPaciente(idReceta);

        if (citas.error) {
            return res.status(400).json({ message: citas.error });
        }

        if (!citas.Medicas && !citas.Quirurgicas) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json(citas);
    } catch (error) {
        next(error);
    }
}

export async function filtros(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;
        const filtros = req.body;
        const recetasAnteriores = req.query.more;

        if (Object.keys(filtros).length == 0 && (recetasAnteriores === undefined || recetasAnteriores === 'false')) {
            return res.status(200).json({ message: MENSAJES.SIN_FILTROS });
        };

        const siRecetasAnteriores = recetasAnteriores === 'true';

        const datosValidados = modeloReceta.validarDatos(filtros);

        if (datosValidados.error) {
            return res.status(400).json({ m: datosValidados.error.details })
        }
        if (datosValidados.value.fechaInicio > datosValidados.value.fechaFin) {
            return res.status(400).json({ message: 'La fecha de inicio debe ser menor a la fecha final' })
        }
        if ((datosValidados.value.fechaInicio && !datosValidados.value.fechaFin) ||
            (!datosValidados.value.fechaInicio && datosValidados.value.fechaFin)) {

            return res.status(400).json({ message: 'Se necesitan ambos valores de fecha inicio y fecha fin' })
        }

        let recetasFiltradas = [];

        if (siRecetasAnteriores) {
            recetasFiltradas = await modeloReceta.obtenerRecetas({ limite, offset, siRecetasAnteriores, filtros: datosValidados.value });
        } else {
            recetasFiltradas = await modeloReceta.obtenerRecetas({ limite, offset, filtros: datosValidados.value });
        }


        if (!recetasFiltradas.recetas.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: recetasFiltradas.recetas,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(recetasFiltradas.totalRows / limite),
                total: recetasFiltradas.totalRows,
                maxPag: limite,
            },
        });

    } catch (error) {
        next(error);
    }
}

export async function obtenerUGC(req, res, next) {
    try {
        const UGCs = await modeloReceta.obtenerUGC();

        if (!UGCs.length) {
            return res.status(204).json({ message: "No se encontraron opciones disponibles para las unidades de gestión clínica." });
        }
        res.json(UGCs);
    } catch (error) {
        next(error);
    }
}

export async function obtenerModulos(req, res, next) {
    try {
        const modulos = await modeloReceta.obtenerModulos();

        if (!modulos.length) {
            return res.status(204).json({ message: "No se encontraron opciones disponibles para módulos." });
        }

        res.json(modulos);
    } catch (error) {
        next(error);
    }
}


export async function obtenerEstado(req, res, next) {
    try {
        const estados = await modeloReceta.obtenerEstado();

        if (!estados.length) {
            return res.status(204).json({ message: "No se encontraron opciones disponibles para el estado de la receta." });
        }

        res.json(estados);
    } catch (error) {
        next(error);
    }
}