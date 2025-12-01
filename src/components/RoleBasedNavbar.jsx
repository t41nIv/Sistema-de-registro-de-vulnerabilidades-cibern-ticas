// src/components/RoleBasedNavbar.jsx
import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, clearCurrentUser } from '../utils/auth';
import './RoleBasedNavbar.css';

function RoleBasedNavbar() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setUser(getCurrentUser());
  }, [location.pathname]); // refresca cuando cambias de ruta

  const handleLogout = () => {
    clearCurrentUser();
    navigate('/login', { replace: true });
  };

  // Si no hay usuario logueado, no mostramos navbar (puedes cambiar esto si quieres)
  if (!user) return null;

  const isAdmin = user.rol === 'admin';

  return (
    <header className="nav-root">
      <div className="nav-inner">
        {/* Logo / título */}
        <div className="nav-brand">
          <span className="nav-logo">CVH</span>
          <div className="nav-brand-text">
            <span className="nav-title">Cyber Vulnerability Hub</span>
            <span className="nav-subtitle">
              {isAdmin ? 'Panel de administración' : 'Portal de reportes'}
            </span>
          </div>
        </div>

        {/* Links según rol */}
        <nav className="nav-links">
          {isAdmin ? (
            <>
              {/* Navbar para ADMIN */}
              <Link
                to="/dashboard"
                className={location.pathname === '/dashboard' ? 'nav-link active' : 'nav-link'}
              >
                Dashboard
              </Link>
              <Link 
                to="/listReportes"
                className={location.pathname === '/listReportes' ? 'nav-link active' : 'nav-link'}
              >
              Explorar     
            </Link>
              <Link
                to="pendientes"
                className={
                  location.pathname === 'pendientes' ? 'nav-link active' : 'nav-link'
                }
              >
                Pendientes
              </Link>
              <Link
                to="aprobados"
                className={
                  location.pathname === 'aprobados' ? 'nav-link active' : 'nav-link'
                }
              >
                Aprobados
              </Link>
              <Link
                to="rechazados"
                className={
                  location.pathname === 'rechazados' ? 'nav-link active' : 'nav-link'
                }
              >
                Rechazados
              </Link>
              <Link
                to="/profile"
                className={location.pathname === '/profile' ? 'nav-link active' : 'nav-link'}
              >
                Perfil
              </Link>
            </>
          ) : (
            <>
              {/* Navbar para USUARIO */}
            <Link 
                to="/listReportes"
                className={location.pathname === '/listReportes' ? 'nav-link active' : 'nav-link'}
            >
            Explorar     
            </Link>
              <Link
                to="/myReports"
                className={location.pathname === '/myReports' ? 'nav-link active' : 'nav-link'}
              >
                Mis reportes
              </Link>
              <Link
                to="/createReport"
                className={
                  location.pathname === '/createReport' ? 'nav-link active' : 'nav-link'
                }
              >
                Nuevo reporte
              </Link>
              <Link
                to="/profile"
                className={location.pathname === '/profile' ? 'nav-link active' : 'nav-link'}
              >
                Perfil
              </Link>
            </>
          )}
        </nav>

        {/* Info de usuario + logout */}
        <div className="nav-user">
          <div className="nav-user-info">
            <span className="nav-user-email">{user.email}</span>
            <span className="nav-user-role">
              {isAdmin ? 'Admin' : 'Usuario'}
            </span>
          </div>
          <button className="nav-logout-btn" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </div>
    </header>
  );
}

export default RoleBasedNavbar;
