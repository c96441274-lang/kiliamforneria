import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Save, UserCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCepLookup } from '../hooks/useCepLookup';
import { salvarPerfilCliente } from '../services/clientesService';
import { formatarCep, formatarDataHora, formatarTelefone } from '../utils/formatters';
import { validarCep, validarEstadoUF, validarTelefone } from '../utils/validators';

export function MinhaContaPage() {
  const { user, cliente, refreshPerfil } = useAuth();

  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('SP');

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const { consultandoCep, erroCep, avisoCep, buscarPorCep, sincronizarCepInicial } =
    useCepLookup();

  useEffect(() => {
    if (cliente) {
      setNome(cliente.nome);
      setTelefone(formatarTelefone(cliente.telefone));
      setCep(formatarCep(cliente.cep));
      setEndereco(cliente.endereco);
      setNumero(cliente.numero);
      setComplemento(cliente.complemento ?? '');
      setBairro(cliente.bairro);
      setCidade(cliente.cidade);
      setEstado(cliente.estado);
      sincronizarCepInicial(cliente.cep);
    }
  }, [cliente, sincronizarCepInicial]);

  const handleCepChange = (valorBruto: string) => {
    const formatado = formatarCep(valorBruto);
    setCep(formatado);
    void buscarPorCep(formatado, (dados) => {
      setEndereco((prev) => dados.logradouro || prev);
      setBairro((prev) => dados.bairro || prev);
      setCidade((prev) => dados.localidade || prev);
      setEstado((prev) => dados.uf || prev);
    });
  };

  const handleSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    if (!user) return;
    if (nome.trim().length < 3) {
      setErro('Informe seu nome completo (mínimo 3 caracteres).');
      return;
    }
    if (!validarTelefone(telefone)) {
      setErro('Informe um telefone válido com DDD.');
      return;
    }
    if (!validarCep(cep)) {
      setErro('Informe um CEP válido com 8 dígitos.');
      return;
    }
    if (
      endereco.trim().length < 2 ||
      !numero.trim() ||
      bairro.trim().length < 2 ||
      cidade.trim().length < 2 ||
      !validarEstadoUF(estado)
    ) {
      setErro('Preencha todos os campos obrigatórios do endereço.');
      return;
    }

    setSalvando(true);
    try {
      await salvarPerfilCliente(user.id, {
        nome,
        telefone,
        cep,
        endereco,
        numero,
        complemento: complemento || null,
        bairro,
        cidade,
        estado,
      });
      await refreshPerfil();
      setSucesso('Seus dados foram atualizados com sucesso no Supabase.');
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao atualizar seus dados.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-brand-borda bg-white p-6 shadow-card sm:p-10">
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4 border-b border-brand-pergaminho pb-5">
          <div>
            <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
              Perfil do Cliente
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
              Minha Conta
            </h1>
            <p className="mt-1 text-sm text-brand-ardosia">
              E-mail de acesso: <strong className="text-brand-carvao">{user?.email}</strong>
            </p>
          </div>

          {cliente?.data_cadastro && (
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-pergaminho px-3.5 py-1.5 text-xs font-medium text-brand-ardosia">
              <UserCheck className="h-4 w-4 text-brand-oliva" />
              <span>Cadastro em {formatarDataHora(cliente.data_cadastro)}</span>
            </div>
          )}
        </div>

        {erro && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-semantic-erro/30 bg-red-50 px-4 py-3 text-sm text-semantic-erro"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{erro}</span>
          </div>
        )}

        {sucesso && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-semantic-sucesso"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{sucesso}</span>
          </div>
        )}

        <form onSubmit={handleSalvar} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="acc-nome" className="block text-xs font-semibold text-brand-carvao mb-1">
                Nome completo *
              </label>
              <input
                id="acc-nome"
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="acc-tel" className="block text-xs font-semibold text-brand-carvao mb-1">
                Telefone / WhatsApp *
              </label>
              <input
                id="acc-tel"
                type="tel"
                required
                value={telefone}
                onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 border-t border-brand-pergaminho pt-5 sm:grid-cols-6">
            <div className="sm:col-span-2">
              <label htmlFor="acc-cep" className="block text-xs font-semibold text-brand-carvao mb-1">
                CEP *
              </label>
              <div className="relative">
                <input
                  id="acc-cep"
                  type="text"
                  inputMode="numeric"
                  maxLength={9}
                  required
                  value={cep}
                  onChange={(e) => handleCepChange(e.target.value)}
                  placeholder="19900-000"
                  className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 pr-9 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none"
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
              <label htmlFor="acc-end" className="block text-xs font-semibold text-brand-carvao mb-1">
                Endereço *
              </label>
              <input
                id="acc-end"
                type="text"
                required
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="acc-num" className="block text-xs font-semibold text-brand-carvao mb-1">
                Número *
              </label>
              <input
                id="acc-num"
                type="text"
                required
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label htmlFor="acc-comp" className="block text-xs font-semibold text-brand-carvao mb-1">
                Complemento
              </label>
              <input
                id="acc-comp"
                type="text"
                value={complemento}
                onChange={(e) => setComplemento(e.target.value)}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="acc-bairro" className="block text-xs font-semibold text-brand-carvao mb-1">
                Bairro *
              </label>
              <input
                id="acc-bairro"
                type="text"
                required
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="acc-cidade" className="block text-xs font-semibold text-brand-carvao mb-1">
                Cidade *
              </label>
              <input
                id="acc-cidade"
                type="text"
                required
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="acc-uf" className="block text-xs font-semibold text-brand-carvao mb-1">
                UF *
              </label>
              <input
                id="acc-uf"
                type="text"
                maxLength={2}
                required
                value={estado}
                onChange={(e) => setEstado(e.target.value.toUpperCase())}
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2.5 text-center text-sm uppercase"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={salvando}
              className="inline-flex items-center gap-2 rounded-full bg-brand-terracota px-7 py-3 font-ui text-sm font-bold text-brand-creme shadow-sm hover:bg-brand-brasa disabled:opacity-60 transition"
            >
              {salvando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Salvar Alterações</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
