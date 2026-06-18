import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

interface ProtectedRouteProps {
  allowedRoles?: string[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, accessToken } = useAuthStore();

  // Agar token yo'q bo'lsa yoki tasdiqlanmagan bo'lsa
  if (!isAuthenticated || !accessToken) {
    return <Navigate to="/login" replace />;
  }

  // Maxsus rollar talab qilingan bo'lsa
  if (allowedRoles && allowedRoles.length > 0 && user) {
    if (!allowedRoles.includes(user.role)) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // Hammasi joyida bo'lsa, ichki sahifalarni ko'rsatamiz
  return <Outlet />;
};
