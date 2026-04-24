/*
    Archivo: validacion.jsx
    Descripcion: contiene una funcion para validar los datos ingresados por el usuario
    Autor:
    Fecha creacion: 12/12/2024
    Version: 1.0.3
*/

/**
   * Valida los filtros para las recetas.
*/
export const validarFiltros = (filtros) => {
    let errores = '  ';

    if (filtros.id && (parseInt(filtros.id, 10) <= 0 || isNaN(filtros.id))) {
        errores += 'El número de receta debe ser mayor que cero.\n';
    }

    if (filtros.expediente && !/^[0-9]+$/.test(filtros.expediente.trim())) {
        errores += 'El expediente debe contener solo números.\n';
    }

    if (filtros.paciente && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.paciente.trim())) {
        errores += 'El nombre del paciente tiene caracteres no válidos.\n';
    }

    if (filtros.estado && !/^[a-zA-Z]$/.test(filtros.estado.trim())) {
        errores += 'El estado debe ser una letra.\n';
    }

    if (filtros.medico && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.medico.trim())) {
        errores += 'El nombre del médico tiene caracteres no válidos.\n';
    }

    if (filtros.fecha_receta && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha_receta.trim())) {
        errores += 'La fecha de la receta no esta en el formato correcto.\n';
    }

    if (filtros.hora && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(filtros.hora.trim())) {
        errores += 'La hora no esta en el formato correcto.\n';
    }

    if (filtros.fecha_atendido && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha_atendido.trim())) {
        errores += 'La fecha atendido no esta en el formato correcto.\n';
    }

    if (filtros.ugc && parseInt(filtros.ugc, 10) <= 0) {
        errores += 'El código de UGC ser mayor que cero.\n';
    }

    if ((filtros.usuario_aprueba || filtros.usuario_atendido) && (!/^\w+$/.test(filtros.usuario_atendido) || !/^\w+$/.test(filtros.usuario_aprueba))) {
        errores += 'El nombre de usuario debe ser solo una palabra.\n';
    }

    if (filtros.modulo && filtros.modulo.length > 2) {
        errores += 'El módulo debe tener dos caracteres.\n';
    }

    if (filtros.fecha_inicio && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha_inicio.trim())) {
        errores += 'Fecha inicio no esta en el formato correcto.\n';
    }

    if (filtros.fecha_fin && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha_fin.trim())) {
        errores += 'Fecha fin no esta en el formato correcto.\n';
    }

    if ((filtros.fecha_inicio && !filtros.fecha_fin) || (!filtros.fecha_inicio && filtros.fecha_fin)) {
        errores += 'Debe ingresar valores para fecha fin y fecha inicio.\n';
    }

    if (filtros.fecha_inicio && filtros.fecha_fin) {
        const fecha_inicio = new Date(filtros.fecha_inicio);
        const fecha_fin = new Date(filtros.fecha_fin);
        if (fecha_fin < fecha_inicio) {
            errores += 'Fecha inicio no puede ser mayor que la fecha fin.\n';
        }
    }

    return errores.trim();
};

/**
   * Valida los filtros para el historial de etiquetas impresas.
*/
export const validarFiltrosHistorial = (filtros) => {
    let errores = '  ';

    if (filtros.usuario_creacion && !/^\w+$/.test(filtros.usuario_creacion)) {
        errores += 'El nombre de usuario debe ser solo una palabra.\n';
    }

    if (filtros.equipo && !/^(\d{1,3}(\.|$)){1,4}$/.test(filtros.equipo)) {
        errores += 'El formato del campo equipo no es válido.\n';
    }

    if (filtros.fechaCreacion && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha_creacion.trim())) {
        errores += 'La fecha no está en el formato correcto.\n';
    }

    if (filtros.id_receta && (parseInt(filtros.id_receta, 10) <= 0 || isNaN(filtros.id_receta))) {
        errores += 'El número de receta debe ser mayor que cero.\n';
    }

    return errores.trim();
};

