/*
    Archivo: etiquetaLabControlador.js
    Descripcion: contiene las funciones para los datos necesarios para crear la etiqueta de laboratorio
    Fecha creacion: 26/11/2024
    Version: 1.0.0
*/

import { mEtiqLab } from "../Models/EtiquetasPacienteModelo.js";
import { jsPDF } from "jspdf";
import bwipjs from 'bwip-js';
import { MENSAJES } from "../config/constantes.js";


export async function pacientes(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;

        const listaPacientes = await mEtiqLab.obtenerListaPacientes(offset, limite);

        if (!listaPacientes.pacientes.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: listaPacientes.pacientes,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(listaPacientes.totalRows / limite),
                total: listaPacientes.totalRows,
                maxPag: limite,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function filtrarPacientes(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;
        const filtros = req.body; 

        if(Object.keys(filtros).length == 0){
            return res.status(200).json({message: MENSAJES.SIN_FILTROS});
        }

        const datosValidados = mEtiqLab.validarDatos(filtros);

        if (datosValidados.error) {
            return res.status(400).json({ m: datosValidados.error.details })
        }

        const listaPacientes = await mEtiqLab.obtenerListaPacientes(offset, limite, filtros );

        if (!listaPacientes.pacientes.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: listaPacientes.pacientes,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(listaPacientes.totalRows / limite),
                total: listaPacientes.totalRows,
                maxPag: limite,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function etiquetaPaciente(req, res, next) {
    try {
        const idOrden = req.params.id;

        if (!idOrden || !/^P\d+$/.test(idOrden)) {
            return res.status(400).json({ message: "El identificador de orden de hospitalización no tiene el formato correcto" });
        };

        const datosPaciente = await mEtiqLab.obtenerDatosPaciente( idOrden);
        
        if (!datosPaciente) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        };

        const codBarras = await generateBarcode(datosPaciente.cod_expediente);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename=ticketPaciente.pdf');

        const doc = new jsPDF({
            orientation: "landscape",
            unit: "mm", // Usa milimetros como unidad de medida
            format: [50, 25],  // Tamaño de la hoja 50 x 25 milimetros
        });

        doc.setFont("Helvetica");

        doc.setFontSize(6);
        doc.text('Hospital Rios', 0.7, 2);

        doc.text(`${datosPaciente.fecha_ingreso.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })}`, 33, 2);
        doc.text(`${datosPaciente.nombre_paciente}`, 0.7, 4.4);

        doc.text(`${datosPaciente.orden_servicio}`, 0.7, 6.6);


        if (datosPaciente.edad < 1 ) {
            const edad = Math.floor(datosPaciente.edad * 12);
            doc.text(`${edad} meses`, 39, 24);
        }else{
            const edad = Math.trunc(datosPaciente.edad);
            doc.text(`${edad} años`, 39, 24);
        };

        doc.text(`${datosPaciente.ugc}`, 0.7, 24);

        doc.addImage(codBarras, "SGV", 5, 8, 40, 13);

        const pdfOutput = doc.output("arraybuffer");
        res.send(Buffer.from(pdfOutput));
    } catch (error) {
        next(error);
    }
};

async function generateBarcode(data) {
    return new Promise((resolve, reject) => {
        bwipjs.toBuffer({
            bcid: 'code128',
            text: data,
            scale: 6,
            height: 15,
            includetext: true,
            textxalign: 'center',
            textsize: 8,
            textyalign: 'below'
        }, (err, png) => {
            if (err) { reject(err); }
            else {
                const base64Image = `data:image/png;base64,${png.toString("base64")}`;
                resolve(base64Image);
            }
        });
    });
}