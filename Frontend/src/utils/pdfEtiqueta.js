/*
    Archivo: pdfEtiqueta.js
    Descripcion: contiene las funciones para generar el pdf de las etiquetas
    Autor:
    Fecha creacion: 19/12/2024
    Version: 2.0.5
*/

import { jsPDF } from "jspdf";

import logo1 from '../assets/Logo1.png';
import logo2 from '../assets/Logo2.jpeg';


/**
   * Contiene la configuracion general para crear las etiquetas de tipo 1.
*/
export async function generateDocLargeLabels(labelConfig) {
    const config = {
        largeLabelWidth: 10,
        largeLabelHeight: 5.66,
        margin: 0.5,
        pageWidth: 21.59,
    };

    const doc = new jsPDF({
        unit: 'cm',
        format: 'letter',
        orientation: 'portrait',
    });

    doc.setFont("Helvetica");

    const pageHeight = doc.internal.pageSize.height;
    let yPosition = config.margin;
    let xPosition = config.margin;

    const logo1Base64 = await loadImageAsBase64(logo1);
    const logo2Base64 = await loadImageAsBase64(logo2);

    labelConfig.forEach(label => {
        for (let i = 0; i < (label.cantidad || 1); i++) {
            if (xPosition + config.largeLabelWidth + config.margin > config.pageWidth) {
                xPosition = config.margin;
                yPosition += config.largeLabelHeight + config.margin;
            }

            if (yPosition > pageHeight - (config.largeLabelHeight + 2)) {
                doc.addPage();
                yPosition = config.margin;
                xPosition = config.margin;
            }

            generateLargeLabel(doc, label, xPosition, yPosition, config, logo2Base64, logo1Base64);

            xPosition += config.largeLabelWidth + config.margin;
        }
    });

    return doc.output('blob');
}

/**
   * Contiene la configuracion general para crear las etiquetas de tipo 2.
*/
export async function generateDocSmallLabels(labelConfig) {
    const config = {
        width: 5,
        height: 3,
        margin: 0.5,
        pageWidth: 21.59,
    };

    const doc = new jsPDF({
        unit: 'cm',
        format: [config.width, config.height],
        orientation: 'landscape',
    });

    doc.setFont("Helvetica");

    labelConfig.forEach((label, index) => {
        for (let i = 0; i < (label.cantidad || 1); i++) {

            //Para generar el pdf de las etiquetas para la impresora de etiquetas
            if (!(index === 0 && i === 0)) {
                doc.addPage([config.width, config.height]);
            }

            generateSmallLabel(doc, label, 0, 0, config);
        }
    });

    return doc.output('blob');
}

/**
   * Genera las etiquetas de tipo 2
*/
function generateSmallLabel(doc, data, x, y, config) {
    const textWidth = config.width - 0.4;
    const fontSize = calculateFontSize(doc, `Px: ${data.Paciente}`, textWidth, 9);


    doc.setFontSize(fontSize);
    const pacienteHeight = drawDynamicText(doc, `Px: `, formatearNombre(data.Paciente), x + 0.15, y + 0.2, textWidth, fontSize);

    const ExpedienteY = y + 0.2 + pacienteHeight + 0.05;
    const ExpedienteHeight = drawDynamicText(doc, `Ex: `, data.Expediente, x + 0.15, ExpedienteY, textWidth, fontSize);
 
    const medY = ExpedienteY + ExpedienteHeight + 0.05;
    const medicamentoHeight = drawDynamicText(doc, 'Mx: ', data.Descripcion, x + 0.15, medY, textWidth, fontSize);

    const dosisY = medY + medicamentoHeight + 0.05;
    drawDynamicText(doc, 'Dx: ', data.Dosis, x + 0.15, dosisY, textWidth, fontSize + 1, false, true);
}

/*
    Calcula el tamaño de letra que deberia tener un texto según el ancho disponible.
    @param  doc - la instancia de jsPDF
    @param {String} text - el texto para calcular el tamaño de fuente
    @param {Number} maxWidth - el ancho máximo que puede tener el texto 
    @param {Number} maxFontSize - el tamaño maximo de fuente del texto
    @param {Number} minFontSize - el tamaño minimo de fuente del texto
    @return el tamaño de la fuente que deberia de tener el texto
*/
function calculateFontSize(doc, text, maxWidth, maxFontSize = 8, minFontSize = 7) {
    let low = minFontSize, high = maxFontSize;
    let bestSize = minFontSize;

    while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        doc.setFontSize(mid);
        const width = doc.getTextWidth(text);

        if (width <= maxWidth) {
            bestSize = mid; // Mantener el tamaño si cabe
            low = mid + 1;  // Intentar con un tamaño mayor
        } else {
            high = mid - 1; // Intentar con un tamaño menor
        }
    }

    return bestSize;
}

