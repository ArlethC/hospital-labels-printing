/*
    Archivo: axiosInterceptor.js
    Descripcion: contiene una funcion para interceptar los errores que provienen de la api
    Autor:
    Fecha creacion: 17/12/2024
    Version: 1.0.3
*/

import axios from 'axios';

// Variable global para guardar el callback de notificación
let notificationCallback = null;

export const registerNotificationCallback = (callback) => {
  notificationCallback = callback;
};

// Función para manejar sesión expirada
const handleSessionExpired = () => {
  sessionStorage.clear();

  if (notificationCallback) {
    notificationCallback({
      open: true,
      message: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
      severity: 'warning'
    });
  }

  // Redirigir a login
  setTimeout(() => {
    window.location.href = '/';
  }, 2000)
};

//Funcion para manejar los errores de permisos
const handlePermissionError = (message) => {
  if (notificationCallback) {
    notificationCallback({
      open: true,
      message: message || 'Acceso denegado. No tienes permisos para realizar esta acción.',
      severity: 'error'
    });
  }
};

const errorMap = {
  400: {
    handler: (message) => {
      if (notificationCallback) {
        notificationCallback({
          open: true,
          message: message || 'Error en la solicitud.',
          severity: 'warning',
        });
      }
    },
  },
  401: {
    handler: handleSessionExpired,
    message: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.',
  },
  403: {
    handler: handlePermissionError,
    defaultMessage: 'Parece que no tienes permisos para ver esta página.',
  },
  404: {
    handler: (message) => {
      if (notificationCallback) {
        notificationCallback({
          open: true,
          message: message || 'Recurso no encontrado.',
          severity: 'warning',
        });
      }
    },
  },
  422: {
    handler: (message) => {
      if (notificationCallback) {
        notificationCallback({
          open: true,
          message: message || 'Credenciales no válidas.',
          severity: 'warning',
        });
      }
    },
  },
  500: {
    handler: (message) => {
      if (notificationCallback) {
        notificationCallback({
          open: true,
          message: message || 'Error interno del servidor. Inténtalo más tarde.',
          severity: 'error',
        });
      }
    },
  },
};

// Configurar interceptores
export const setupAxiosInterceptors = () => {
  axios.interceptors.request.use(
    (config) => {
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Interceptor de respuestas
  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response) {
        const { status, data } = error.response;
        const errorHandler = errorMap[status];

        if (errorHandler) {
          errorHandler.handler(data?.message || errorHandler.defaultMessage);
        } else {
          // Manejo genérico para códigos no mapeados
          if (notificationCallback) {
            notificationCallback({
              open: true,
              message: 'Ocurrió un error inesperado.',
              severity: 'error',
            });
          }
        }
      }

      return Promise.reject(error);
    }
  );
};

export default setupAxiosInterceptors;