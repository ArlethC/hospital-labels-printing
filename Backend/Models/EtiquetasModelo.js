/*
    Archivo: EtiquetasModelo.js
    Descripcion: maneja las consultas a la base de datos para crear las etiquetas
    Fecha creacion: 21/11/2024
    Version: 1.0.4
*/

import Joi from 'joi';

import { bd } from '../config/ConexionBD.js';

class ModeloEtiqueta {
    constructor() {
        this.schema = Joi.object({
            etiqueta1: Joi.array().items(
                Joi.object({
                    id: Joi.number().integer().positive().required(),
                    value: Joi.number().integer().positive().required()
                })
            ).min(1),
            etiqueta2: Joi.array().items(
                Joi.object({
                    id: Joi.number().integer().positive().required(),
                    value: Joi.number().integer().positive().required()
                })
            ).min(1)
        });

        this.schemaForm = Joi.object({
            id: Joi.number().integer().positive().required(),
            preparacion: Joi.string().required(),
            dosis_prep: Joi.number().integer().positive().required(),
            estabilidad: Joi.object({
                value: Joi.number().integer().positive(),
                label: Joi.string()
            }).required()
        });
    }

    /*
        Obtiene toda la informacion para el formulario y crear la etiqueta 1
        @param {number} idReceta - id de la receta que que se contiene medicamentos
        @param {array} lista1 - los id de los medicamentos a generar la etiqueta 1
        @param {array} lista2 - los id de los medicamentos a generar la etiqueta 2
        @return {Promise<object>} una promesa con los datos generar las etiquetas
        @throws Errores de consulta a la base de datos
    */
    async obtenerDetalleEtiqueta1(idReceta, lista) {
        try {
            const parametros = [idReceta];

            let query = `SELECT id_detalle_receta, R.nombre_paciente AS paciente, R.id_paciente AS expediente, DetR.medicamento_descripcion AS medicamento ,
DetR.dosis as dosis, salas.nombre_sala As sala, M.nombre_medico AS medico    
FROM camas cama INNER JOIN 
	habitaciones ON cama.id_habitacion = habitaciones.id_sala 
	INNER JOIN salas ON habitaciones.id_sala = salas.id_sala 
	RIGHT JOIN 
	receta_medica R ON R.id_cama = cama.id_cama INNER JOIN detalle_receta_medica DetR
    ON R.id_receta = DetR.id_receta
    INNER JOIN medicos M ON R.id_medico = M.id_medico
WHERE R.id_receta = $1 AND R.estado_receta <> 'A' AND id_detalle_receta IN (`

            const nuevaquery = this.crearQueryEtiquetas(query, parametros, lista);

            const detallesEtiqueta1 = await bd.consultaBD(nuevaquery.nuevaquery, nuevaquery.parametros);

            return detallesEtiqueta1.rows;
        } catch (error) {
            throw error;
        }
    }

    /*
        Obtiene toda la informacion para generar la etiqueta 2
        @param {number} idReceta - id de la receta que que se contiene medicamentos
        @param {array} lista1 - los id de los medicamentos a generar la etiqueta 1
        @param {array} lista2 - los id de los medicamentos a generar la etiqueta 2
        @return {Promise<object>} una promesa con los datos generar las etiquetas
        @throws Errores de consulta a la base de datos
    */
    async obtenerDetalleEtiqueta2(idReceta, lista) {
        try {
            const parametros = [idReceta];

            let query = `SELECT id_detalle_receta, R.nombre_paciente AS paciente, R.id_paciente AS expediente, DetR.medicamento_descripcion descripcion, 
    DetR.dosis as dosis
    FROM receta_medica R INNER JOIN detalle_receta_medica DetR
	    ON	R.id_receta = DetR.id_receta
    WHERE  R.id_receta = $1 AND R.estado_receta <> 'A' AND id_detalle_receta IN ( `


            const nuevaquery = this.crearQueryEtiquetas(query, parametros, lista);

            const detallesEtiqueta2 = await bd.consultaBD(nuevaquery.nuevaquery, nuevaquery.parametros);

            return detallesEtiqueta2.rows;
        } catch (error) {
            throw error;
        }
    }

