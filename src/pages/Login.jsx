// src/pages/Login.jsx
import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import bcrypt from 'bcryptjs';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');

    if (!email || !password) {
      setError('Completa todos los campos.');
      return;
    }

    try {
      setLoading(true);

      // Buscar usuario por email
      const { data: user, error: dbError } = await supabase
        .from('usuario')
        .select('id, email, password_hash, rol')
        .eq('email', email)
        .single();

      if (dbError || !user) {
        console.error(dbError);
        setError('Correo o password incorrectos.');
        return;
      }

      // Comparar password con hash
      const isValid = await bcrypt.compare(password, user.password_hash);

      if (!isValid) {
        setError('Correo o password incorrectos.');
        return;
      }

      // Guardar usuario sencillo en localStorage (educativo)
      const userToStore = {
        id: user.id,
        email: user.email,
        rol: user.rol,
      };
      localStorage.setItem('currentUser', JSON.stringify(userToStore));

      setMensaje('Inicio de sesión correcto.');

      // Redirección según rol
      if (user.rol === 'admin') {
        // Dashboard admin (aprobación de reportes)
        navigate('/admin', { replace: true });
      } else {
        // Usuario normal → pantalla de reportes
        navigate('/listReportes', { replace: true });
      }
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-grid-overlay" />

      <div className="login-content">
        {/* Lado de texto / branding */}
        <div className="login-intro">
          <div className="login-badge">Cyber Vulnerability Hub</div>
          <h1 className="login-main-title">
            Bienvenido de vuelta
            <span> al sistema de vulnerabilidades</span>
          </h1>
          <p className="login-subtitle">
            Accede con tus credenciales para gestionar reportes de vulnerabilidades
            según tu rol. Usuarios pueden registrar incidentes, administradores
            los validan y aprueban.
          </p>

          <ul className="login-bullets">
            <li>➤ Usuarios: crear y consultar reportes</li>
            <li>➤ Admin: aprobar o rechazar vulnerabilidades</li>
            <li>➤ Flujo educativo y simple de ciberseguridad</li>
          </ul>
        </div>

        {/* Card del formulario */}
        <div className="login-card">
          <h2 className="login-title">Iniciar sesión</h2>
          <p className="login-description">
            Ingresa tu correo y password para acceder al sistema.
          </p>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Correo electrónico</label>
              <input
                id="email"
                type="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>

            {error && <p className="login-message error">{error}</p>}
            {mensaje && <p className="login-message success">{mensaje}</p>}

            <button className="login-button" type="submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <p className="login-register-link">
            ¿No tienes cuenta?{' '}
            <Link to="/register">
              Regístrate
            </Link>
          </p>

          <p className="login-hint">
            * El acceso dirige a vistas distintas según tu rol (usuario/admin).
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
