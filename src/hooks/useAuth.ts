import { useAuthStore } from '@/stores/authStore';
import type { Role } from '@/types/domain';

export function useAuth() {
  const { user, isAuthenticated, login, logout } = useAuthStore();
  return { user, isAuthenticated, login, logout };
}

export function usePermission() {
  const user = useAuthStore((s) => s.user);

  const hasRole = (...roles: Role[]): boolean => {
    if (!user) return false;
    return roles.some((r) => user.roles.includes(r));
  };

  const hasAnyRole = (roles: Role[]): boolean => {
    if (!user || roles.length === 0) return true;
    return roles.some((r) => user.roles.includes(r));
  };

  const isAdmin = user?.roles.includes('admin') ?? false;

  return { hasRole, hasAnyRole, isAdmin, roles: user?.roles ?? [] };
}
