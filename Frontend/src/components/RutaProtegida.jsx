/*
    Archivo: RutaProtegida.jsx
    Descripcion: contiene un componente para validar el acceso de los usuarios a cada ruta
    Autor:
    Fecha creacion: 1/01/2025
    Version: 1.0.1
*/


import { Navigate } from "react-router-dom";
import { useEffect } from "react";
import UseAuth from "../context/UseAuth";

const ProtectedRoute = ({ children, requiredRole, setNotification }) => {
    const { user } = UseAuth();
    const userHasAccess = user.role.includes(requiredRole)

    useEffect(() => {
        if (!userHasAccess) {
            setNotification({
                open: true,
                message: "Parece que no tienes permisos para ver esta página.",
                severity: "error",
            });
        }
    }, [userHasAccess, setNotification]); // Ejecuta solo cuando `userHasAccess` cambie

    //Si el usuario no tiene acceso lo devuelve a la página principal
    if (!userHasAccess) {
        return <Navigate to="/home" replace />; 
    }

    return children;
};

export default ProtectedRoute;
