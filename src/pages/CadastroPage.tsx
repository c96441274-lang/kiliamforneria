import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, MailCheck, UserPlus } from 'lucide-react';
import { useCepLookup } from '../hooks/useCepLookup';
import { cadastrarCliente, reenviarConfirmacaoEmail } from '../services/authService';
import { formatarCep, formatarTelefone } from '../utils/formatters';
import {
  validarCep,
  validarEmail,
  validarEstadoUF,
  validarSenhaForte,
  validarTelefone,
} from '../utils/validators';

interface FormCadastroState {
  nome: string;
  email: string;
  telefone: string;
  senha: string;
  confirmarSenha: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
  aceitePrivacidade: boolean;
}

const ESTADO_INICIAL: FormCadastroState = {
  nome: '',
  email: '',
  telefone: '',
  senha: '',
  confirmarSenha: '',
  cep: '',
  endereco: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  estado: 'SP',
  aceitePrivacidade: false,
};

export function CadastroPage() {
  const [form, setForm] = useState<FormCadastroState>(ESTADO_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmacaoPendenteEmail, setConfirmacaoPendenteEmail] = useState<string | null>(null);
  const [reenvioMsg, setReenvioMsg] = useState<string | null>(null);
  const navigate = useNavigate();
  const { consultandoCep, erroCep, avisoCep, buscarPorCep } = useCepLookup();

  const atualizarCampo = <K extends keyof FormCadastroState>(
    campo: K,
    valor: FormCadastroState[K],
  ) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const handleCepChange = (valorBruto: string) => {
    const formatado = formatarCep(valorBruto);
    atualizarCampo('cep', formatado);
    void buscarPorCep(formatado, (dados) => {
      setForm((prev) => ({
        ...prev,
        endereco: dados.logradouro || prev.endereco,
        bairro: dados.bairro || prev.bairro,
        cidade: dados.localidade || prev.cidade,
        estado: dados.uf || prev.estado,
      }));
    });
  };

  const validarFormulario = (): string | null => {
    if (form.nome.trim().length < 3) {
      return 'Informe seu nome completo (mínimo de 3 caracteres).';
    }
    if (!validarEmail(form.email)) {
      return 'Informe um endereço de e-mail válido.';
    }
    if (!validarTelefone(form.telefone)) {
      return 'Informe um telefone/WhatsApp válido com DDD (10 ou 11 dígitos).';
    }
    if (!validarSenhaForte(form.senha)) {
      return 'A senha deve possuir no mínimo 8 caracteres, combinando letras e números.';
    }
    if (form.senha !== form.confirmarSenha) {
      return 'A confirmação de senha não confere com a senha informada.';
    }
    if (!validarCep(form.cep)) {
      return 'Informe um CEP válido com 8 dígitos.';
    }
    if (form.endereco.trim().length < 3) {
      return 'Informe o nome da rua/avenida.';
    }
    if (!form.numero.trim()) {
      return 'Informe o número do endereço.';
    }
    if (form.bairro.trim().length < 2) {
      return 'Informe o bairro.';
    }
    if (form.cidade.trim().length < 2) {
      return 'Informe a cidade.';
    }
    if (!validarEstadoUF(form.estado)) {
      return 'Informe a sigla do estado com 2 letras (ex.: SP).';
    }
    if (!form.aceitePrivacidade) {
      return 'É necessário concordar com o uso dos seus dados para entrega e cadastro.';
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    const erroValidacao = validarFormulario();
    if (erroValidacao) {
      setErro(erroValidacao);
      return;
    }

    setEnviando(true);
    try {
      const resultado = await cadastrarCliente({
        nome: form.nome,
        email: form.email,
        telefone: form.telefone,
        senha: form.senha,
        cep: form.cep,
        endereco: form.endereco,
        numero: form.numero,
        complemento: form.complemento,
        bairro: form.bairro,
        cidade: form.cidade,
        estado: form.estado,
      });

      if (resultado.needsEmailConfirmation) {
        setConfirmacaoPendenteEmail(resultado.email);
      } else {
        navigate('/cardapio');
      }
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Não foi possível realizar o cadastro.');
    } finally {
      setEnviando(false);
    }
  };

  const handleReenviarEmail = async () => {
    if (!confirmacaoPendenteEmail) return;
    setReenvioMsg(null);
    try {
      await reenviarConfirmacaoEmail(confirmacaoPendenteEmail);
      setReenvioMsg('Novo e-mail de confirmação enviado. Verifique também a pasta de spam.');
    } catch (err: unknown) {
      setReenvioMsg(err instanceof Error ? err.message : 'Erro ao reenviar confirmação.');
    }
  };

  if (confirmacaoPendenteEmail) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className="rounded-3xl border border-brand-borda bg-white p-8 text-center shadow-card">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-semantic-sucesso">
            <MailCheck className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-brand-carvao">
            Confirme seu e-mail para continuar
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-ardosia">
            Sua conta foi criada na <strong>KILIAM Forneria</strong>! Enviamos um link de
            ativação para <strong className="text-brand-carvao">{confirmacaoPendenteEmail}</strong>.
            Após confirmar, acesse sua conta normalmente para finalizar pedidos.
          </p>

          {reenvioMsg && (
            <p className="mt-4 rounded-xl bg-brand-pergaminho px-4 py-2.5 text-xs font-medium text-brand-carvao">
              {reenvioMsg}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme hover:bg-brand-brasa transition"
            >
              Ir para Login
            </Link>
            <button
              type="button"
              onClick={handleReenviarEmail}
              className="inline-flex items-center justify-center rounded-full border border-brand-borda px-5 py-3 font-ui text-sm font-semibold text-brand-carvao hover:border-brand-terracota"
            >
              Reenviar e-mail
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-brand-borda bg-white p-6 shadow-card sm:p-10">
        <div className="mb-8 border-b border-brand-pergaminho pb-5">
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            Nova Conta
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
            Cadastro de Cliente
          </h1>
          <p className="mt-1.5 text-sm text-brand-ardosia">
            Preencha seus dados e endereço principal para agilizar seus pedidos na KILIAM Forneria.
          </p>
        </div>

        {erro && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-xl border border-semantic-erro/30 bg-red-50 px-4 py-3 text-sm text-semantic-erro"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Dados Pessoais */}
          <div className="space-y-4">
            <h2 className="font-ui text-xs font-bold uppercase tracking-widest text-brand-ardosia">
              Dados Pessoais e Acesso
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="cad-nome" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Nome completo *
                </label>
                <input
                  id="cad-nome"
                  type="text"
                  required
                  value={form.nome}
                  onChange={(e) => atualizarCampo('nome', e.target.value)}
                  placeholder="Ex.: Helena Vasconcelos"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div>
                <label htmlFor="cad-email" className="block text-xs font-semibold text-brand-carvao mb-1">
                  E-mail *
                </label>
                <input
                  id="cad-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => atualizarCampo('email', e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div>
                <label htmlFor="cad-telefone" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Telefone / WhatsApp *
                </label>
                <input
                  id="cad-telefone"
                  type="tel"
                  required
                  value={form.telefone}
                  onChange={(e) => atualizarCampo('telefone', formatarTelefone(e.target.value))}
                  placeholder="(14) 99999-0000"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div>
                <label htmlFor="cad-senha" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Senha * <span className="font-normal text-brand-ardosia">(mín. 8 caracteres, letra e número)</span>
                </label>
                <input
                  id="cad-senha"
                  type="password"
                  required
                  value={form.senha}
                  onChange={(e) => atualizarCampo('senha', e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div>
                <label htmlFor="cad-confirmar-senha" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Confirmar senha *
                </label>
                <input
                  id="cad-confirmar-senha"
                  type="password"
                  required
                  value={form.confirmarSenha}
                  onChange={(e) => atualizarCampo('confirmarSenha', e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>
            </div>
          </div>

          {/* Endereço Principal */}
          <div className="space-y-4 border-t border-brand-pergaminho pt-6">
            <h2 className="font-ui text-xs font-bold uppercase tracking-widest text-brand-ardosia">
              Endereço Principal de Entrega
            </h2>
            <div className="grid gap-4 sm:grid-cols-6">
              <div className="sm:col-span-2">
                <label htmlFor="cad-cep" className="block text-xs font-semibold text-brand-carvao mb-1">
                  CEP *
                </label>
                <div className="relative">
                  <input
                    id="cad-cep"
                    type="text"
                    inputMode="numeric"
                    maxLength={9}
                    required
                    value={form.cep}
                    onChange={(e) => handleCepChange(e.target.value)}
                    placeholder="19900-000"
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 pr-9 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                  />
                  {consultandoCep && (
                    <Loader2
                      aria-label="Consultando CEP"
                      className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-terracota"
                    />
                  )}
                </div>
                {erroCep && (
                  <p role="status" className="mt-1 text-[11px] font-medium text-amber-700">
                    {erroCep}
                  </p>
                )}
                {!erroCep && avisoCep && (
                  <p role="status" className="mt-1 text-[11px] font-medium text-brand-oliva">
                    {avisoCep}
                  </p>
                )}
              </div>

              <div className="sm:col-span-4">
                <label htmlFor="cad-endereco" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Endereço (Rua / Avenida) *
                </label>
                <input
                  id="cad-endereco"
                  type="text"
                  required
                  value={form.endereco}
                  onChange={(e) => atualizarCampo('endereco', e.target.value)}
                  placeholder="Ex.: Rua Paraná"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="cad-numero" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Número *
                </label>
                <input
                  id="cad-numero"
                  type="text"
                  required
                  value={form.numero}
                  onChange={(e) => atualizarCampo('numero', e.target.value)}
                  placeholder="123"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div className="sm:col-span-4">
                <label htmlFor="cad-complemento" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Complemento (opcional)
                </label>
                <input
                  id="cad-complemento"
                  type="text"
                  value={form.complemento}
                  onChange={(e) => atualizarCampo('complemento', e.target.value)}
                  placeholder="Apto, bloco, ponto de referência..."
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="cad-bairro" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Bairro *
                </label>
                <input
                  id="cad-bairro"
                  type="text"
                  required
                  value={form.bairro}
                  onChange={(e) => atualizarCampo('bairro', e.target.value)}
                  placeholder="Centro"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="cad-cidade" className="block text-xs font-semibold text-brand-carvao mb-1">
                  Cidade *
                </label>
                <input
                  id="cad-cidade"
                  type="text"
                  required
                  value={form.cidade}
                  onChange={(e) => atualizarCampo('cidade', e.target.value)}
                  placeholder="Ourinhos"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>

              <div className="sm:col-span-1">
                <label htmlFor="cad-estado" className="block text-xs font-semibold text-brand-carvao mb-1">
                  UF *
                </label>
                <input
                  id="cad-estado"
                  type="text"
                  maxLength={2}
                  required
                  value={form.estado}
                  onChange={(e) => atualizarCampo('estado', e.target.value.toUpperCase())}
                  placeholder="SP"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-center text-sm uppercase focus:border-brand-terracota focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
                />
              </div>
            </div>
          </div>

          {/* Consentimento demonstrativo LGPD */}
          <div className="rounded-xl bg-brand-pergaminho/60 p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.aceitePrivacidade}
                onChange={(e) => atualizarCampo('aceitePrivacidade', e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-brand-borda text-brand-terracota focus:ring-brand-terracota"
              />
              <span className="text-xs leading-relaxed text-brand-ardosia">
                Concordo com o armazenamento dos meus dados cadastrais exclusivamente para
                autenticação, processamento de pedidos e entrega pela KILIAM Forneria (aviso
                demonstrativo alinhado à LGPD).
              </span>
            </label>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 pt-2 sm:flex-row">
            <p className="text-sm text-brand-ardosia">
              Já possui cadastro?{' '}
              <Link to="/login" className="font-semibold text-brand-terracota hover:underline">
                Fazer login
              </Link>
            </p>

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-terracota px-8 py-3.5 font-ui text-sm font-bold text-brand-creme shadow-sm hover:bg-brand-brasa disabled:opacity-60 sm:w-auto transition"
            >
              {enviando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Criando conta...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  <span>Concluir Cadastro</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 flex items-center gap-2 text-xs text-brand-ardosia">
          <CheckCircle2 className="h-4 w-4 text-brand-oliva" />
          <span>Autenticação protegida via Supabase Auth com sessão em sessionStorage.</span>
        </div>
      </div>
    </div>
  );
}
