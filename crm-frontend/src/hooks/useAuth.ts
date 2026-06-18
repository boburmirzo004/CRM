import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, isAuthenticated, login, logout } = useAuthStore();

  const hasPermission = (permission: string) => {
    if (!isAuthenticated || !user) return false;
    
    // Agar superadmin bo'lsa barchasiga ruxsat berilishi mumkin (ixtiyoriy)
    if (user.role === 'superadmin') return true;

    return user.permissions.includes(permission);
  };

  return {
    user,
    isAuthenticated,
    login,
    logout,
    hasPermission,
  };
};
