/*
    Archivo: App.jsx
    Descripcion: archivo que contiene todas las rutas de la aplicación
    Autor:
    Fecha creacion: 12/11/2024
    Version: 3.0.2
*/
//librerias
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import React, { useState, useEffect, Suspense, lazy } from 'react';

import setupAxiosInterceptors, { registerNotificationCallback } from './utils/axiosInterceptor';
import Notification from './components/alert';
import ProtectedRoute from "./components/RutaProtegida";
import { AuthProvider } from "./context/Autenticacion";
import SystemBanner from './components/SystemBanner';

//Barras
import SidebarFarmacia from './pages/BarrasNavegacion/barraLateralFarmacia';
import SidebarTicket from './pages/BarrasNavegacion/barraLateralTicket';

//Pantallas
import InicioSesion from './pages/InicioSesion';
import Principal from './pages/PantallaPrincipal';

const Recetas = lazy(() => import('./pages/ListaRecetas'));
const ListaMedicamentos = lazy(() => import('./pages/PantallaFormulario'));
const ReportesEtiquetas = lazy(() => import('./pages/Reportes'));
const Historial = lazy(() => import('./pages/Historial'));
const Reporte2 = lazy(() => import('./pages/Reporte2'));
const PacientesTable = lazy(() => import('./pages/EtiquetaPaciente'));
const PantallaVistaPrevia = lazy(() => import('./pages/VistaPrevia'));

function App() {
  const [notification, setNotification] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const isPruebas = import.meta.env.VITE_APP_ENV === 'testing';

  React.useEffect(() => {
    // Configurar interceptores de Axios
    setupAxiosInterceptors();

    // Registrar callback para manejar notificaciones
    registerNotificationCallback(setNotification);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<div>Cargando...</div>}>
          {isPruebas && <SystemBanner status="Pruebas" />}
          <div
            style={{
              marginTop: isPruebas ? '3rem' : '0px',
            }}
          >
            <Routes>
              <Route path="/" element={<InicioSesion />} />
              <Route path="/home" element={<Principal />} />
              <Route path="/farmacia/*" element={
                <ProtectedRoute requiredRole={1} setNotification={setNotification} >
                  <WithSidebarFarmacia setNotification={setNotification} />
                </ProtectedRoute>
              } />
              <Route path="/etiquetaPaciente/*" element={<WithSidebarTicket />} />
            </Routes>
          </div>
          <Notification
            open={notification.open}
            message={notification.message}
            severity={notification.severity}
            onClose={() => setNotification({ ...notification, open: false })}
          />
        </Suspense>
      </Router>
    </AuthProvider>
  )
}

/**
   * Barra lateral para las pantallas relacionadas a las etiquetas.
*/
function WithSidebarFarmacia({ setNotification }) {
  const [sidebarWidth, setSidebarWidth] = useState(50);
  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  const toggleSidebar = () => {
    if (isMobile) {
      setIsSidebarOpen(!isSidebarOpen);
    } else {
      setSidebarWidth(sidebarWidth === 200 ? 50 : 200);
    }
  };

  const effectiveSidebarWidth = isMobile ? (isSidebarOpen ? 230 : 0) : sidebarWidth;

  return (
    <div className='sidebar-layout' >
      <div className={`sidebar-container ${isMobile ? 'mobile' : ''} ${isSidebarOpen ? 'open' : ''}`}>
        <SidebarFarmacia
          width={effectiveSidebarWidth}
          toggleSidebar={toggleSidebar}
          isMobile={isMobile}
        />
      </div>
      <div
        className='content-wrapper '
        style={{
          marginLeft: isMobile ? 0 : `${effectiveSidebarWidth}px`,
          width: isMobile ? '100%' : `calc(100% - ${effectiveSidebarWidth}px)`,
        }}>
        <Routes>
          <Route path="/" element={<Recetas />} />
          <Route path="/reportes" element={<ReportesEtiquetas />} />
          <Route path="/historial" element={
            <ProtectedRoute requiredRole={2} setNotification={setNotification} >
              <Historial />
            </ProtectedRoute>
          } />
          <Route path="/reporte2" element={<Reporte2 />} />
          <Route path="/formulario1" element={<ListaMedicamentos />} />
          <Route path="/vistaPrevia" element={<PantallaVistaPrevia />} />
        </Routes>
      </div>
      {isMobile && isSidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}

/**
   * Barra lateral para las pantallas relacionadas a los tickets de pacientes.
*/
function WithSidebarTicket() {
  const [sidebarWidth, setSidebarWidth] = useState(50);
  const [isMobile, setIsMobile] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth <= 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  const toggleSidebar = () => {
    if (isMobile) {
      setIsSidebarOpen(!isSidebarOpen);
    } else {
      setSidebarWidth(sidebarWidth === 200 ? 50 : 200);
    }
  };

  const effectiveSidebarWidth = isMobile ? (isSidebarOpen ? 250 : 0) : sidebarWidth;

  return (
    <div className='sidebar-layout' >
      <div className={`sidebar-container ${isMobile ? 'mobile' : ''} ${isSidebarOpen ? 'open' : ''}`}>
        <SidebarTicket
          width={effectiveSidebarWidth}
          toggleSidebar={toggleSidebar}
          isMobile={isMobile}
        />
      </div>
      <div
        className='content-wrapper '
        style={{
          marginLeft: isMobile ? 0 : `${effectiveSidebarWidth}px`,
          width: isMobile ? '100%' : `calc(100% - ${effectiveSidebarWidth}px)`,
        }}>
        <Routes>
          <Route path="/" element={<PacientesTable />} />
        </Routes>
      </div>
    </div>
  );
}

export default App
