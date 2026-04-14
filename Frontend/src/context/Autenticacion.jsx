/*
    Archivo: Autenticacion.jsx
    Descripcion: contiene un contexto para facilitar la validación del acceso de un usuario a determinada ruta 
    Autor:
    Fecha creacion: 1/01/2025
    Version: 1.0.1
*/

import { createContext, useState, useEffect } from "react";

const AuthContext = createContext();

/**
 * Proveedor del contexto de autenticación.
 * Envuelve a los componentes que necesitan acceder al estado de autenticación.
 * @param {React.ReactNode} props.children - Cada una de las rutas de mi aplicacion exceptuando al incio de sesión
 */

export const AuthProvider = ({ children }) => {

  //Se obtiene el rol del usuario que esta almacenado en sessionStorage
  const [user, setUser] = useState(() => {
    const storedRole = sessionStorage.getItem("role") || "user";
    return { role: storedRole };
  });

  useEffect(() => {
    const storedRole = sessionStorage.getItem("role");
    if (storedRole) {
      setUser({ role: storedRole });
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};


export { AuthContext };
