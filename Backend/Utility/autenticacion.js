/*
    Archivo: autenticacion.js
    Descripcion: contiene las funciones para crear tokens de autenticacion y verificar el rol de los usuarios
    Autor:
    Fecha creacion: 15/11/2024
    Version: 1.0.2 
*/

import pkg from 'jsonwebtoken';
const { sign, verify, } = pkg;

const claveSecreta = process.env.SECRET;

//Permisos que puede tener cada rol de usuario
const permisosPorRol = {
  1: new Set([ 'Farmacéutico', 'Enfermería', 'Médico']), //Permiso para acceder a todo lo relacionado con la impresion de etiquetas y reportes
  2: new Set(['Farmacéutico']), //Permiso para ver el historial de impresion de etiquetas
};

function obtenerPermisos(rol) {
  const permisos = [];
  for (const [numero, roles] of Object.entries(permisosPorRol)) {
    if (roles.has(rol)) {
      permisos.push(Number(numero));
    }
  }
  return permisos;
}

export function generarTOKEN(usuario, rol) {
  const permisos = obtenerPermisos(rol) ;

  const payload = {
    usuario,
    rol,
    permisos,
  };

  const token = sign(payload, claveSecreta, { expiresIn: '8h' }); 
  return { token, permisos };
}

export function usuarioTOKEN(token) {
  try {
    const decodificado = verify(token, claveSecreta);

    return decodificado.usuario;
  } catch (error) {
    return null;
  }
}

/* middleware para verificar los permisos de un usuario
@param permisoRequerido es el numero del permiso que se debe tener para acceder a esa ruta
return el nombre del usuario
throws errores de autenticación si el token no es válido, expirió no existe o el usuario no tiene los permisos necesarios
*/
export const verificarPermisos = (permisoRequerido) => {
  return (req, res, next) => {
    const token = req.cookies.authToken;
    const entorno = req.entorno;

    if (!token) {
      return res.status(401).json({ message: "Acceso no autorizado. Token no proporcionado." });
    }

    try {
      const decodificado = verify(token, claveSecreta);

      if (!decodificado.permisos.includes(permisoRequerido)) {
        if (!req.session) { req.session.destroy(); };
        return res.status(403).json({ message: "Acceso denegado: No tiene los permisos necesarios para esta ruta." });
      }

      if (entorno === 'testing' && !decodificado.permisos.includes(3)) {
        return res.status(403).json({ mensaje: 'Solo los administradores pueden acceder al entorno de pruebas.' });
      }

      req.user = decodificado.usuario;
      next();
    } catch (error) {
      return res.status(401).json({ message: "Token inválido o expirado." });
    }
  };
};


