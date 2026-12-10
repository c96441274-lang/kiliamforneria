import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Pizza,
  Users,
  X,
} from 'lucide-react';
import logoFundoEscuro from '../../assets/brand/logo-fundo-escuro.svg';
import { useAuth } from '../contexts/AuthContext';

export function AdminLayout({ children }: { children: ReactNode }) {
  const { admin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 font-ui text-sm font-semibold transition ${
      isActive
        ? 'bg-brand-terracota text-brand-creme shadow-sm'
        : 'text-brand-borda hover:bg-[#2C2521] hover:text-brand-creme'
    }`;

  const navContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link to="/admin/dashboard" className="mb-8 block">
          <img
            src={logoFundoEscuro}
            alt="KILIAM Forneria — Painel Administrativo"
            className="h-14 w-auto"
          />
          <span className="mt-2 block font-ui text-[10px] font-bold uppercase tracking-[0.2em] text-brand-dourado">
            Gestão Operacional
          </span>
        </Link>

        <nav className="space-y-1.5" aria-label="Menu administrativo">
          <NavLink
            to="/admin/dashboard"
            onClick={() => setSidebarOpen(false)}
            className={linkClass}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/admin/pedidos"
            onClick={() => setSidebarOpen(false)}
            className={linkClass}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Pedidos</span>
          </NavLink>
          <NavLink
            to="/admin/produtos"
            onClick={() => setSidebarOpen(false)}
            className={linkClass}
          >
            <Pizza className="h-4 w-4" />
            <span>Produtos</span>
          </NavLink>
          <NavLink
            to="/admin/clientes"
            onClick={() => setSidebarOpen(false)}
            className={linkClass}
          >
            <Users className="h-4 w-4" />
            <span>Clientes</span>
          </NavLink>
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#362E29] pt-4">
        <div className="rounded-xl bg-[#2A231F] px-3.5 py-2.5">
          <span className="block font-ui text-[10px] font-bold uppercase tracking-wider text-brand-dourado">
            Administrador Ativo
          </span>
          <span className="block truncate text-sm font-semibold text-brand-creme">
            {admin?.nome}
          </span>
          <span className="block truncate text-xs text-brand-borda">{admin?.email}</span>
        </div>

        <Link
          to="/"
          className="flex items-center justify-center gap-2 rounded-xl border border-[#3E352F] px-3 py-2 font-ui text-xs font-semibold text-brand-borda hover:border-brand-dourado hover:text-brand-creme transition"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Ver Loja Pública</span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2F201E] px-3 py-2 font-ui text-xs font-semibold text-red-300 hover:bg-semantic-erro hover:text-white transition"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Encerrar Sessão</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-brand-creme text-brand-carvao">
      {/* Sidebar Desktop */}
      <aside className="hidden w-68 shrink-0 bg-brand-carvao lg:block lg:w-72">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Sidebar Mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-brand-carvao">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-brand-borda hover:text-white"
              aria-label="Fechar menu"
            >
              <X className="h-5 w-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Conteúdo Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-brand-borda bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-brand-borda px-3 py-1.5 font-ui text-xs font-bold text-brand-carvao"
          >
            <Menu className="h-4 w-4" />
            <span>Menu Admin</span>
          </button>
          <span className="font-display text-base font-bold text-brand-carvao">
            KILIAM Forneria
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
