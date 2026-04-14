/*
    Archivo: previaEtiquetas.jsx
    Descripcion: contiene un componente para mostrar los datos de las etiquetas a los usuarios antes de generar el pdf
    Autor:
    Fecha creacion: 19/12/2024
    Version: 1.0.2
*/

import { Card, CardContent, Box, Typography } from '@mui/material';


const MedicalLabelPreview = ({ formData = [], tipo }) => {
    if (Object.keys(formData).length === 0) {
        return null;
    }

    // Componente para crear una fila de información mas una linea
    const InfoRow = ({ label }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', flex: '2' }}>
            <Typography sx={{ fontWeight: 'bold', display: 'inline' }} variant="body2">{label}: </Typography>
            <Box sx={{ borderBottom: '1px solid black', width: '10rem', ml: '1rem' }} />
        </Box>
    );

    // Componente para crear una fila de información
    const UniqueRow = ({ label, data }) => (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography sx={{ fontWeight: 'bold', display: 'inline' }} variant="body2">{label}: </Typography>
            <Typography variant="body2" component="span" sx={{ ml: 1 }}>
                {data}
            </Typography>
        </Box>
    );

    // Componente para crear la vista previa de la etiqueta 1
    const CompleteLabelContent = () => (
        <Card sx={{
            mb: 2, border: '2px solid rgba(0, 0, 0, 0.12)',
            overflowX: 'auto',
            whiteSpace: 'nowrap',
        }}>

            <CardContent sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box sx={{ textAlign: 'center', mb: 2 }}>
                    <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        HOSPITAL MARIA ESPECIALIDADES PEDIÁTRICAS
                    </Typography>
                    <Typography variant="body2">UNIDAD DE FARMACOTERAPIA</Typography>
                    <Typography variant="body2">MEZCLAS INTRAVENOSAS Y REDUCCIONES DE MEDICAMENTOS</Typography>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                        DGC/UGA-D-FARM-FDU/XXXXXX
                    </Typography>
                </Box>

                <UniqueRow label="Paciente" data={formData.Paciente} />

                <UniqueRow label="Médico" data={formData.Medico} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', flex: '2' }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold', display: 'inline' }} >Expediente: </Typography>
                        <Typography variant="body2" component="span" sx={{ ml: 1 }}>
                            {formData.Expediente}
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', flex: '2' }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold', display: 'inline' }}>Sala: </Typography>
                        <Typography variant="body2" component="span" sx={{ ml: 1 }}>
                            {formData.Sala}
                        </Typography>
                    </Box>
                </Box>

                <UniqueRow label="Medicamento" data={formData.medicamento} />
                <UniqueRow label="Dosis" data={formData.Dosis} />
                <UniqueRow label="Especificación" data={formData.preparacion} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', flex: '2' }}>
                        <UniqueRow label="Dosis preparadas" data={formData.dosisPrep} />
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', flex: '2' }}>
                        <UniqueRow label="Usar antes de" data={formData.estabilidad.label} />
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                    <InfoRow label="Fecha" />
                    <InfoRow label="Hora" />
                </Box>

            </CardContent >
        </Card >
    );

    // Componente para crear la vista previa de la etiqueta 2
    const SimpleLabelContent = () => (
        <Card sx={{
            width: '70%', border: '2px solid rgba(0, 0, 0, 0.12)',
            gap: 1,
            overflowX: 'auto',
            whiteSpace: 'nowrap',
        }}>
            <CardContent sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <UniqueRow label="Px" data={formData.Paciente} />

                <UniqueRow label="Ex" data={formData.Expediente} />

                <UniqueRow label="Mx" data={formData.Descripcion} />

                <UniqueRow label="Dx" data={formData.Dosis} />

            </CardContent>
        </Card>
    );

    return (
        <Box sx={{
            width: '100%',
            margin: '0 auto',
            padding: (theme) => theme.spacing(2),
        }}>
            {tipo === "1" ? <CompleteLabelContent /> : <SimpleLabelContent />}
        </Box>
    );
};

export default MedicalLabelPreview;