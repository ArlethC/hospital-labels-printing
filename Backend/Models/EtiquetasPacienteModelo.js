/*
    Archivo: EtiquetasLabModelo.js
    Descripcion: maneja las consultas a la base de datos para la informacion para crear las etiquetas de laboratorio
    Fecha creacion: 26/11/2024
    Version: 1.0.0
*/

import Joi from 'joi';

import { bd }  from '../config/ConexionBD.js';

class ModeloEtiqLab {
    constructor() {
        this.schema = Joi.object({
            orden_servicio: Joi.string().pattern(/^[Pp]\d+$/).empty(' '),
            cod_expediente: Joi.string().max(20).pattern(/^[0-9]+$/).empty(''),
            nombre_paciente: Joi.string().pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(''),
            fecha_cita: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            doctor_ingresa: Joi.string().max(80).pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(' '),
            ugc: Joi.number().integer().positive(),
        })
    }

    async obtenerListaPacientes(offset, limite, filtros) {
        try {
            const parametros = [offset, limite ];

            let query = `SELECT orden_servicio, cod_expediente, nombre_paciente, fecha_cita, doctor_ingresa, ugc, total_registros
FROM (
    SELECT 
        APH.id_admision AS orden_servicio, C.id_paciente AS cod_expediente, C.nombre_paciente AS nombre_paciente, 
		APH.fecha_ingreso AS fecha_cita, CM.nombre_medico AS doctor_ingresa, CatalogoUGC.valor_catalogo AS ugc, COUNT(*) OVER () AS total_registros,
        ROW_NUMBER() OVER (ORDER BY CatalogoUGC.valor_catalogo) AS RowNum
FROM            orden_hospitalizacion AS OH INNER JOIN
                pacientes AS C ON C.id_paciente = OH.id_paciente INNER JOIN
                 admisiones_paciente_hospitalizado AS APH ON APH.id_orden = OH.id_orden INNER JOIN
                medicos AS CM ON CM.id_medico = OH.id_medico INNER JOIN
                (SELECT id_valor_catalogo,valor_catalogo  FROM valores_catalogo_medico  WHERE id_catalogo = 1) as CatalogoUGC 
				ON CatalogoUGC.id_valor_catalogo = OH.id_unidad_gestion
WHERE (APH.alta_medica = '0'::bit)`;

            if (filtros) {
                const variablesFiltro = this.crearQueryFiltros(filtros);

                parametros.push(...variablesFiltro.parametros);
                query += variablesFiltro.query;
            };

            query += ` ) AS SubConsulta
WHERE RowNum BETWEEN $1 + 1 AND $1 + $2`

            const resultado = await bd.consultaBD(query, parametros);

            let totalFilas = 0;

            if (resultado.rows.length > 0) {
                totalFilas = resultado.rows[0].total_registros;

                resultado.rows.forEach(item => {
                    //Modificar la fecha para que tenga el formato DD/MM/yyyy
                    const [year1, month1, day1] = item.fecha_cita.toISOString().slice(0, 10).split('-');
                    item.fecha_cita = `${day1}/${month1}/${year1}`;

                    delete item['total_registros'];
                });
            }

            return {
                pacientes: resultado.rows,
                totalRows: totalFilas
            };
        } catch (error) {
            throw error;
        }
    }

    async obtenerDatosPaciente(idorden_servicio) {
        try {
            const parametros = [idorden_servicio ];

            const query = `SELECT APH.id_admision orden_servicio, c.id_paciente cod_expediente, c.nombre_paciente, aph.fecha_ingreso, 
EXTRACT(YEAR FROM AGE(fecha_nacimiento)) AS edad, CatalogoUGC.valor_catalogo AS ugc
FROM orden_hospitalizacion OH INNER JOIN
pacientes C ON C.id_paciente = OH.id_paciente INNER JOIN 
admisiones_paciente_hospitalizado APH ON APH.id_orden = OH.id_orden INNER JOIN
medicos CM ON CM.id_medico = OH.id_medico INNER JOIN
(SELECT id_valor_catalogo,valor_catalogo  FROM valores_catalogo_medico  WHERE id_catalogo = 1) as CatalogoUGC 
ON CatalogoUGC.id_valor_catalogo = OH.id_unidad_gestion
WHERE OH.orden_atendida = '0'::bit AND OH.orden_admitida = '1'::bit AND APH.id_admision = $1`;

            const resultado = await bd.consultaBD(query, parametros);

            return resultado.rows[0];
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

            if (clave === 'orden_servicio') {
                query += ` AND ( APH.id_admision LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`); 
                indice++;

            } else if (clave === 'cod_expediente') {
                query += ` AND ( C.id_paciente LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave === 'nombre_paciente') {
                query += ` AND ( C.nombre_paciente ILIKE $${indice})`;
                parametros.push( `%${datos[clave]}%`);
                indice++;

            } else if (clave == 'fecha_cita') {
                query += ` AND ( APH.fecha_ingreso::Date = $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave === 'doctor_ingresa') {
                query += ` AND ( CM.nombre_medico ILIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave == 'ugc') {
                query += ` AND (CatalogoUGC.id_valor_catalogo = $${indice})`;
                parametros.push(datos[clave]);
                indice++;
            }
        }
        );

        return {
            parametros: parametros,
            query: query
        }
    };

}

export const mEtiqLab = new ModeloEtiqLab();