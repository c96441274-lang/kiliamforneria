import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  History,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { StatusBadge } from '../../components/StatusBadge';
import {
  adminAtualizarCliente,
  adminListarClientes,
  adminListarPedidosDoCliente,
} from '../../services/adminService';
import { buscarEnderecoPorCep } from '../../services/viacepService';
import type { Cliente, Pedido } from '../../types/database';
import {
  formatarCep,
  formatarDataHora,
  formatarMoeda,
  formatarTelefone,
} from '../../utils/formatters';

export function AdminClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const [editando, setEditando] = useState<Cliente | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [buscandoCep, setBuscandoCep] = useState(false);

  const [historicoCliente, setHistoricoCliente] = useState<Cliente | null>(null);
  const [pedidosCliente, setPedidosCliente] = useState<Pedido[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await adminListarClientes();
      setClientes(lista);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao listar clientes.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const filtrados = useMemo(() => {
    const t = busca.trim().toLowerCase();
    if (!t) return clientes;
    return clientes.filter(
      (c) =>
        c.nome.toLowerCase().includes(t) ||
        (c.email ?? '').toLowerCase().includes(t) ||
        c.telefone.toLowerCase().includes(t),
    );
  }, [clientes, busca]);

  const handleBuscarCep = async () => {
    if (!editando) return;
    setBuscandoCep(true);
    try {
      const res = await buscarEnderecoPorCep(editando.cep);
      setEditando({
        ...editando,
        endereco: res.logradouro || editando.endereco,
        bairro: res.bairro || editando.bairro,
        cidade: res.localidade || editando.cidade,
        estado: res.uf || editando.estado,
      });
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao consultar ViaCEP.');
    } finally {
      setBuscandoCep(false);
    }
  };

  const handleSalvarEdicao = async (e: FormEvent) => {
    e.preventDefault();
    if (!editando) return;
    setSalvando(true);
    setErro(null);
    setSucesso(null);

    try {
      await adminAtualizarCliente(editando.id, {
        nome: editando.nome,
        telefone: editando.telefone,
        cep: editando.cep,
        endereco: editando.endereco,
        numero: editando.numero,
        complemento: editando.complemento,
        bairro: editando.bairro,
        cidade: editando.cidade,
        estado: editando.estado,
      });
      setSucesso(`Dados de ${editando.nome} atualizados.`);
      setEditando(null);
      await carregar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao atualizar cliente.');
    } finally {
      setSalvando(false);
    }
  };

  const abrirHistorico = async (cliente: Cliente) => {
    setHistoricoCliente(cliente);
    setCarregandoHistorico(true);
    try {
      const pedidos = await adminListarPedidosDoCliente(cliente.id);
      setPedidosCliente(pedidos);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar histórico.');
    } finally {
      setCarregandoHistorico(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            Base de Clientes
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
            Gestão de Clientes
          </h1>
          <p className="mt-1 text-sm text-brand-ardosia">
            Consulte dados cadastrais, atualize contato/endereço e visualize o histórico de pedidos.
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ardosia" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, e-mail ou telefone..."
            className="w-full rounded-full border border-brand-borda bg-white py-2.5 pl-10 pr-4 text-sm"
          />
        </div>
      </div>

      {erro && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-semantic-erro/30 bg-red-50 px-4 py-3 text-sm text-semantic-erro">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{erro}</span>
        </div>
      )}

      {sucesso && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-semantic-sucesso">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{sucesso}</span>
        </div>
      )}

      {carregando ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl bg-brand-pergaminho/70" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-brand-borda bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-brand-pergaminho bg-brand-creme/60 text-xs uppercase text-brand-ardosia">
              <tr>
                <th className="px-4 py-3">Nome / E-mail</th>
                <th className="px-4 py-3">Telefone</th>
                <th className="px-4 py-3">Cidade / UF</th>
                <th className="px-4 py-3">Cadastro</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-pergaminho">
              {filtrados.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    <span className="block font-semibold text-brand-carvao">{c.nome}</span>
                    <span className="text-xs text-brand-ardosia">{c.email || '—'}</span>
                  </td>
                  <td className="px-4 py-3 text-xs">{c.telefone}</td>
                  <td className="px-4 py-3 text-xs">
                    {c.cidade}/{c.estado}
                  </td>
                  <td className="px-4 py-3 text-xs text-brand-ardosia">
                    {formatarDataHora(c.data_cadastro)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditando(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand-borda px-2.5 py-1.5 text-xs font-semibold text-brand-carvao hover:border-brand-terracota"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirHistorico(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-brand-borda px-2.5 py-1.5 text-xs font-semibold text-brand-terracota hover:border-brand-terracota"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span>Pedidos</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Editar Cliente */}
      {editando && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/60" onClick={() => setEditando(null)} />
          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-brand-pergaminho pb-3">
              <h2 className="font-display text-xl font-bold text-brand-carvao">
                Editar Cliente
              </h2>
              <button type="button" onClick={() => setEditando(null)}><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSalvarEdicao} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Nome</label>
                <input
                  type="text"
                  required
                  value={editando.nome}
                  onChange={(e) => setEditando({ ...editando, nome: e.target.value })}
                  className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Telefone</label>
                <input
                  type="text"
                  required
                  value={editando.telefone}
                  onChange={(e) =>
                    setEditando({ ...editando, telefone: formatarTelefone(e.target.value) })
                  }
                  className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold mb-1">CEP</label>
                  <input
                    type="text"
                    required
                    value={formatarCep(editando.cep)}
                    onChange={(e) => setEditando({ ...editando, cep: e.target.value })}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleBuscarCep}
                    disabled={buscandoCep}
                    className="w-full rounded-xl border border-brand-terracota px-3 py-2 font-ui text-xs font-bold text-brand-terracota hover:bg-brand-terracota hover:text-white"
                  >
                    {buscandoCep ? 'Buscando...' : 'ViaCEP'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div className="col-span-3">
                  <label className="block text-xs font-semibold mb-1">Endereço</label>
                  <input
                    type="text"
                    required
                    value={editando.endereco}
                    onChange={(e) => setEditando({ ...editando, endereco: e.target.value })}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Número</label>
                  <input
                    type="text"
                    required
                    value={editando.numero}
                    onChange={(e) => setEditando({ ...editando, numero: e.target.value })}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold mb-1">Bairro</label>
                  <input
                    type="text"
                    required
                    value={editando.bairro}
                    onChange={(e) => setEditando({ ...editando, bairro: e.target.value })}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Cidade</label>
                  <input
                    type="text"
                    required
                    value={editando.cidade}
                    onChange={(e) => setEditando({ ...editando, cidade: e.target.value })}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">UF</label>
                  <input
                    type="text"
                    maxLength={2}
                    required
                    value={editando.estado}
                    onChange={(e) =>
                      setEditando({ ...editando, estado: e.target.value.toUpperCase() })
                    }
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm uppercase"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditando(null)}
                  className="rounded-full border border-brand-borda px-4 py-2 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-terracota px-5 py-2 text-xs font-bold text-white"
                >
                  {salvando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Histórico de Pedidos do Cliente */}
      {historicoCliente && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/60" onClick={() => setHistoricoCliente(null)} />
          <div className="relative z-10 max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-brand-pergaminho pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-brand-carvao">
                  Pedidos de {historicoCliente.nome}
                </h2>
                <p className="text-xs text-brand-ardosia">{historicoCliente.telefone}</p>
              </div>
              <button type="button" onClick={() => setHistoricoCliente(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {carregandoHistorico ? (
              <p className="py-6 text-center text-sm text-brand-ardosia">Carregando...</p>
            ) : pedidosCliente.length === 0 ? (
              <p className="py-6 text-center text-sm text-brand-ardosia">
                Nenhum pedido encontrado para este cliente.
              </p>
            ) : (
              <div className="space-y-3">
                {pedidosCliente.map((p) => (
                  <div key={p.id} className="rounded-xl border border-brand-borda p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-ui font-bold">Pedido #{p.numero_pedido}</span>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="mt-1 text-xs text-brand-ardosia">
                      {formatarDataHora(p.data_criacao)} • {p.modalidade_entrega} •{' '}
                      <strong className="text-brand-terracota">
                        {formatarMoeda(p.valor_total)}
                      </strong>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
