/*
    Archivo: server.js
    Descripcion: archivo principal que contiene toda la configuracion del servidor de express
    Autor:
    Fecha creacion: 15/11/2024
    Version: 1.0.3
*/


//Importar las librerias
import express, { json } from 'express';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import session from 'express-session';
import { config } from 'dotenv';
config();

//Rutas
import loginRutas from './Routes/loginRutas.js';
import recetaRutas from './Routes/recetasRutas.js';
import etiquetasRutas from './Routes/etiquetasRutas.js';
import reportesRutas from './Routes/reportesRutas.js';
import bitacoraRutas from './Routes/bitacoraRutas.js'
import etiquetasLabRutas from './Routes/etiquetasPacienteRutas.js'

//Configuracion del server 
const app = express();
app.use(json())
app.use(session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 } // 1 hora de duración
}));
app.use(cookieParser());
app.use(compression());

//app.set('trust proxy', true); // Configuración para proxies confiables
const port = process.env.PORT || 3000
app.listen( port, () =>{
    console.log(`Servidor corriendo en el puerto ${port}`)
})


//Para cada endpoint se verifica el rol del usuario
app.use('/api', loginRutas);

//Rutas para mostrar todo lo relaciondo con recetas
app.use('/api', recetaRutas);

//Rutas para mostrar todo lo relacionado con etiquetas de medicamentos 
app.use('/api', etiquetasRutas);

//Rutas para mostrar todo lo relacionado con reportes
app.use('/api', reportesRutas);

//Rutas para mostrar todo lo relacionado con la bitacora de impresion de etiquetas
app.use('/api', bitacoraRutas);

//Rutas para mostrar todo lo relacionado con el ticket del paciente
app.use('/api', etiquetasLabRutas);