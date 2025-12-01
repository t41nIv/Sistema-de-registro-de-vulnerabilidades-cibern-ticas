// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { getCurrentUser } from '../utils/auth';

/**
 * ProtectedRoute
 *
 * Props:
 * - children: componente a renderizar si pasa las validaciones
 * - allowRoles: array de roles permitidos, por ejemplo ['usuario'] o ['admin']
 *
 * Uso:
 * <ProtectedRoute allowRoles={['admin']}>
 *   <AdminPage />
 * </ProtectedRoute>
 */
export function ProtectedRoute({ children, allowRoles }) {
  const user = getCurrentUser();

  // 1. Si no hay sesión → al login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si hay sesión, pero su rol no está permitido → no autorizado
  if (allowRoles && !allowRoles.includes(user.rol)) {
    return <Navigate to="/no-autorizado" replace />;
  }

  // 3. Todo OK → renderizar el contenido protegido
  return children;
}