/**
   * Funcion para generar las etiquetas de tipo 1.
*/
function generateLargeLabel(doc, data, x, y, config, logo2, logo1) {
    doc.setLineWidth(config.margin - 1.99);
    doc.rect(x, y, config.largeLabelWidth, config.largeLabelHeight);

    const centerX = x + config.largeLabelWidth / 2;

    doc.setFontSize(6);
    doc.text('HOSPITAL MARIA ESPECIALIDADES PEDIÁTRICAS', centerX, y + 0.5, { align: 'center' });
    doc.text('UNIDAD DE FARMACOTERAPIA', centerX, y + 0.79, { align: 'center' });
    doc.text('MEZCLAS INTRAVENOSAS Y REDUCCIONES', centerX, y + 1.1, { align: 'center' });
    doc.text('DE MEDICAMENTOS', centerX, y + 1.3, { align: 'center' });
    doc.text('DGC/UGA-D-FARM-FDU/XXXXXX', centerX, y + 1.6, { align: 'center' });

    doc.addImage(logo1, "PNG", x + 0.5, y + 0.2, 1.5, 1.5);
    doc.addImage(logo2, "JPEG", centerX + 3, y + 0.5, 1.3, 1.3);

    const fontSize = 7
    doc.setFontSize(fontSize);

    const textWidth = config.largeLabelWidth - 0.4;

    doc.setFont("helvetica", "normal"); 
    doc.text("Paciente:", x + 0.2, y + 2.10);
    
    doc.setFont("helvetica", "bold"); 
    doc.text(formatearNombre(data.Paciente), x + doc.getTextWidth("Paciente: ") + 0.2, y + 2.10);
    
    doc.setFont("helvetica", "normal"); 
    
    doc.text(`Médico: ${formatearNombre(data.Medico)}`, x + 0.2, y + 2.38);

    drawDynamicText(doc, 'Expediente: ', data.Expediente, x + 0.2, y + 2.65, textWidth - 3.3, fontSize);

    const salaText = data.Sala ? data.Sala : ' '; //Si la sala no esta definida
    drawDynamicText(doc, 'Sala: ', salaText, x + 4.8, y + 2.6, textWidth - 5.4, fontSize);

    let medY = y + 2.9;

    const medicamentoHeight = drawDynamicText(doc, 'Medicamento: ', data.medicamento, x + 0.2, medY, textWidth, fontSize, true);
    
    medY += medicamentoHeight > 0.4 ? medicamentoHeight + 0.1 : 0.3;

    doc.setFont("helvetica", "normal"); 
    
    const dosisHeight = drawDynamicText(doc, 'Dosis: ', data.Dosis, x + 0.2, medY, textWidth, fontSize);

    medY += dosisHeight > 0.4 ? dosisHeight + 0.1 : 0.3;

    drawDynamicText(doc, 'Especificación: ', data.preparacion, x + 0.2, medY, textWidth, fontSize);

    doc.setFontSize(fontSize);
    doc.text(`Dosis preparadas: ${data.dosisPrep}`, x + 0.2, y + 5.1);
    doc.text(`Usar antes de: ${data.estabilidad.label}`, x + 4, y + 5.1);

    const bottomY = y + config.largeLabelHeight;

    doc.text('Fecha:', x + 0.2, bottomY - 0.25);
    doc.line(x + 1.2, bottomY - 0.25, x + 4.5, bottomY - 0.25);

    doc.text('Hora:', x + config.largeLabelWidth / 2, bottomY - 0.25);
    doc.line(x + config.largeLabelWidth / 2 + 1, bottomY - 0.25,
        x + config.largeLabelWidth - 0.25, bottomY - 0.25);
}


/*
    Crea una linea de texto en el documento PDF con un tamaño de fuente ajustado para que quepa en el ancho especificado.
    @param  doc - la instancia de jsPDF
    @param {String} label - el texto fijo que se desea mostrar
    @param {String} value - el texto dinámico que se desea mostrar
    @param {Number} labelX - la posición en X del texto fijo
    @param {Number} labelY - la posición en Y del texto fijo
    @param {Number} maxTotalWidth - el ancho máximo que puede tener eñ texto 
    @param {Number} labelFontSize - el tamaño de fuente del texto fijo
*/
function drawDynamicText(doc, label, value, labelX, labelY, maxTotalWidth, labelFontSize, darkText = false, sameSize = false) {
    doc.setFontSize(labelFontSize);
    const labelWidth = doc.getTextWidth(label);

    const maxValueWidth = maxTotalWidth - labelWidth - 0.1;

     const maxFirstLineWidth = maxTotalWidth - labelWidth;
    const maxOtherLinesWidth = maxTotalWidth;

    const adjustedFontSize = sameSize ? labelFontSize : calculateFontSize(doc, value, maxValueWidth, labelFontSize);
    const lineHeight = adjustedFontSize * 0.039;
    
    doc.setFontSize(adjustedFontSize);

    // Dividir el texto en líneas si excede el ancho máximo
    doc.text(label, labelX, labelY);

    doc.setFontSize(adjustedFontSize);
    if (darkText) {
        doc.setFont("helvetica", "bold");
    }
    // Dividir el texto en líneas si excede el ancho máximo
    const words = value.split(' ');
    let lines = [];
    let currentLine = words[0];
    let isFirstLine = true;

    for (let i = 1; i < words.length; i++) {
        const testLine = currentLine + ' ' + words[i];
        const currentMaxWidth = isFirstLine ? maxFirstLineWidth : maxOtherLinesWidth;
        const testWidth = doc.getTextWidth(testLine);


        if (testWidth > currentMaxWidth) {
            lines.push(currentLine);
            currentLine = words[i];
            isFirstLine = false;
        } else {
            currentLine = testLine;
        }

    }
    lines.push(currentLine);

    if (lines.length > 0) {
        doc.text(lines[0], labelX + labelWidth, labelY);
    }
    for (let i = 1; i < lines.length; i++) {
        doc.text(lines[i], labelX, labelY + i * lineHeight);
    }

    return lines.length * lineHeight;
}

/*
    Funcion para cargar una imagen y convertirla en base64
*/
async function loadImageAsBase64(imagePath) {
    const response = await fetch(imagePath);
    const blob = await response.blob();
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
    });
}

export function formatearNombre(nombre) {
  const formateado = nombre
    .toLowerCase()
    .split(' ')
    .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ');

  return formateado;
}