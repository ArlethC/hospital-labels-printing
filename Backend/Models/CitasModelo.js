import { bd } from '../config/ConexionBD.js';
import Joi from 'joi';

class ModeloCita {
    constructor() { };

    async citasPaciente(idReceta) {
        try {
            const datosReceta = await this.datosCita(idReceta);

            if (datosReceta.length == 0) {
                return { error: 'La receta no existe' };
            }

            const parametros = [datosReceta[0].expediente];

            const consulta1 = `SELECT Cita.fecha_cita , EspC.nombre_especialidad as especialidad, MedC.nombre_medico as medico
FROM cita_medica Cita INNER JOIN
     medicos MedC ON MedC.id_medico = Cita.id_medico INNER JOIN
     especialidades EspC ON MedC.id_especialidad = EspC.id_especialidad
WHERE (cancelada IS NULL OR cancelada <> TRUE) AND id_paciente = $1 AND Cita.fecha_cita >= NOW()::Date
ORDER BY Cita.fecha_cita`;

            const consulta2 = `SELECT OQ.fecha_propuesta AS fecha_cita, ch.valor_catalogo AS ugc, CM.nombre_medico AS medico
FROM cita_quirurgica OQ INNER JoiN 
(SELECT id_valor_catalogo,valor_catalogo  FROM valores_catalogo_medico  WHERE id_catalogo = 1) CH ON CH.id_valor_catalogo = OQ.id_unidad_gestion_clinica INNER JoiN
  medicos CM ON CM.id_medico = OQ.id_medico
WHERE fecha_propuesta IS NOT NULL AND cancelada <> TRUE AND OQ.id_paciente = $1 AND OQ.fecha_propuesta >= NOW()::Date
ORDER BY OQ.fecha_propuesta`;

            const citasMedicas = await bd.consultaBD(consulta1, parametros);

            citasMedicas.rows.forEach(item => {
                const [year, month, day] = item.fecha_cita.toISOString().slice(0, 10).split('-');
                item.fecha_cita = `${day}/${month}/${year}`;
            });

            const citasQuirurgicas = await bd.consultaBD(consulta2, parametros);

            citasQuirurgicas.rows.forEach(item => {
                const [year, month, day] = item.fecha_cita.toISOString().slice(0, 10).split('-');
                item.fecha_cita = `${day}/${month}/${year}`;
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
            const parametro = [idReceta];
            const consulta = `SELECT R.id_paciente AS expediente
FROM receta_medica R
WHERE  R.id_receta = $1 AND R.estado_receta <> 'A' `;

            const datosReceta = await bd.consultaBD(consulta, parametro);

            return datosReceta.rows;
        } catch (error) {
            throw error;
        }
    }



}


export const modeloCita = new ModeloCita()
