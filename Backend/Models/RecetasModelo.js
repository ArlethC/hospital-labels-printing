/*
    Archivo: RecetasModelo.js
    Descripcion: maneja las consultas a la BD obtener la informacion de las recetas 
    Fecha creacion: 15/11/2024
    Version: 1.0.5
*/
import { bd } from '../config/ConexionBD.js';
import Joi from 'joi';

class ModeloReceta {
    constructor() {
        //Esquema para validar los datos que se reciben para filtrar las recetas
        this.schema = Joi.object({
            id: Joi.number().integer().positive(),
            expediente: Joi.string().max(20).pattern(/^[0-9]+$/).empty(''),
            paciente: Joi.string().pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(''),
            fecha_receta: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            hora: Joi.string().empty(' '),
            medico: Joi.string().max(80).pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(' '),
            estado: Joi.string().length(1),
            ugc: Joi.number().integer().positive(),
            //las fechas estan en formato ISO e incluyen la hora, con este cambio se elimina la hora de las fecha.
            fecha_atendido: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            usuario_atiende: Joi.string().max(20).pattern(/^\w+$/).empty(' '),
            modulo: Joi.string().max(2).empty(' '),
            usuario_aprueba: Joi.string().max(20).pattern(/^\w+$/).empty(' '),
            fecha_fin: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            fecha_inicio: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            })
        });
    }

    /*
        obtiene las recetas desde la base de datos usando paginación
        el metodo recibe como parametro un diccionario que puede contener los siguientes elementos:
        @param {number} limite - es el maximo de registros que pueden haber en una pagina
        @param {number} offset - es la cantidad de registros que se eliminan de la consulta
        @param {boolean} [siRecetasAnteriores] para saber si se necesitan buscar recetas con fecha mayor a 6 dias
        @param {Object} [filtros] - contiene todas las variables por las cuales se desean filtran las recetas
        @return {Promise<object>} una promesa con los datos de las recetas
        @throws Errores de consulta a la base de datos
    */
    async obtenerRecetas({ limite, offset, siRecetasAnteriores, filtros }) {
        try {
            const diasDiferencia = this.calcularDias(siRecetasAnteriores);

            const parametros = [limite , offset, diasDiferencia ];

            let consulta = `SELECT R.id_receta AS id, R.id_paciente AS expediente, R.nombre_paciente AS paciente, 
            R.fecha_receta, TO_CHAR(R.fecha_receta, 'HH:mm') AS hora, M.nombre_medico AS medico, R.estado_receta AS estado, CatalogoUGC.valor_catalogo AS ugc, R.fecha_receta_atendida as fecha_atendido, 
            R.usuario_atiende, R.nombre_modulo modulo, R.usuario_aprueba, COUNT(*) OVER () AS totalrows
            FROM receta_medica R INNER JoiN medicos M ON R.id_medico = M.id_medico 
                INNER JoiN
                (SELECT id_valor_catalogo,valor_catalogo  FROM valores_catalogo_medico  WHERE id_catalogo = 1) as CatalogoUGC
                ON  R.id_unidad_gestion_clinica = CatalogoUGC.id_valor_catalogo
            WHERE R.estado_receta <> 'A' AND (EXTRACT(DAY FROM NOW() - R.fecha_receta) <= $3)`;

            if (filtros) {
                const variablesFiltro = this.crearQueryFiltros(filtros);
                parametros.push(...variablesFiltro.parametros);
                consulta += variablesFiltro.query;
            }

            consulta += ' ORDER BY R.id_receta DESC LIMIT $1 OFFSET $2;';

            const recetas = await bd.consultaBD(consulta, parametros);

            let totalFilas = 0;

            if (recetas.rows.length > 0) {
                totalFilas = recetas.rows[0].totalrows;

                recetas.rows.forEach(item => {
                    const [year, month, day] = item.fecha_receta.toISOString().slice(0, 10).split('-');
                    item.fecha_receta = `${day}/${month}/${year}`;

                    if (item.fecha_atendido) {
                        const [year1, month1, day1] = item.fecha_atendido.toISOString().slice(0, 10).split('-');
                        item.fecha_atendido = `${day1}/${month1}/${year1}`;
                    }
                    delete item['totalrows'];
                });
            }

            return {
                recetas: recetas.rows,
                totalRows: totalFilas
            };
        } catch (error) {
            throw error;
        }
    }

    /*
        obtiene los medicamentos de una receta
        @param {number} idReceta - es el id de una receta
        @return {Promise<object>} una promesa con los datos de los medicamentos
        @throws Errores de consulta a la base de datos
    */
    async medicamentosReceta(idReceta) {
        try {
            const parametro = [idReceta];

            const consulta = `SELECT DetR.id_detalle_receta AS id_med, DetR.codigo_medicamento articulo, DetR.medicamento_descripcion descripcion, DetR.cantidad cantidad, 
DetE.cantidad_entregada , DetR.dosis AS dosis, DetR.observaciones,
CASE 
    WHEN EXISTS ( SELECT 1 FROM historial_etiquetas_elaboradas 
		WHERE id_detalle_receta = DetR.id_detalle_receta
    ) THEN 1
    ELSE 0
END AS yaimpreso
FROM 
    receta_medica R 
    INNER JOIN detalle_receta_medica DetR
        ON R.id_receta = DetR.id_receta
    INNER JOIN detalles_receta_entrega DetE
        ON DetR.id_detalle_receta = DetE.id_detalle_receta
WHERE 
    R.id_receta = $1`;

            const medicamentos = await bd.consultaBD(consulta, parametro);

            return medicamentos.rows
        } catch (error) {
            throw error;
        }
    }
   
    validarDatos(datos) {
        return this.schema.validate(datos, { abortEarly: false });
    }

    /*
        Actualiza el valor de la variable diasDiferencia dependiendo si se necesitan las recetas con fecha de menos de 6 dias o de 6 meses 
        @param {boolean} recetasAnteriores- si es true se calculan los dias de diferencia entre la fecha actual y la fecha de hace 6 meses
        @return una variable numerica
        @throws Errores de consulta a la base de datos
    */
    calcularDias(recetasAnteriores) {
        let diasDiferencia = 6; // Solo recetas con fecha mayor o igual a 6 dias a partir de la fecha actual

        if (recetasAnteriores === true) {
            const fechaAnterior = new Date();
            fechaAnterior.setMonth(fechaAnterior.getMonth() - 8);
    
            const tiempoDiferencia = new Date() - fechaAnterior;
            const diasEntreFechas = Math.floor(tiempoDiferencia / (1000 * 60 * 60 * 24));
    
            diasDiferencia = diasEntreFechas;
        }

        return diasDiferencia;
    }

    crearQueryFiltros(datos) {
        const parametros = [];
        let query = '';
        let indice = 4;

        //las columnas que se comparan con el signo "=" 
        //el valor de cada clave es el nombre de la columna en la base de datos
        const columnasNumericas = {
            id: 'id_receta',
            estado: 'estado_receta',
            ugc: 'CatalogoUGC.id_valor_catalogo',
            modulo: 'nombre_modulo',
            fecha_receta: 'fecha_receta::date',
            fecha_atendido: 'fecha_receta_atendida::date',
        };

        //las columnas que se comparan usando LIKE
        const columnasCadena = {
            expediente: 'R.id_paciente',
            paciente: 'R.nombre_paciente',
            hora: `TO_CHAR(R.fecha_receta, 'HH:mm')`,
            medico: 'M.nombre_medico',
            usuario_atiende: 'usuario_atiende' ,
            usuario_aprueba: 'usuario_aprueba',
        };

        Object.keys(datos).forEach(clave => {

            if (clave in columnasNumericas) {
                query += ` AND (${columnasNumericas[clave]} = $${indice})`;
                parametros.push(datos[clave]);
                indice++;

            } else if (clave in columnasCadena) {
                query += ` AND (${columnasCadena[clave]} ILIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave == 'fecha_inicio') {
                query += ` AND (fecha_receta::Date BETWEEN $${indice} AND $${indice+1})`;
                parametros.push(datos[clave]);
                parametros.push(datos['fecha_fin']);
                indice++;
            }

        });
        return {
            parametros: parametros,
            query: query
        }
    }

    /*
        Obtiene las unidades de gestion clinica activas
        @return {Promise<object>} una promesa con la lista de UGC
        @throws Errores de consulta a la base de datos
    */
    async obtenerUGC() {
        try {
            const consulta = `SELECT id_valor_catalogo codigo,valor_catalogo valor FROM valores_catalogo_medico  WHERE id_catalogo = 1 AND activo = TRUE`;

            const resultado = await bd.consultaBD(consulta);

            return resultado.rows
        } catch (error) {
            throw error;
        }
    }

    /*
        Obtiene los modulos a los que puede pertenecer una receta
        @return {Promise<object>} una promesa con la lista de modulos
        @throws Errores de consulta a la base de datos
    */
    async obtenerModulos() {
        try {
            const consulta = `SELECT nombre_modulo modulo FROM receta_medica GROUP BY nombre_modulo`;

            const resultado = await bd.consultaBD(consulta);

            return resultado.rows
        } catch (error) {
            throw error;
        }
    }

    /*
        Obtiene los estados que puede tener una receta exceptuando el estado A
        @return {Promise<object>} una promesa con la lista de estados
        @throws Errores de consulta a la base de datos
    */
    async obtenerEstado() {
        try {
            const consulta = `SELECT estado_receta estado FROM receta_medica GROUP BY estado_receta HAVING estado_receta <> 'A'`;

            const resultado = await bd.consultaBD(consulta);

            return resultado.rows
        } catch (error) {
            throw error;
        }
    }
}

export const modeloReceta = new ModeloReceta();