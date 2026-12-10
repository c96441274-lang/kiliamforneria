import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  atualizarSenhaUsuario,
  entrarComEmailSenha,
  reenviarConfirmacaoEmail,
  solicitarRecuperacaoSenha,
} from '../services/authService';
import { validarEmail, validarSenhaForte } from '../utils/validators';

export function LoginPage() {
  const { isPasswordRecovery, clearPasswordRecovery } = useAuth();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarNovaSenha, setConfirmarNovaSenha] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [precisaConfirmacao, setPrecisaConfirmacao] = useState(false);
  const [avisoSucesso, setAvisoSucesso] = useState<string | null>(null);
  const [modoRecuperacao, setModoRecuperacao] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirectDestino = searchParams.get('redirect') || '/cardapio';

  // Trata redirecionamentos de link expirado ou inválido retornados pelo Supabase no hash da URL
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash || (!hash.includes('error=') && !hash.includes('error_code='))) {
      return;
    }

    const params = new URLSearchParams(hash.replace(/^#/, ''));
    const errorCode = params.get('error_code') || '';
    const errorDesc = params.get('error_description') || '';

    if (errorCode === 'otp_expired' || errorDesc.toLowerCase().includes('expired')) {
      setErro(
        'O link de recuperação de senha expirou ou já foi utilizado (alguns provedores de e-mail abrem links automaticamente para verificação). Solicite um novo link abaixo.',
      );
      setModoRecuperacao(true);
    } else if (errorDesc) {
      setErro(`Não foi possível validar o link recebido: ${errorDesc.replace(/\+/g, ' ')}`);
    }

    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search,
    );
  }, []);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setAvisoSucesso(null);
    setPrecisaConfirmacao(false);

    if (!validarEmail(email)) {
      setErro('Informe um e-mail válido.');
      return;
    }
    if (!senha) {
      setErro('Informe sua senha.');
      return;
    }

    setEnviando(true);
    try {
      await entrarComEmailSenha(email, senha);
      navigate(redirectDestino, { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao fazer login.';
      setErro(msg);
      if (msg.toLowerCase().includes('confirmado')) {
        setPrecisaConfirmacao(true);
      }
    } finally {
      setEnviando(false);
    }
  };

  const handleReenviarConfirmacao = async () => {
    setErro(null);
    setAvisoSucesso(null);
    try {
      await reenviarConfirmacaoEmail(email);
      setAvisoSucesso('Link de confirmação reenviado para o seu e-mail.');
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao reenviar confirmação.');
    }
  };

  const handleRecuperarSenha = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setAvisoSucesso(null);

    if (!validarEmail(email)) {
      setErro('Informe o e-mail cadastrado para receber as instruções.');
      return;
    }

    setEnviando(true);
    try {
      await solicitarRecuperacaoSenha(email);
      setAvisoSucesso(
        'Se o e-mail estiver cadastrado, enviamos um novo link para redefinição de senha.',
      );
      setModoRecuperacao(false);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao solicitar redefinição.');
    } finally {
      setEnviando(false);
    }
  };

  const handleAtualizarNovaSenha = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setAvisoSucesso(null);

    if (!validarSenhaForte(novaSenha)) {
      setErro('A nova senha deve possuir no mínimo 8 caracteres, combinando letras e números.');
      return;
    }
    if (novaSenha !== confirmarNovaSenha) {
      setErro('A confirmação de senha não confere.');
      return;
    }

    setEnviando(true);
    try {
      await atualizarSenhaUsuario(novaSenha);
      clearPasswordRecovery();
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search,
      );
      setAvisoSucesso('Senha redefinida com sucesso! Você já pode acessar sua conta.');
      setNovaSenha('');
      setConfirmarNovaSenha('');
      navigate('/cardapio', { replace: true });
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Não foi possível atualizar sua senha.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-3xl border border-brand-borda bg-white p-7 shadow-card sm:p-9">
        <div className="mb-6 border-b border-brand-pergaminho pb-4">
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            {isPasswordRecovery ? 'Redefinição de Acesso' : 'Acesso do Cliente'}
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
            {isPasswordRecovery
              ? 'Definir Nova Senha'
              : modoRecuperacao
                ? 'Recuperar Senha'
                : 'Entrar na Conta'}
          </h1>
          <p className="mt-1 text-sm text-brand-ardosia">
            {isPasswordRecovery
              ? 'Digite sua nova senha abaixo (mínimo de 8 caracteres, com letras e números).'
              : modoRecuperacao
                ? 'Informe seu e-mail para receber o link de redefinição.'
                : 'Acesse para finalizar pedidos, gerenciar seu endereço e acompanhar entregas.'}
          </p>
        </div>

        {erro && (
          <div
            role="alert"
            className="mb-5 space-y-2 rounded-xl border border-semantic-erro/30 bg-red-50 px-4 py-3 text-sm text-semantic-erro"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{erro}</span>
            </div>
            {precisaConfirmacao && (
              <button
                type="button"
                onClick={handleReenviarConfirmacao}
                className="ml-6 text-xs font-bold underline hover:opacity-80"
              >
                Reenviar e-mail de confirmação
              </button>
            )}
          </div>
        )}

        {avisoSucesso && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-semantic-sucesso"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{avisoSucesso}</span>
          </div>
        )}

        {isPasswordRecovery ? (
          <form onSubmit={handleAtualizarNovaSenha} noValidate className="space-y-4">
            <div>
              <label htmlFor="nova-senha" className="block text-xs font-semibold text-brand-carvao mb-1">
                Nova senha
              </label>
              <input
                id="nova-senha"
                type="password"
                required
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
              />
            </div>

            <div>
              <label htmlFor="conf-nova-senha" className="block text-xs font-semibold text-brand-carvao mb-1">
                Confirmar nova senha
              </label>
              <input
                id="conf-nova-senha"
                type="password"
                required
                value={confirmarNovaSenha}
                onChange={(e) => setConfirmarNovaSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme hover:bg-brand-brasa disabled:opacity-60 transition"
            >
              {enviando ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              <span>Salvar Nova Senha</span>
            </button>
          </form>
        ) : modoRecuperacao ? (
          <form onSubmit={handleRecuperarSenha} noValidate className="space-y-4">
            <div>
              <label htmlFor="rec-email" className="block text-xs font-semibold text-brand-carvao mb-1">
                E-mail cadastrado
              </label>
              <input
                id="rec-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme hover:bg-brand-brasa disabled:opacity-60 transition"
            >
              {enviando ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              <span>Enviar Link de Recuperação</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setModoRecuperacao(false);
                setErro(null);
              }}
              className="w-full py-1.5 text-center font-ui text-xs font-semibold text-brand-ardosia hover:text-brand-carvao"
            >
              Voltar para o login
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-brand-carvao mb-1">
                E-mail
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between">
                <label htmlFor="login-senha" className="block text-xs font-semibold text-brand-carvao">
                  Senha
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setModoRecuperacao(true);
                    setErro(null);
                  }}
                  className="text-xs font-semibold text-brand-terracota hover:underline"
                >
                  Esqueci minha senha
                </button>
              </div>
              <input
                id="login-senha"
                type="password"
                autoComplete="current-password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
              />
            </div>

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme shadow-sm hover:bg-brand-brasa disabled:opacity-60 transition"
            >
              {enviando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Entrando...</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Entrar</span>
                </>
              )}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-brand-pergaminho pt-5 text-center text-sm text-brand-ardosia">
          Ainda não tem conta?{' '}
          <Link to="/cadastro" className="font-semibold text-brand-terracota hover:underline">
            Cadastre-se agora
          </Link>
        </div>
      </div>
    </div>
  );
}
