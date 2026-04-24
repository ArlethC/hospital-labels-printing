/*
    Archivo: BitacoraModelo.js
    Descripcion: maneja las consultas a la base de datos para obtener el historial de etiquetas impresas
    Fecha creacion: 26/11/2024
    Version: 1.0.0
*/

import Joi from 'joi';

import { bd }  from '../config/ConexionBD.js';

class ModeloBitacora {
    constructor() {
        this.schema = Joi.object({
            usuario_creacion: Joi.string().max(20).pattern(/^\w+$/).empty(' '),
            equipo: Joi.string().max(80).pattern(/^(\d{1,3}(\.|$)){1,4}$/).empty(' '),
            fecha_creacion: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            id_receta: Joi.number().integer().positive(),
        })
    }

    async obtenerInfoBitacora(limite, offset, filtros) {
        try {
            const parametros = [limite, offset];

            let query = `SELECT 
    id_historial_etiqueta AS id, usuario_creacion, ip_equipo_creacion equipo, 
    TO_CHAR(fecha_creacion, 'dd/mm/yyyy HH24:MI') AS fecha_creacion, 
    CONCAT('Cantidad de etiquetas impresas:', cant_etiquetas, ', tipo de etiqueta: ',
        (CASE WHEN tipo_etiqueta = 'I' THEN 'mezcla intravenosa' ELSE 'normal' END), 
        ', Medicamento:', det.medicamento_descripcion, ', Receta:', det.id_receta) AS descripcion,
    COUNT(*) OVER () AS totalrows
FROM historial_etiquetas_elaboradas et 
INNER JOIN detalle_receta_medica det ON et.id_detalle_receta = det.id_detalle_receta`;

            if (filtros) {
                const variablesFiltro = this.crearQueryFiltros(filtros);

                parametros.push(...variablesFiltro.parametros);
                query += variablesFiltro.query;
            };

            query += ` ORDER BY et.fecha_creacion DESC 
LIMIT $1
OFFSET $2;`;

            const resultado = await bd.consultaBD(query, parametros);

            let totalFilas = 0;

            if (resultado.rows.length > 0) {
                totalFilas = resultado.rows[0].totalrows;

                resultado.rows.forEach(item => {
                    delete item['totalrows'];
                });
            }

            return {
                registros: resultado.rows,
                totalRows: totalFilas
            };
        } catch (error) {
            throw error;
        }
    }

    validarDatos(datos) {
        return this.schema.validate(datos, { abortEarly: false });
    }

    crearQueryFiltros(datos) {
        const parametros = [];
        let query = '';
        let indice = 3;

        Object.keys(datos).forEach(clave => {

            if (clave === 'usuario_creacion') {
                query += ` AND ( usuario_creacion ILIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave === 'equipo') {
                query += ` AND ( ip_equipo_creacion LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave == 'fecha_creacion') {
                query += ` AND (fecha_creacion::DATE = $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave == 'id_receta'){
                query += ` AND (det.id_receta = $${indice})`;
                parametros.push(datos[clave]);
                indice++;
            }
        });

        if (query.startsWith(' AND')) {
            query = query.replace(' AND', ' WHERE');
        } else {
            query = ` WHERE ${query}`;
        }

        return {
            parametros: parametros,
            query: query
        }
    }
}

export const modeloBitacora = new ModeloBitacora();