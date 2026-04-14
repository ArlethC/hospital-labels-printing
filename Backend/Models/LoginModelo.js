/*
    Archivo: loginModelo.js
    Descripcion: maneja las consultas a la BD para el inicio de sesion de los usuarios
    Fecha creacion: 14/11/2024
    Version: 1.0.1
*/
import { bd } from '../config/ConexionBD.js';
import bcrypt from 'bcrypt';

class ModeloLogin {
    constructor() { }

    async recuperarRolUsuario(usuario) {
        try {
            const parametros = [ usuario ];

            const consulta = `SELECT nombre_rol 
FROM rol_usuario as rolU INNER JOIN roles as rol
 ON rolU.id_rol = rol.id_rol
WHERE rolU.nombre_usuario = $1`;

            const rol = await bd.consultaBD(consulta, parametros);

            return rol.rows?.[0]?.nombre_rol || null;
        } catch (error) {
            throw error;
        }
    }

    async validarUsuario(usuario, contrasena) {
        try {
            const parametros = [ usuario ];

            const consulta = `SELECT password_hash 
FROM usuarios
WHERE nombre_usuario = $1`;

            const password = await bd.consultaBD(consulta, parametros);

            if(password.rows.length == 0){
                throw new Error('Usuario incorrecto');
            }else{

                const esValida = await bcrypt.compare(contrasena, password.rows[0].password_hash);
                
                if(!esValida){
                    throw new Error('Contraseña incorrecta');
                }

                // if(password.rows[0].password_hash !== contrasena){
                //     throw new Error('Contraseña incorrecta');
                // }
            }

        } catch (error) {
            throw error;
        }
    }

}

export const modeloLogin = new ModeloLogin();