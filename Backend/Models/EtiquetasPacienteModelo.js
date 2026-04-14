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
            ordenServicio: Joi.string().pattern(/^[Pp]\d+$/).empty(' '),
            CodExpediente: Joi.string().max(20).pattern(/^[0-9]+$/).empty(''),
            NombrePaciente: Joi.string().pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(''),
            fechaCita: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            DoctorIngresa: Joi.string().max(80).pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(' '),
            UGC: Joi.number().integer().positive(),
        })
    }

    async obtenerListaPacientes(offset, limite, filtros) {
        try {
            const parametros = [offset, limite ];

            let query = `SELECT ordenServicio, CodExpediente, NombrePaciente, fechaCita, DoctorIngresa, UGC, TotalRegistros
FROM (
    SELECT 
        APH.id_admision AS ordenServicio, C.id_paciente AS CodExpediente, C.nombre_paciente AS NombrePaciente, 
		APH.fecha_ingreso AS fechaCita, CM.nombre_medico AS DoctorIngresa, CatalogoUGC.valor_catalogo AS UGC, COUNT(*) OVER () AS TotalRegistros,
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
                totalFilas = resultado.rows[0].TotalRegistros;

                resultado.rows.forEach(item => {
                    //Modificar la fecha para que tenga el formato DD/MM/yyyy
                    const [year1, month1, day1] = item.fechaCita.toISOString().slice(0, 10).split('-');
                    item.fechaCita = `${day1}/${month1}/${year1}`;

                    delete item['TotalRegistros'];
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

    async obtenerDatosPaciente(idOrdenServicio) {
        try {
            const parametros = [idOrdenServicio ];

            const query = `SELECT APH.id_admision ordenServicio, c.id_paciente CodExpediente, c.nombre_paciente NombrePaciente, aph.fecha_ingreso FechaIngreso, 
EXTRACT(YEAR FROM AGE(fecha_nacimiento)) AS Edad, CatalogoUGC.valor_catalogo AS UGC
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
        const indice = 2;

        Object.keys(datos).forEach(clave => {

            if (clave === 'ordenServicio') {
                query += ` AND ( APH.id_admision LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave === 'CodExpediente') {
                query += ` AND ( C.id_paciente LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave === 'NombrePaciente') {
                query += ` AND ( C.nombre_paciente LIKE $${indice})`;
                parametros.push( `%${datos[clave]}%`);
                indice++;

            } else if (clave == 'fechaCita') {
                query += ` AND ( APH.fecha_ingreso::Date LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave === 'DoctorIngresa') {
                query += ` AND ( CM.nombre_medico LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave == 'UGC') {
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