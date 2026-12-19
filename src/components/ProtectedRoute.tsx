import React, { useEffect, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppData } from '../../context/DataContext';
import { User } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: User['role'][];
  redirectIfUnauthorized?: string;
}

/**
 * Guards routes requiring authentication (and optionally specific roles).
 * Note: Frontend guards improve UX only; real RBAC must also be enforced by
 * the backend API once deployed to Kubernetes.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  redirectIfUnauthorized = '/user-dashboard',
}) => {
  const { user, showNotification } = useAppData();
  const location = useLocation();
  const notifiedRef = useRef<string | null>(null);

  const isAuthenticated = Boolean(user && user.isActive !== false);
  const isAuthorized =
    isAuthenticated && (!allowedRoles || (user ? allowedRoles.includes(user.role) : false));

  useEffect(() => {
    const key = `${location.pathname}:${isAuthenticated}:${isAuthorized}`;
    if (notifiedRef.current === key) return;

    if (!isAuthenticated) {
      notifiedRef.current = key;
      showNotification('Silakan login terlebih dahulu untuk mengakses halaman ini.', 'error');
    } else if (!isAuthorized) {
      notifiedRef.current = key;
      showNotification('Akses ditolak. Halaman ini khusus Administrator.', 'error');
    }
  }, [isAuthenticated, isAuthorized, location.pathname, showNotification]);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isAuthorized) {
    return <Navigate to={redirectIfUnauthorized} replace />;
  }

  return children;
};

export const AdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => (
  <ProtectedRoute allowedRoles={['admin']} redirectIfUnauthorized="/user-dashboard">
    {children}
  </ProtectedRoute>
);
