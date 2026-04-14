/*
    Archivo: ConexionBD.js
    Descripcion: Contienen la configuracion de la conexion a la base de datos
    Autor:
    Fecha creacion: 13/11/2024
    Version: 1.0.1
*/

import pkg from 'pg';
const { Client , Pool } = pkg;
import { config } from 'dotenv';


class ConexionBD {

    constructor() {
        config();
        this.postgreConfig = {
            user: process.env.DB_USUARIO,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_DATABASE,
            host: process.env.DB_HOST,
            // options: {
            //     encrypt: false,
            //     trustServerCertificate: true 
            // }
        }

        this.poolconexiones = null
    }

    /*
        Valida el inicio de sesion de un usuario
        @param {String} usuario nombre de un usuario
        @param {String} contrasena contraseña del usuario
        @throws Errores de conexion a base de datos
    */
    async validarUsuario(usuario, contrasena) {
        try {
            const usuarioConf = JSON.parse(JSON.stringify(this.postgreConfig));

            usuarioConf.user = usuario;
            usuarioConf.password = contrasena;

            const cliente = new Client(usuarioConf);

            await cliente.connect();
            await cliente.end();

        } catch (err) {
            console.error(err);
            throw err;
        }
    }

    async obtenerPoolConexiones() {
        try {
            const pool = await new Pool(this.postgreConfig).connect() ;

            this.poolconexiones = pool;
        } catch (err) {
            throw err;
        }
    }

    /*
        Realiza una consulta a la  base de datos
        @param {String} consultaSQL es una consulta a la BD
        @param {Object} parametrosSQL es un arreglo de diccionarios, cada diccionario
            es un parametro de la consulta y tiene la siguiente estructura:
            { nombre: 'nombre del parametro', valor: 'el valor del parametro'}
        @return solicitud una conexion a la BD 
        @throws Errores de conexion a base de datos
    */
    async consultaBD(consulta, parametros) {
        try {
            if (!this.poolconexiones) {
                await this.obtenerPoolConexiones();
            }

            const resultado = await this.poolconexiones.query(consulta, parametros)

            return resultado;
        } catch (error) {
            throw error;
        }
    }

}

export const bd = new ConexionBD;