/*
    Archivo: errors.js
    Descripcion: este arhivo contiene un mensaje y codigo de error para cuando el servidor falle
    Autor:
    Fecha creacion: 2/12/2024
    Version: 1.0.0
*/
import { bd } from '../config/ConexionBD.js';

const handleServerError = async (err, req, res, next) => {
  try {
    const equipo = req.headers['x-forwarded-for'] ? req.headers['x-forwarded-for'].split(',')[0] : req.connection.remoteAddress;

    const parametros = [ err.message,
      req.originalUrl ,
      req.method ,
      req.user || 'Usuario no autenticado',
       equipo,
    ];
    
    // const query = `INSERT INTO error_app(mensaje_error, url_endpoint, metodo_http, nombre_usuario, ip_equipo)
    // VALUES( $1, $2, $3, $4, $5)`;

    // await bd.consultaBD(query, parametros);
    console.log(err);

  } catch (dbError) {
    console.error("Error guardando en la BD:", dbError);
  }
  
  res.status(500).json({
    message: "Ocurrió un problema en el servidor. Por favor, intente nuevamente más tarde. Si el problema persiste contacte al soporte técnico."
  });
}

export { handleServerError };