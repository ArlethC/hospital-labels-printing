/*
    Archivo: paginacion.js
    Descripcion: contiene un middleware para abstraer la lógica de la paginación de datos
    Autor:
    Fecha creacion: 19/11/2024
    Version: 1.0.0 
*/

export const paginacion = (req, res, next) => {
    let pag = parseInt( req.query.pag, 10) || 1;
    let limite  = parseInt( req.query.limit, 10 ) || 10;

    if(pag < 0){
        pag = 1;
    }
    if(limite < 0){
        limite = 10;
    }
    
    const offset = (pag - 1)*limite;

    req.paginacion = {
        pag,
        limite,
        offset
    };
    next();
}