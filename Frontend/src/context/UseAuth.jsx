/*
    Archivo: UseAuth.jsx
    Descripcion: contiene un Hook para utilizar el context de autenticación
    Autor:
    Fecha creacion: 2/01/2025
    Version: 1.0.0
*/

import { useContext } from "react";
import { AuthContext } from "./Autenticacion";

// hook para usar el contexto
const useAuth = () => useContext(AuthContext);

export default useAuth;
