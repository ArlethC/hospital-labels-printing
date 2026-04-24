/*
    Archivo: ReportesModelo.js
    Descripcion: maneja las consultas a la base de datos para generar los reportes de creacion de etiquetas
    Autor:
    Fecha creacion: 26/11/2024
    Version: 1.0.0
*/

import Joi from 'joi';

import { bd } from '../config/ConexionBD.js';

class ModeloReporte {
    constructor() {
        this.schema = Joi.object({
            id: Joi.number().integer().positive(),
            paciente: Joi.string().pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(''),
            expediente: Joi.string().max(20).pattern(/^[0-9]+$/).empty(''),
        })
    }

    /*
        Obtiene los datos para generar el reporte de las etiquetas 1 en la sala selecionada
        @param {string}  - si es el  de producción o pruebas
        @return Promise<object> una promesa con los datos para el reporte 
        @throws Errores de consulta a la base de datos
    */
    async obtenerReporteEtiqueta1( idSala) {
        try {
            const parametros = [idSala];
            const query = `WITH CTE AS (
    SELECT CONCAT(R.nombre_paciente, '/', R.id_paciente ) AS expediente, M.nombre_medico AS medico, DetR.medicamento_descripcion AS medicamento , DetR.dosis as dosis, det.observacion_preparacion preparacion, det.cant_dosis_preparadas dosis_prep,
	ROW_NUMBER() OVER (PARTITION BY det.id_detalle_receta ORDER BY det.fecha_creacion DESC) AS RowNum
    FROM camas cama INNER JOIN habitaciones ON cama.id_habitacion = habitaciones.id_habitacion 
        INNER JOIN salas ON habitaciones.id_sala = salas.id_sala 
        RIGHT JOIN receta_medica R ON R.id_cama = cama.id_cama 
        INNER JOIN detalle_receta_medica DetR ON R.id_receta = DetR.id_receta 
        INNER JOIN medicos M ON R.id_medico = M.id_medico
        INNER JOIN historial_etiquetas_elaboradas det ON DetR.id_detalle_receta = det.id_detalle_receta
    WHERE det.tipo_etiqueta = 'I' AND salas.id_sala = $1 AND det.fecha_creacion::DATE = NOW()::DATE
)
SELECT expediente, medico, medicamento, dosis, preparacion, dosis_prep
FROM CTE
WHERE RowNum = 1;`;

            const resultado = await bd.consultaBD(query, parametros);

            return resultado.rows;
        } catch (error) {
            throw error;
        }
    }


    async obtenerReporteEtiqueta2(limite, offset, filtros) {
        try {
            const parametros = [limite,offset];

            let query = `SELECT R.id_receta AS id, R.nombre_paciente AS paciente, R.id_paciente AS expediente, DetR.medicamento_descripcion descripcion, det.cant_etiquetas cantidad_etiquetas, COUNT(*) OVER () AS totalrows
FROM receta_medica R INNER JOIN detalle_receta_medica DetR
 ON	R.id_receta = DetR.id_receta INNER JOIN
 historial_etiquetas_elaboradas det ON DetR.id_detalle_receta = det.id_detalle_receta
WHERE det.fecha_creacion::DATE = NOW()::DATE AND det.tipo_etiqueta = 'N'`;

            if (filtros) {
                const variablesFiltro = this.crearQueryFiltros(filtros);

                parametros.push(...variablesFiltro.parametros);
                query += variablesFiltro.query;
            };

            query += ` ORDER BY R.id_receta DESC LIMIT $1 OFFSET $2;`;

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

    crearQueryFiltros(datos) {
        const parametros = [];
        let query = '';
        let indice = 3;

        Object.keys(datos).forEach(clave => {

            if (clave === 'id') {
                query += ` AND ( R.id_receta = $${indice})`;
                parametros.push(`${datos[clave]}`);
                indice++;

            } else if (clave === 'paciente') {
                query += ` AND ( R.nombre_paciente ILIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave == 'expediente') {
                query += ` AND ( R.id_paciente  ILIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;
            }
        });

        return {
            parametros: parametros,
            query: query
        }
    };

    validarDatos(datos) {
        return this.schema.validate(datos, { abortEarly: false });
    };

    async obtenerSalas() {
        try {
            const query = `SELECT id_sala, nombre_sala FROM  salas WHERE activo = TRUE`;

            const resultado = await bd.consultaBD(query);

            return resultado.rows;
        } catch (error) {
            throw error;
        }
    }

    async obtenerNombreSala(idSala) {
        try {
            const parametros = [idSala];
            const query = `SELECT nombre_sala FROM salas WHERE id_sala = $1`;

            const resultado = await bd.consultaBD(query, parametros);

            return resultado.rows[0].nombre_sala;
        } catch (error) {
            throw error;
        }
    }
}

export const modeloReporte = new ModeloReporte();