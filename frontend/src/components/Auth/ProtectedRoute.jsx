import { Navigate, useLocation } from 'react-router-dom';
import { ACCESS_TOKEN_STORAGE_KEY } from '../../services/api';

export const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const token = window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export const PublicOnlyRoute = ({ children }) => {
  const token = window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);

  if (token) {
    return <Navigate to="/workspace" replace />;
  }

  return children;
};