/**
   * Valida los filtros para la lista de pacientes.
*/
export const validarFiltrosPacientes = (filtros) => {
    let errores = '  ';

    if (filtros.orden_servicio && !/^[Pp]\d+$/.test(filtros.orden_servicio)) {
        errores += 'La orden de servicio debe iniciar con la letra P seguida de números.\n';
    }

    if (filtros.cod_expediente && !/^[0-9]+$/.test(filtros.cod_expediente)) {
        errores += 'El expediente debe contener solo números.\n';
    }

    if (filtros.nombre_paciente && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.nombre_paciente)) {
        errores += 'El nombre del paciente tiene caracteres no válidos.\n';
    }

    if (filtros.fechaCita && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fecha_cita.trim())) {
        errores += 'La fecha no está en el formato correcto.\n';
    }
    if (filtros.doctor_ingresa && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.doctor_ingresa)) {
        errores += 'El nombre del doctor tiene caracteres no válidos.\n';
    }
    if (filtros.UGC && (parseInt(filtros.ugc, 10) <= 0 || isNaN(filtros.ugc))) {
        errores += 'El código de UGC ser mayor que cero.\n';
    }

    return errores.trim();
};

/**
   * Valida los filtros para el reporte 2.
*/
export const validarReporte = (filtros) => {
    let errores = '  ';

    if (filtros.id && (parseInt(filtros.id, 10) <= 0 || isNaN(filtros.id))) {
        errores += 'El número de receta debe ser mayor que cero.\n';
    }

    if (filtros.expediente && !/^[0-9]+$/.test(filtros.expediente.trim())) {
        errores += 'El expediente debe contener solo números.\n';
    }

    if (filtros.paciente && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.paciente.trim())) {
        errores += 'El nombre del paciente tiene caracteres no válidos.\n';
    }

    return errores.trim();
};

// Elimina los elementos que sean cadenas vacías o contengan solo espacios
export const limpiarValoresVacios = (filtros) => {
    const nuevo = Object.fromEntries(
        Object.entries(filtros).filter(([_clave, valor]) =>
            typeof valor === 'string' ? valor.trim() !== '' : valor !== ''
        ))
    return nuevo
};

/*
    Funcion para hacer todas las validaciones cuando se aplican filtros en una tabla que usa paginacion.
    @param  {Object} filtros - objeto que contiene los filtros
    @param {function} validarFiltros - valida el valor de cada uno de los filtros
    @param {function} actualizarDatos - actualiza los datos filtrados en la tabla
    @param {Number} rowsPerPage - el numero de filas de la tabla
    @param {Object} setFiltros -  para cambiar el estado de los filtros
    @param {Object} setPage -  cambia el numero de pagina de la tabla
    @return el tamaño de la fuente que deberia de tener el texto
*/
export const aplicarFiltrosGenerico = async (
    filtros,
    validarFiltros,     // función de validación
    actualizarDatos,    // función para actualizar datos
    rowsPerPage,
    setFiltros,
    setPage,
    setNotification,
    verificarStorage = false //esto solo se necesita en la lista de recetas,
) => {
    const nuevo = limpiarValoresVacios(filtros);
    const mensaje = validarFiltros(nuevo);

    if (mensaje.trim().length > 0) {
        setNotification({
            open: true,
            message: mensaje,
            severity: 'error'
        });
        return;
    }

    delete nuevo['permissionEnabled'];

    if (Object.keys(nuevo).length === 0) {

        if (sessionStorage.getItem('more') === 'true' && verificarStorage) {
            await actualizarDatos(1, rowsPerPage);
            return;
        };

        await actualizarDatos(1, rowsPerPage);
        setNotification({
            open: true,
            message: 'No se aplicaron filtros. Mostrando todos los registros disponibles.',
            severity: 'warning'
        });
        return;
    }

    setFiltros(nuevo);
    setPage(0);
    await actualizarDatos(1, rowsPerPage, nuevo);
};
