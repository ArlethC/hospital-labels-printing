/*
    Archivo: SystemBanner.jsx
    Descripcion: contiene un componente para mostrar en la parte superior de la pantalla un mensaje cuando el usuario este en el entorno de pruebas
    Autor:
    Fecha creacion: 6/01/2025
    Version: 1.0.1
*/

import { Typography, Paper, Container } from '@mui/material';

const SystemBanner = ({ status }) => {
    return (
        <Paper
            elevation={3}
            sx={{
                position: 'fixed', 
                backgroundColor: '#ff9800',
                top: 0,           
                width: '100%',
                height: '3rem',    
                py: 2,           
                textAlign: 'center',
                zIndex: 1201,    
            }}
        >
            <Container>
                <Typography variant="body1">
                    Estado del Sistema: {status}
                </Typography>
            </Container>
        </Paper>
    );
};

export default SystemBanner;