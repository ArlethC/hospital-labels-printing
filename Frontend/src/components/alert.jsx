/*
    Archivo: alert.jsx
    Descripcion: contiene un componente para mostrar mensajes a los usuarios
    Autor:
    Fecha creacion: 5/12/2024
    Version: 1.0.0
*/

import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';

/**
 * Componente de notificaciones
 * @param {Object} props - Propiedades del componente
 * @param {Boolean} props.open - Booleano para abrir la ventana de notificacion
 * @param {String} props.message - El mensaje que se desea mostrar
 * @param {String} props.severity - Indica la gravedad del mensaje puede recibir los siguientes valores: Success, Info, Warning, Error
 * @param {Function} [props.onClose] - Maneja el cierre de la ventana flotante
 * @param {Number} [props.duration] - El tiempo que se muestra la ventana flotante a los usuarios
 */

const Notification = ({ 
  open, 
  message, 
  severity = 'success', 
  duration = 10000, 
  onClose 
}) => {
  return (
    <Snackbar 
      open={open} 
      autoHideDuration={duration} 
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
    >
      <Alert 
        onClose={onClose} 
        severity={severity} 
        sx={{ width: '100%' }}
      >
        <Typography component="span" sx={{ whiteSpace: 'pre-line', fontSize: '0.80rem' }}>
        {message}
      </Typography>
      </Alert>
    </Snackbar>
  );
};

export default Notification;