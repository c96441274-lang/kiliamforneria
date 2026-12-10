import type { ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, logout } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-brand-creme text-brand-ardosia">
        <Loader2 className="h-8 w-8 animate-spin text-brand-terracota" />
        <p className="font-ui text-sm font-medium">Validando credenciais administrativas...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-creme px-4">
        <div className="max-w-md rounded-3xl border border-brand-borda bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-semantic-erro">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-brand-carvao">
            Acesso Restrito à Gerência
          </h1>
          <p className="mt-2 text-sm text-brand-ardosia">
            Sua conta (<strong>{user.email}</strong>) está autenticada como cliente comum e
            não possui permissão de administrador ativo na tabela{' '}
            <code>administradores</code>.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              to="/"
              className="rounded-full bg-brand-terracota px-5 py-2.5 font-ui text-xs font-bold uppercase tracking-wider text-brand-creme hover:bg-brand-brasa"
            >
              Voltar à Loja
            </Link>
            <button
              type="button"
              onClick={() => logout()}
              className="rounded-full border border-brand-borda px-5 py-2.5 font-ui text-xs font-bold uppercase tracking-wider text-brand-carvao hover:border-brand-terracota"
            >
              Sair da Conta
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
