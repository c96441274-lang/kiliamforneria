import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, ShieldCheck } from 'lucide-react';
import logoFundoEscuro from '../../../assets/brand/logo-fundo-escuro.svg';
import { useAuth } from '../../contexts/AuthContext';
import { verificarAdministrador } from '../../services/adminService';
import { entrarComEmailSenha, sairSessao } from '../../services/authService';
import { validarEmail } from '../../utils/validators';

export function AdminLoginPage() {
  const { user, isAdmin, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const navigate = useNavigate();

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!validarEmail(email) || !senha) {
      setErro('Informe seu e-mail e senha administrativos.');
      return;
    }

    setEnviando(true);
    try {
      const authData = await entrarComEmailSenha(email, senha);
      const userId = authData.user?.id;
      if (!userId) {
        throw new Error('Não foi possível identificar o usuário autenticado.');
      }

      const adminRegistro = await verificarAdministrador(userId);
      if (!adminRegistro || adminRegistro.situacao !== 'ativo') {
        await sairSessao();
        throw new Error(
          'Acesso negado: esta conta não está cadastrada como administrador ativo na tabela administradores.',
        );
      }

      navigate('/admin/dashboard', { replace: true });
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Erro ao autenticar no painel administrativo.',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-carvao px-4 py-12 text-brand-creme">
      <div className="w-full max-w-md rounded-3xl border border-[#3B322C] bg-[#25201C] p-8 shadow-2xl">
        <div className="mb-7 text-center">
          <img
            src={logoFundoEscuro}
            alt="KILIAM Forneria"
            className="mx-auto h-16 w-auto"
          />
          <span className="mt-4 inline-block font-ui text-[11px] font-bold uppercase tracking-[0.2em] text-brand-dourado">
            Área Administrativa Restrita
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-brand-creme">
            Acesso da Gerência
          </h1>
        </div>

        {erro && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-400/40 bg-red-950/50 px-4 py-3 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1 block text-xs font-semibold text-brand-borda"
            >
              E-mail administrativo
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="gerencia@kiliamforneria.com.br"
              className="w-full rounded-xl border border-[#3E352F] bg-[#1A1614] px-3.5 py-2.5 text-sm text-brand-creme placeholder:text-brand-ardosia focus:border-brand-dourado focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-senha"
              className="mb-1 block text-xs font-semibold text-brand-borda"
            >
              Senha
            </label>
            <input
              id="admin-senha"
              type="password"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#3E352F] bg-[#1A1614] px-3.5 py-2.5 text-sm text-brand-creme placeholder:text-brand-ardosia focus:border-brand-dourado focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme hover:bg-brand-brasa disabled:opacity-60 transition"
          >
            {enviando ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Verificando...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                <span>Entrar no Painel</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-[#362E29] pt-4 text-center">
          <Link
            to="/"
            className="font-ui text-xs font-semibold text-brand-borda hover:text-brand-dourado"
          >
            ← Voltar para a loja pública
          </Link>
        </div>
      </div>
    </div>
  );
}
