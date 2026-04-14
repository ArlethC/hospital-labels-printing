/*
    Archivo: reportesControlador.js
    Descripcion: hace las validaciones para poder generar los reportes de etiquetas generadas
    Fecha creacion: 26/11/2024
    Version: 1.0.1
*/

import { jsPDF } from "jspdf";
import 'jspdf-autotable';
import sharp from 'sharp';

import { modeloReporte } from '../Models/ReportesModelo.js';
import { MENSAJES } from "../config/constantes.js";

export async function reporteEtiqueta2(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;
        const reporte = await modeloReporte.obtenerReporteEtiqueta2( limite, offset);

        if (reporte.length < 0) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: reporte.registros,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(reporte.totalRows / limite),
                total: reporte.totalRows,
                maxPag: limite,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function reporteEtiqueta2Filtrado(req, res, next) {
    try {
        const { pag, limite, offset } = req.paginacion;
        const filtros = req.body;

        if (Object.keys(filtros).length == 0) {
            return res.status(200).json({ message: MENSAJES.SIN_FILTROS });
        };

        const datosValidados = modeloReporte.validarDatos(filtros);

        if (datosValidados.error) {
            return res.status(400).json({ message: datosValidados.error.details[0].message })
        }

        const datos = await modeloReporte.obtenerReporteEtiqueta2( limite, offset, filtros);

        if (!datos.registros.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json({
            datos: datos.registros,
            paginacion: {
                pagActual: pag,
                totalpags: Math.ceil(datos.totalRows / limite),
                total: datos.totalRows,
                maxPag: limite,
            },
        });
    } catch (error) {
        next(error);
    }
}

export async function obtenerSalas(req, res, next) {
    try {
        const areas = await modeloReporte.obtenerSalas();

        if (!areas.length) {
            return res.status(204).json({ message: MENSAJES.SIN_DATOS });
        }

        res.json(areas);
    } catch (error) {
        next(error);
    }
}

//Funcion para generar el pdf de los reportes de la etiqueta 1
export async function generarPDF(req, res, next) {
    try {
        const datos = req.reporte;
        const sala = req.nombreSala;
        const today = new Date();

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename=reporte1.pdf');

        const doc = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "letter",
        });

        doc.setFont("Helvetica", "normal");

        // Título del documento
        doc.setFontSize(9);
        doc.text(`HOSPITAL MARÍA, ESPECIALIDADES PEDIATRICAS 
DEPARTAMENTO DE FARMACOTERAPIA 
FARMACIA DOSIS UNITARIA 
CONTROL DIARIO DE PREPARACIONES INTRAVENOSAS 
DGC/UGA-D-FARM-FOU/R-XXX/V-001`,
            140, 20, { align: 'center' });

        doc.text(`SALA: ${sala}`, 18, 47, { align: 'left' });
        const formattedDate = today.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
        doc.text(`FECHA: ${formattedDate}`, 210, 47, { align: 'center' });

        const imgLeft = await loadImageAsBase64('./images/logo1.jpeg');
        const imgRight = await loadImageAsBase64('./images/logo2.jpeg');

        const imgWidth = 25;
        const imgHeight = 25;

        // Imagen izquierda
        doc.addImage(imgLeft, 'JEPG', 20, 10, imgWidth, imgHeight);

        // Imagen derecha
        doc.addImage(imgRight, 'JEPG', 270 - imgWidth - 20, 15, imgWidth, imgHeight - 5);


        const datosMod = datos.map((item, index) => ([
            index + 1,
            item['Expediente'] || '',
            item['Medico'] || '',
            item['Medicamento'] || '',
            item['Dosis'] || '',
            item['preparacion'] || '',
            item['dosisPreparadas'] || '',
            '',
            '',
            ''
        ]));

        doc.autoTable({
            head: [[' ', 'Paciente/Expediente', 'Médico', 'Medicamento', 'Dosis', 'Preparación', 'Jeringas preparadas', 'Hora de elaboración', 'Frascos utilizados', 'Obs']],
            body: datosMod,
            startY: 52,
            theme: 'grid',
            margin: { left: 11, right: 11, bottom: 20 },
            styles: {
                fontSize: 8,
                cellPadding: 1,
                minCellHeight: 22,
                valign: 'middle',
                halign: 'center',
                lineColor: [0, 0, 0],
                lineWidth: 0.1,
                textColor: [0, 0, 0]
            },
            headStyles: {
                fillColor: [255, 255, 255], // Relleno blanco
                textColor: [0, 0, 0], // Texto negro
                lineColor: [0, 0, 0], // Bordes negros
                lineWidth: 0.10, // Grosor del borde
            },
            columnStyles: {
                0: { cellWidth: 5, maxWidth: 5 }, // Ancho para la columna ID
                1: { cellWidth: 44, maxWidth: 44 }, // Ancho para la columna Paciente/expediente
                2: { cellWidth: 30.4, maxWidth: 30.4 }, // Ancho para la columna medico
                3: { cellWidth: 29, maxWidth: 29 }, // Ancho para la columna medicamento
                4: { cellWidth: 22, maxWidth: 22 }, // Ancho para dosis 
                5: { cellWidth: 33, maxWidth: 33 }, // Ancho para preparacion
                6: { cellWidth: 21, maxWidth: 21 },  // Ancho para jeringas prep
                7: { cellWidth: 23, maxWidth: 23 }, // Ancho para la columna hora
                8: { cellWidth: 20, maxWidth: 20 }, // Ancho para la columna frascos 
                9: { cellWidth: 30, maxWidth: 30 }, // Ancho para la columna obs
            }
        });

        doc.text(`RESPONSABLE FARMACIA:`, 38, 200, { align: 'center' });
        doc.line(61, 200, 160, 200);

        const pdfOutput = doc.output();
        res.send(Buffer.from(pdfOutput, 'binary'));
    } catch (error) {
        next(error);
    }
}

const loadImageAsBase64 = async (url) => {
    try {
        const data = await sharp(url)
            .resize(100)
            .toBuffer();
        return `data:image/png;base64,${data.toString('base64')}`;
    } catch (error) {
        throw new Error(`Error al cargar la imagen: ${error.message}`);
    }
};