    /*
        Crea en la base de datos un registro de las etiquetas generadas
        @param {string} usuario - nombre del usuario que realiza la accion
        @param {Object} listaEtiquetas - contiene listas para crear los dos tipos de etiquetas
        @param {Object} datosEtiqueta1 - contiene los datos que ingreso el usuario para crear la etiqueta 1
        @return {array} con los resultados de cada insert en la base de datos 
        @throws Errores de consulta a la base de datos
    */
    async crearEtiquetas(usuario, equipo, listaEtiquetas, datosEtiqueta1) {
        try {
            const resultados = [];

            if ('etiqueta1' in listaEtiquetas) {
                const resultado = await this.crearEtiqueta1(usuario, equipo, listaEtiquetas.etiqueta1, datosEtiqueta1);
                resultados.push(...resultado);
            }

            if ('etiqueta2' in listaEtiquetas) {
                for (const [firstElement, secondElement] of listaEtiquetas.etiqueta2) {
                    const parametros = [];

                    parametros.push(firstElement);
                    parametros.push(usuario);
                    parametros.push(equipo);
                    parametros.push(secondElement);

                    const query = `INSERT INTO historial_etiquetas_elaboradas (id_detalle_receta, usuario_creacion, ip_equipo_creacion, cant_etiquetas, tipo_etiqueta)
                    VALUES( $1, $2, $3, $4, 'N')`;

                    try {
                        const resultado = await bd.consultaBD(query, parametros);
                        resultados.push({ id: firstElement, status: 'success' });
                    } catch (error) {
                        resultados.push({ id: firstElement, status: 'error' });
                    }
                };
            }
            return resultados;
        } catch (error) {
            throw error;
        }
    }

    async crearEtiqueta1(usuario, equipo, lista, datos) {
        try {
            const resultados = [];

            for (const [firstElement, secondElement] of lista) {
                const matches = Object.values(datos).find(item => item.id === firstElement);

                if (matches) {

                    const mapa = {
                        id: 'id_detalle_receta',
                        preparacion: 'observacion_preparacion',
                        dosis_prep: 'cant_dosis_preparadas',
                        estabilidad: 'id_estabilidad'
                    };

                    const columnas = [];
                    const parametros = [];

                    Object.keys(mapa).forEach((key, index) => {
                        columnas.push(mapa[key]);

                        if (key === 'estabilidad') {
                            parametros.push(matches[key].value);
                        } else {
                            parametros.push(matches[key]);
                        }
                    });

                    parametros.push( usuario );
                    parametros.push( equipo);
                    parametros.push(secondElement);

                    const placeholders = parametros.map((_, i) => `$${i + 1}`);

                    const query = `INSERT INTO historial_etiquetas_elaboradas (${columnas.join(', ')}, usuario_creacion, ip_equipo_creacion, cant_etiquetas, tipo_etiqueta)
                    VALUES( ${placeholders.join(', ')}, 'I')`;

                    try {
                        const resultado = await bd.consultaBD(query, parametros);
                        resultados.push({ id: firstElement, status: 'success' });
                    } catch (error) {
                        resultados.push({ id: firstElement, status: 'error' });
                    }
                } else {
                    resultados.push({ id: firstElement, status: 'not_found' });
                }
            };
            return resultados;
        } catch (error) {
            throw error;
        }
    }

    validarDatosBuscarEtiquetas(datos) {
        return this.schema.validate(datos, { abortEarly: false });
    }

    validarDatosCrearEtiquetas(datos) {
        const arraySchema = Joi.array().items(this.schemaForm);
        return arraySchema.validate(datos, { abortEarly: false });
    }

    crearQueryEtiquetas(query, parametros, lista) {
        let indice = 2;

        lista.forEach((medicamento, index) => {
            parametros.push(medicamento);
            query += `$${indice},`;
            indice++
        });

        //eliminar la ultima coma de la variable query
        let nuevaquery = query.substring(0, query.length - 1);
        nuevaquery += ' )';

        return {
            parametros: parametros,
            nuevaquery: nuevaquery
        };
    }

    async obtenerEstabilidad() {
        try {
            const consulta = `SELECT id_valor_catalogo as value, valor_catalogo as label FROM valores_catalogo_medico WHERE id_catalogo = 2 AND activo = TRUE`;

            const resultado = await bd.consultaBD(consulta);
            return resultado.rows
        } catch (error) {
            throw error;
        }
    }
}

export const modeloEtiqueta = new ModeloEtiqueta();