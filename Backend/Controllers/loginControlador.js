/*
    Archivo: loginControlador.js
    Descripcion: Contiene la logica para gestionar las sesiones de los usuarios, como el inicio de sesión, validación de 
    credenciales, creacion de tokens de autenticación y cierre de sesión.
    Fecha creacion: 13/11/2024
    Version: 1.0.1 
*/

import { modeloLogin } from '../Models/LoginModelo.js';
import { generarTOKEN } from '../Utility/autenticacion.js';

export async function inicioSesion(req, res, next) {
    try {
        const { usuario, contrasena } = req.body;

        await modeloLogin.validarUsuario(usuario, contrasena);

        const rol = await modeloLogin.recuperarRolUsuario(usuario);

        if (!rol) {
            return res.status(422).json({ message: 'No tiene un rol asignado' });
        }

        const token = generarTOKEN(usuario, rol);

        if (!token || !token.token) {
            return res.status(500).json({ message: 'Error generando el token' });
        }

        res.cookie('authToken', token.token, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 24 * 60 * 60 * 1000 // 24 horas
        });

        res.status(200).json({ usuario: usuario, rol: token.permisos });
    } catch (err) {
        if (err.message == 'Contraseña incorrecta' || err.message == 'Usuario incorrecto') {   
            res.status(422).json({ message: err.message });  
        } else {
            next(err);
        }
    }
}

export async function cerrarSesion(req, res, next) {
    try {
        req.session.destroy;

        res.clearCookie('connect.sid');
        res.cookie('authToken', '', {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            expires: new Date(0),
        });
        res.json({ message: 'Sesion cerrada correctamente' });

    } catch (error) {
        next(err);
    }
}