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

    if (filtros.Id && (parseInt(filtros.Id, 10) <= 0 || isNaN(filtros.Id))) {
        errores += 'El número de receta debe ser mayor que cero.\n';
    }

    if (filtros.Expediente && !/^[0-9]+$/.test(filtros.Expediente.trim())) {
        errores += 'El expediente debe contener solo números.\n';
    }

    if (filtros.Paciente && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.Paciente.trim())) {
        errores += 'El nombre del paciente tiene caracteres no válidos.\n';
    }

    if (filtros.Estado && !/^[a-zA-Z]$/.test(filtros.Estado.trim())) {
        errores += 'El estado debe ser una letra.\n';
    }

    if (filtros.Medico && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.Medico.trim())) {
        errores += 'El nombre del médico tiene caracteres no válidos.\n';
    }

    if (filtros.FechaReceta && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.FechaReceta.trim())) {
        errores += 'La fecha de la receta no esta en el formato correcto.\n';
    }

    if (filtros.Hora && !/^([01]\d|2[0-3]):([0-5]\d)$/.test(filtros.Hora.trim())) {
        errores += 'La hora no esta en el formato correcto.\n';
    }

    if (filtros.FechaAtendido && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.FechaAtendido.trim())) {
        errores += 'La fecha atendido no esta en el formato correcto.\n';
    }

    if (filtros.UGC && parseInt(filtros.UGC, 10) <= 0) {
        errores += 'El código de UGC ser mayor que cero.\n';
    }

    if ((filtros.UsuarioAprueba || filtros.UsuarioAtendido) && (!/^\w+$/.test(filtros.UsuarioAtendido) || !/^\w+$/.test(filtros.UsuarioAprueba))) {
        errores += 'El nombre de usuario debe ser solo una palabra.\n';
    }

    if (filtros.Modulo && filtros.Modulo.length > 2) {
        errores += 'El módulo debe tener dos caracteres.\n';
    }

    if (filtros.fechaInicio && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fechaInicio.trim())) {
        errores += 'Fecha inicio no esta en el formato correcto.\n';
    }

    if (filtros.fechaFin && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fechaFin.trim())) {
        errores += 'Fecha fin no esta en el formato correcto.\n';
    }

    if ((filtros.fechaInicio && !filtros.fechaFin) || (!filtros.fechaInicio && filtros.fechaFin)) {
        errores += 'Debe ingresar valores para fecha fin y fecha inicio.\n';
    }

    if (filtros.fechaInicio && filtros.fechaFin) {
        const fechaInicio = new Date(filtros.fechaInicio);
        const fechaFin = new Date(filtros.fechaFin);
        if (fechaFin < fechaInicio) {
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

    if (filtros.usuarioCreacion && !/^\w+$/.test(filtros.usuarioCreacion)) {
        errores += 'El nombre de usuario debe ser solo una palabra.\n';
    }

    if (filtros.equipo && !/^(\d{1,3}(\.|$)){1,4}$/.test(filtros.equipo)) {
        errores += 'El formato del campo equipo no es válido.\n';
    }

    if (filtros.fechaCreacion && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fechaCreacion.trim())) {
        errores += 'La fecha no está en el formato correcto.\n';
    }

    if (filtros.idReceta && (parseInt(filtros.idReceta, 10) <= 0 || isNaN(filtros.idReceta))) {
        errores += 'El número de receta debe ser mayor que cero.\n';
    }

    return errores.trim();
};

/**
   * Valida los filtros para la lista de pacientes.
*/
export const validarFiltrosPacientes = (filtros) => {
    let errores = '  ';

    if (filtros.ordenServicio && !/^[Pp]\d+$/.test(filtros.ordenServicio)) {
        errores += 'La orden de servicio debe iniciar con la letra P seguida de números.\n';
    }

    if (filtros.CodExpediente && !/^[0-9]+$/.test(filtros.CodExpediente)) {
        errores += 'El expediente debe contener solo números.\n';
    }

    if (filtros.NombrePaciente && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.NombrePaciente)) {
        errores += 'El nombre del paciente tiene caracteres no válidos.\n';
    }

    if (filtros.fechaCita && !/^\d{4}-\d{2}-\d{2}$/.test(filtros.fechaCita.trim())) {
        errores += 'La fecha no está en el formato correcto.\n';
    }
    if (filtros.DoctorIngresa && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.DoctorIngresa)) {
        errores += 'El nombre del doctor tiene caracteres no válidos.\n';
    }
    if (filtros.UGC && (parseInt(filtros.UGC, 10) <= 0 || isNaN(filtros.UGC))) {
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

    if (filtros.Expediente && !/^[0-9]+$/.test(filtros.Expediente.trim())) {
        errores += 'El expediente debe contener solo números.\n';
    }

    if (filtros.Paciente && !/^[a-zA-ZáéíóúÁÉÍÓÚñÑ' -]+$/.test(filtros.Paciente.trim())) {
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
