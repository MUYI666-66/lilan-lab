import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Component as OriginalLoginPage } from '@/components/ui/animated-characters-login-page';

export function LoginPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (isAuthenticated) {
    return <Navigate to="/overview" replace />;
  }

  return <OriginalLoginPage />;
}
