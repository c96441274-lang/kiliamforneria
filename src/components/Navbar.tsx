import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Menu,
  PackageCheck,
  ShoppingBag,
  User as UserIcon,
  X,
  AlertTriangle,
} from 'lucide-react';
import logoFundoClaro from '../../assets/brand/logo-fundo-claro.svg';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { isSupabaseConfigured, supabaseConfigError } from '../lib/supabase';

export function Navbar() {
  const { user, cliente, logout } = useAuth();
  const { totalItems, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `font-ui text-sm font-semibold transition-colors px-2 py-1 rounded-md ${
      isActive
        ? 'text-brand-terracota'
        : 'text-brand-carvao hover:text-brand-terracota'
    }`;

  const primeiroNome = cliente?.nome?.split(' ')[0] || user?.email?.split('@')[0] || 'Cliente';

  return (
    <header className="sticky top-0 z-40 border-b border-brand-borda bg-brand-creme/95 backdrop-blur-md">
      {!isSupabaseConfigured && (
        <div className="bg-semantic-erro px-4 py-2 text-center text-xs font-medium text-brand-creme">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            {supabaseConfigError}
          </span>
        </div>
      )}

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Logotipo oficial para fundo claro */}
        <Link
          to="/"
          className="flex shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-terracota rounded-lg"
          aria-label="KILIAM Forneria — Ir para a página inicial"
        >
          <img
            src={logoFundoClaro}
            alt="KILIAM Forneria — Seu momento tem sabor."
            className="h-12 w-auto sm:h-14"
          />
        </Link>

        {/* Navegação Desktop */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegação principal">
          <NavLink to="/" end className={navLinkClass}>
            Início
          </NavLink>
          <NavLink to="/cardapio" className={navLinkClass}>
            Cardápio
          </NavLink>

          {user ? (
            <>
              <NavLink to="/meus-pedidos" className={navLinkClass}>
                Meus Pedidos
              </NavLink>
              <NavLink to="/minha-conta" className={navLinkClass}>
                Minha Conta
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Entrar
              </NavLink>
              <NavLink to="/cadastro" className={navLinkClass}>
                Cadastrar
              </NavLink>
            </>
          )}
        </nav>

        {/* Ações à Direita */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <div className="hidden items-center gap-2 lg:flex">
              <Link
                to="/minha-conta"
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-borda bg-brand-pergaminho/70 px-3 py-1.5 font-ui text-xs font-semibold text-brand-carvao hover:border-brand-terracota transition-colors"
              >
                <UserIcon className="h-3.5 w-3.5 text-brand-terracota" />
                <span>Olá, {primeiroNome}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 font-ui text-xs font-semibold text-brand-ardosia hover:bg-brand-pergaminho hover:text-semantic-erro transition-colors"
                title="Sair da conta"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sair</span>
              </button>
            </div>
          )}

          {/* Botão do Carrinho */}
          <button
            type="button"
            onClick={openCart}
            aria-label={`Abrir carrinho com ${totalItems} itens`}
            className="relative inline-flex items-center gap-2 rounded-full bg-brand-terracota px-4 py-2 font-ui text-sm font-semibold text-brand-creme shadow-sm transition hover:bg-brand-brasa focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-carvao"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Carrinho</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-carvao px-1.5 text-xs font-bold text-brand-dourado">
              {totalItems}
            </span>
          </button>

          {/* Menu Mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-lg border border-brand-borda p-2 text-brand-carvao hover:bg-brand-pergaminho md:hidden"
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Gaveta Mobile */}
      {mobileMenuOpen && (
        <div className="border-t border-brand-borda bg-brand-creme px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2" aria-label="Navegação mobile">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 font-ui text-sm font-semibold text-brand-carvao hover:bg-brand-pergaminho"
            >
              Início
            </Link>
            <Link
              to="/cardapio"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-lg px-3 py-2 font-ui text-sm font-semibold text-brand-carvao hover:bg-brand-pergaminho"
            >
              Cardápio
            </Link>

            {user ? (
              <>
                <Link
                  to="/meus-pedidos"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 font-ui text-sm font-semibold text-brand-carvao hover:bg-brand-pergaminho"
                >
                  <PackageCheck className="h-4 w-4 text-brand-terracota" />
                  Meus Pedidos
                </Link>
                <Link
                  to="/minha-conta"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 font-ui text-sm font-semibold text-brand-carvao hover:bg-brand-pergaminho"
                >
                  <UserIcon className="h-4 w-4 text-brand-terracota" />
                  Minha Conta ({primeiroNome})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-left font-ui text-sm font-semibold text-semantic-erro hover:bg-brand-pergaminho"
                >
                  <LogOut className="h-4 w-4" />
                  Sair da Conta
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 font-ui text-sm font-semibold text-brand-carvao hover:bg-brand-pergaminho"
                >
                  Entrar
                </Link>
                <Link
                  to="/cadastro"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-brand-pergaminho px-3 py-2 font-ui text-sm font-semibold text-brand-terracota"
                >
                  Criar Conta
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
