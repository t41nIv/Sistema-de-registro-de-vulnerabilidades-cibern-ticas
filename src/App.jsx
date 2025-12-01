import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminPage from './pages/Dashboard';
import RoleBasedNavbar from './components/RoleBasedNavbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import ListReportes from './pages/ListReportes';
import MyReports from './pages/MyReports';
import CreateReport from './pages/CreateReport';
import Profile from './pages/Profile';


import Dashboard from './pages/Dashboard';
import Pendientes from './pages/Pendientes';
import Aprobados from './pages/Aprobados';
import Rechazados from './pages/Rechazados';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Solo usuario */}
      <Route
        path="/myReports"
        element={
          <ProtectedRoute allowRoles={['usuario']}>
            <MyReports />
            
          </ProtectedRoute>
        }
      />
      <Route
        path="/createReport"
        element={
          <ProtectedRoute allowRoles={['usuario']}>
            <CreateReport />
          </ProtectedRoute>
        }
      />

      {/* Solo admin */}
    
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute allowRoles={['admin']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/aprobados"
        element={
          <ProtectedRoute allowRoles={['admin']}>
            <Aprobados />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rechazados"
        element={
          <ProtectedRoute allowRoles={['admin']}>
            <Rechazados />
          </ProtectedRoute>
        }
      />

      {/* Admin y Usuario */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowRoles={['usuario', 'admin']}>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/pendientes"
        element={
          <ProtectedRoute allowRoles={['usuario', 'admin']}>
            <Pendientes />
          </ProtectedRoute>
        }
      />


      <Route
        path="/listReportes"
        element={
          <ProtectedRoute allowRoles={['usuario', 'admin']}>
            <ListReportes />
          </ProtectedRoute>
        }
      />

      {/* Extra */}
      <Route
        path="/no-autorizado"
        element={<h2 style={{ padding: '1rem' }}>No tienes permisos para acceder a esta página.</h2>}
      />


    </Routes>
  );
}

function App() {
  const location = useLocation();
  const hideNavbarOn = ['/login', '/register'];
  const showNavbar = !hideNavbarOn.includes(location.pathname);

  return (
    <>
      {showNavbar && <RoleBasedNavbar />}
      <AppRoutes />
    </>
  );
}

export default App;
