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
            Id: Joi.number().integer().positive(),
            Expediente: Joi.string().max(20).pattern(/^[0-9]+$/).empty(''),
            Paciente: Joi.string().pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(''),
            FechaReceta: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            Hora: Joi.string().empty(' '),
            Medico: Joi.string().max(80).pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/).empty(' '),
            Estado: Joi.string().length(1),
            UGC: Joi.number().integer().positive(),
            //las fechas estan en formato ISO e incluyen la hora, con este cambio se elimina la hora de las fecha.
            FechaAtendido: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            UsuarioAtendido: Joi.string().max(20).pattern(/^\w+$/).empty(' '),
            Modulo: Joi.string().max(2).empty(' '),
            UsuarioAprueba: Joi.string().max(20).pattern(/^\w+$/).empty(' '),
            fechaFin: Joi.date().iso().custom((value) => {
                const fechaSinHora = new Date(value).toISOString().split('T')[0];
                return fechaSinHora;
            }),
            fechaInicio: Joi.date().iso().custom((value) => {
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

            let consulta = `SELECT R.id_receta AS Id, R.id_paciente AS Expediente, R.nombre_paciente AS Paciente, 
            R.fecha_receta AS FechaReceta, TO_CHAR(R.fecha_receta, 'HH:mm') AS Hora,
            M.nombre_medico AS Medico, R.estado_receta, CatalogoUGC.valor_catalogo AS UGC, R.fecha_receta_atendida, 
            R.usuario_atiende, R.nombre_modulo, R.usuario_aprueba, COUNT(*) OVER () AS TotalRows
            FROM receta_medica R INNER JoiN medicos M ON R.id_medico = M.id_medico 
                INNER JoiN
                (SELECT id_valor_catalogo,valor_catalogo  FROM valores_catalogo_medico  WHERE id_catalogo = 1) as CatalogoUGC
                ON  R.id_unidad_gestion_clinica = CatalogoUGC.id_valor_catalogo
            WHERE R.estado_receta <> 'A' AND (EXTRACT(DAY FROM R.fecha_receta - NOW()) <= $3)`;

            if (filtros) {
                const variablesFiltro = this.crearQueryFiltros(filtros);
                parametros.push(...variablesFiltro.parametros);
                consulta += variablesFiltro.query;
            }

            consulta += ' ORDER BY R.id_receta DESC LIMIT $1 OFFSET $2;';

            const recetas = await bd.consultaBD(consulta, parametros);

            let totalFilas = 0;

            if (recetas.rows.length > 0) {
                totalFilas = recetas.rows[0].TotalRows;

                recetas.rows.forEach(item => {
                    const [year, month, day] = item.FechaReceta.toISOString().slice(0, 10).split('-');
                    item.FechaReceta = `${day}/${month}/${year}`;

                    if (item.FechaAtendido) {
                        const [year1, month1, day1] = item.FechaAtendido.toISOString().slice(0, 10).split('-');
                        item.FechaAtendido = `${day1}/${month1}/${year1}`;
                    }
                    delete item['TotalRows'];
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

            const consulta = `SELECT DetR.id_detalle_receta AS IdMed, DetR.codigo_medicamento Articulo, DetR.medicamento_descripcion Descripcion, DetR.cantidad Cantidad, 
DetE.cantidad_entregada AS cantidadEntrega, DetR.dosis AS Dosis, DetR.observaciones AS Observaciones,
CASE 
    WHEN EXISTS ( SELECT 1 FROM historial_etiquetas_elaboradas 
		WHERE id_detalle_receta = DetR.id_detalle_receta
    ) THEN 1
    ELSE 0
END AS yaImpreso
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

    async citasPaciente(idReceta) {
        try {
            const datosReceta = await this.datosCita(idReceta);

            if (datosReceta.length == 0) {
                return { error: 'La receta no existe' };
            }

            const parametros = [datosReceta[0].Expediente];

            const consulta1 = `SELECT Cita.fecha_cita AS FechaCita, EspC.nombre_especialidad as Especialidad, MedC.nombre_medico as Medico
FROM cita_medica Cita INNER JOIN
     medicos MedC ON MedC.id_medico = Cita.id_medico INNER JOIN
     especialidades EspC ON MedC.id_especialidad = EspC.id_especialidad
WHERE (cancelada IS NULL OR cancelada <> TRUE) AND id_paciente = $1 AND Cita.fecha_cita >= NOW()::Date
ORDER BY Cita.fecha_cita`;

            const consulta2 = `SELECT OQ.fecha_propuesta AS FechaCita, ch.valor_catalogo AS UGC, CM.nombre_medico AS Medico
FROM cita_quirurgica OQ INNER JoiN 
(SELECT id_valor_catalogo,valor_catalogo  FROM valores_catalogo_medico  WHERE id_catalogo = 1) CH ON CH.id_valor_catalogo = OQ.id_unidad_gestion_clinica INNER JoiN
  medicos CM ON CM.id_medico = OQ.id_medico
WHERE fecha_propuesta IS NOT NULL AND cancelada <> TRUE AND OQ.id_paciente = $1 AND OQ.fecha_propuesta >= NOW()::Date
ORDER BY OQ.fecha_propuesta`;
 
            const citasMedicas = await bd.consultaBD(consulta1, parametros);

            citasMedicas.rows.forEach(item => {
                const [year, month, day] = item.FechaCita.toISOString().slice(0, 10).split('-');
                item.FechaCita = `${day}/${month}/${year}`;
            });

            const citasQuirurgicas = await bd.consultaBD(consulta2, parametros);

            citasQuirurgicas.rows.forEach(item => {
                const [year, month, day] = item.FechaCita.toISOString().slice(0, 10).split('-');
                item.FechaCita = `${day}/${month}/${year}`;
            });

            return {
                Medicas: citasMedicas.rows,
                Quirurgicas: citasQuirurgicas.rows
            };
        } catch (error) {
            throw error;
        }
    }

    /*
        Obtiene el expediente y la fecha de una receta que se usan para buscar las proximas citas del paciente
        @param {number} idReceta- el id de la receta
        @return el espediente del cliente y fecha de la receta
        @throws Errores de consulta a la base de datos
    */
    async datosCita(idReceta) {
        try {
            const parametro = [idReceta ];
            const consulta = `SELECT R.id_paciente AS Expediente
FROM receta_medica R
WHERE  R.id_paciente = $1 AND R.estado_receta <> 'A' `;

            const datosReceta = await bd.consultaBD(consulta, parametro);

            return datosReceta.rows;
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
        const indice = 4;

        //las columnas que se comparan con el signo "=" 
        //el valor de cada clave es el nombre de la columna en la base de datos
        const columnasNumericas = {
            Id: 'id_receta',
            Estado: 'estado_receta',
            UGC: 'CatalogoUGC.id_valor_catalogo',
            Modulo: 'nombre_modulo',
        };

        //las columnas que se comparan usando LIKE
        const columnasCadena = {
            Expediente: 'R.id_paciente',
            Paciente: 'R.nombre_paciente',
            FechaReceta: 'fecha_receta::Date',
            Hora: `TO_CHAR(R.fecha_receta, 'HH:mm')`,
            FechaAtendido: 'fecha_receta::Date',
            Medico: 'M.nombre_medico',
            UsuarioAtendido: 'usuario_aprueba',
            UsuarioAprueba: 'usuario_atiende',
        };

        Object.keys(datos).forEach(clave => {

            if (clave in columnasNumericas) {
                query += ` AND (${columnasNumericas[clave]} = $${indice})`;
                parametros.push(datos[clave]);
                indice++;

            } else if (clave in columnasCadena) {
                query += ` AND (${columnasCadena[clave]} LIKE $${indice})`;
                parametros.push(`%${datos[clave]}%`);
                indice++;

            } else if (clave == 'fechaInicio') {
                query += ` AND (fecha_receta::Date BETWEEN $${indice} AND $${indice+1})`;
                parametros.push(datos[clave]);
                parametros.push(datos['fechaFin']);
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
            const consulta = `SELECT id_valor_catalogo,valor_catalogo FROM valores_catalogo_medico  WHERE id_catalogo = 1 AND activo = TRUE`;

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
            const consulta = `SELECT nombre_modulo FROM receta_medica GROUP BY nombre_modulo`;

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
            const consulta = `SELECT estado_receta FROM receta_medica GROUP BY estado_receta HAVING estado_receta <> 'A'`;

            const resultado = await bd.consultaBD(consulta);

            return resultado.rows
        } catch (error) {
            throw error;
        }
    }
}

export const modeloReceta = new ModeloReceta();