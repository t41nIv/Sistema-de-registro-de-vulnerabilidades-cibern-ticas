// src/pages/Register.jsx
import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import bcrypt from 'bcryptjs';
import { Link } from 'react-router-dom'; // 👈 IMPORTANTE
import './Register.css';

const ROLES = [
  { value: 'usuario', label: 'Usuario' },
  { value: 'admin', label: 'Administrador' },
];

function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('usuario');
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

    if (password.length < 6) {
      setError('El password debe tener al menos 6 caracteres.');
      return;
    }

    try {
      setLoading(true);

      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      const { error: dbError } = await supabase.from('usuario').insert([
        {
          email,
          password_hash: passwordHash,
          rol,
        },
      ]);

      if (dbError) {
        console.error(dbError);
        setError('No se pudo registrar el usuario (Intenta con un correo diferente).');
      } else {
        if (rol === 'usuario'){
          setMensaje('¡Bienvenido! Disfruta de todas las funcionalidades disponibles para nuestros usuarios.');
          setEmail('');
          setPassword('');
          setRol('usuario');
        } else if (rol === 'admin'){
          setMensaje('¡Bienvenido, administrador! Ahora tienes acceso completo para gestionar el sistema.');
          setEmail('');
          setPassword('');
          setRol('admin');

        }
        
      }
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error inesperado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-grid-overlay" />

      <div className="register-content">
        <div className="register-intro">
          <div className="register-badge">Cyber Vulnerability Hub</div>
          <h1 className="register-main-title">
            Registra tu acceso
            <span> al sistema de vulnerabilidades</span>
          </h1>
          <p className="register-subtitle">
            Plataforma educativa para reportar, analizar y aprobar
            vulnerabilidades cibernéticas. Mantén la seguridad bajo control.
          </p>

          <ul className="register-bullets">
            <li>➤ Acceso según rol: usuario / admin</li>
            <li>➤ Reportes con nivel de riesgo y categoría</li>
            <li>➤ Panel de aprobación para administradores</li>
          </ul>
        </div>

        <div className="register-card">
          <h2 className="register-title">Crear cuenta</h2>
          <p className="register-description">
            Ingresa tus credenciales para crear un usuario en el sistema.
          </p>

          <form className="register-form" onSubmit={handleSubmit}>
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
                autoComplete="new-password"
              />
            </div>

            <div className="form-group">
              <label htmlFor="rol">Rol</label>
              <select
                id="rol"
                value={rol}
                onChange={(e) => setRol(e.target.value)}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {error && <p className="register-message error">{error}</p>}
            {mensaje && <p className="register-message success">{mensaje}</p>}

            <button className="register-button" type="submit" disabled={loading}>
              {loading ? 'Registrando...' : 'Registrarse'}
            </button>
          </form>

          <p className="register-login-link">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login">
              Inicia sesión
            </Link>
          </p>

          <p className="register-hint">
            * Los passwords se almacenan como hash en la base de datos.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
