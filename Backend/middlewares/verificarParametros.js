import { verificarPermisos } from "../Utility/autenticacion.js";
import { modeloReporte } from '../Models/ReportesModelo.js';

//Middleware que verifica el parámetro 'more=true' para verificar si se tienen los permisos para acceder a recetas de más de 6 días
export function middlewareIfMoreTrue(req, res, next) {
    if (req.query.more === 'true') {
        return verificarPermisos(1)(req, res, next);
    } else {
        next();
    }
}

//Middleware para validar los datos antes de generar el pdf de la etiqueta1 según la sala seleccionada
export async function reporteEtiqueta1(req, res, next) {
    try {
        const idSala = parseInt(req.params.id, 10);

        if (!idSala || idSala < 0) {
            return res.status(400).json({ message: "Identificador de sala debe ser un número entero positivo" });
        }

        const reporte = await modeloReporte.obtenerReporteEtiqueta1( idSala);

        if (reporte.length === 0) {
            return res.status(204).json({ message: "No hay datos para generar este reporte" });
        }

        const nombreSala = await modeloReporte.obtenerNombreSala( idSala);

        req.nombreSala = nombreSala;
        req.reporte = reporte;

        next();
    } catch (error) {
        next(error);
    }
}