import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  MapPin,
  RefreshCw,
  X,
  XCircle,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { StatusBadge } from '../../components/StatusBadge';
import {
  adminAtualizarStatusPedido,
  adminEditarPedido,
  adminListarPedidos,
} from '../../services/adminService';
import type {
  FormaPagamento,
  ModalidadeEntrega,
  Pedido,
  StatusPedido,
} from '../../types/database';
import { formatarCep, formatarDataHora, formatarMoeda } from '../../utils/formatters';

const FILTROS_STATUS: Array<'Todos' | StatusPedido> = [
  'Todos',
  'Recebido',
  'Em preparo',
  'Saiu para entrega',
  'Entregue',
  'Cancelado',
];

const PROXIMO_STATUS: Partial<Record<StatusPedido, StatusPedido>> = {
  Recebido: 'Em preparo',
  'Em preparo': 'Saiu para entrega',
  'Saiu para entrega': 'Entregue',
};

export function AdminPedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [filtro, setFiltro] = useState<'Todos' | StatusPedido>('Todos');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  // Modal Cancelamento
  const [cancelandoPedido, setCancelandoPedido] = useState<Pedido | null>(null);
  const [justificativaCancelamento, setJustificativaCancelamento] = useState('');
  const [processando, setProcessando] = useState(false);

  // Modal Edição de Pedido
  const [editandoPedido, setEditandoPedido] = useState<Pedido | null>(null);
  const [editQuantidades, setEditQuantidades] = useState<Record<string, number>>({});
  const [editModalidade, setEditModalidade] = useState<ModalidadeEntrega>('Entrega');
  const [editPagamento, setEditPagamento] = useState<FormaPagamento>('PIX na entrega');
  const [editEndereco, setEditEndereco] = useState({
    cep: '',
    endereco: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: 'SP',
  });

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await adminListarPedidos();
      setPedidos(lista);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao listar pedidos.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const filtrados = useMemo(() => {
    if (filtro === 'Todos') return pedidos;
    return pedidos.filter((p) => p.status === filtro);
  }, [pedidos, filtro]);

  const handleAvancarStatus = async (pedido: Pedido) => {
    const proximo = PROXIMO_STATUS[pedido.status];
    if (!proximo) return;

    setErro(null);
    setSucesso(null);
    try {
      await adminAtualizarStatusPedido(pedido.id, proximo);
      setSucesso(`Pedido #${pedido.numero_pedido} atualizado para "${proximo}".`);
      await carregar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao atualizar status.');
    }
  };

  const handleConfirmarCancelamento = async (e: FormEvent) => {
    e.preventDefault();
    if (!cancelandoPedido) return;
    if (justificativaCancelamento.trim().length < 5) {
      setErro('Informe uma justificativa clara (mínimo 5 caracteres) para cancelar.');
      return;
    }

    setProcessando(true);
    setErro(null);
    setSucesso(null);
    try {
      await adminAtualizarStatusPedido(
        cancelandoPedido.id,
        'Cancelado',
        justificativaCancelamento,
      );
      setSucesso(`Pedido #${cancelandoPedido.numero_pedido} cancelado com justificativa registrada.`);
      setCancelandoPedido(null);
      setJustificativaCancelamento('');
      await carregar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao cancelar pedido.');
    } finally {
      setProcessando(false);
    }
  };

  const abrirEdicaoPedido = (pedido: Pedido) => {
    const qMap: Record<string, number> = {};
    (pedido.itens_pedido ?? []).forEach((item) => {
      qMap[item.id] = item.quantidade;
    });
    setEditQuantidades(qMap);
    setEditModalidade(pedido.modalidade_entrega);
    setEditPagamento(pedido.forma_pagamento);
    setEditEndereco({
      cep: pedido.entrega_cep ?? '',
      endereco: pedido.entrega_endereco ?? '',
      numero: pedido.entrega_numero ?? '',
      complemento: pedido.entrega_complemento ?? '',
      bairro: pedido.entrega_bairro ?? '',
      cidade: pedido.entrega_cidade ?? '',
      estado: pedido.entrega_estado ?? 'SP',
    });
    setEditandoPedido(pedido);
  };

  const handleSalvarEdicaoPedido = async (e: FormEvent) => {
    e.preventDefault();
    if (!editandoPedido) return;

    const itensAtualizados = (editandoPedido.itens_pedido ?? [])
      .map((item) => ({
        pizza_id: item.pizza_id,
        quantidade: editQuantidades[item.id] ?? item.quantidade,
        tamanho: item.tamanho,
        borda: item.borda,
        observacao_item: item.observacao_item ?? undefined,
      }))
      .filter((i) => i.quantidade > 0);

    if (itensAtualizados.length === 0) {
      setErro('O pedido deve manter ao menos 1 item com quantidade maior que zero.');
      return;
    }

    setProcessando(true);
    setErro(null);
    setSucesso(null);
    try {
      await adminEditarPedido({
        pedidoId: editandoPedido.id,
        itens: itensAtualizados,
        modalidade_entrega: editModalidade,
        forma_pagamento: editPagamento,
        endereco: editModalidade === 'Entrega' ? editEndereco : undefined,
      });
      setSucesso(
        `Pedido #${editandoPedido.numero_pedido} atualizado e recalculado no banco de dados.`,
      );
      setEditandoPedido(null);
      await carregar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao editar pedido.');
    } finally {
      setProcessando(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            Operação de Pedidos
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
            Gestão de Pedidos
          </h1>
          <p className="mt-1 text-sm text-brand-ardosia">
            Avance etapas de preparo, ajuste itens ou cancele pedidos com justificativa.
          </p>
        </div>

        <button
          type="button"
          onClick={carregar}
          disabled={carregando}
          className="inline-flex items-center gap-2 rounded-full border border-brand-borda bg-white px-4 py-2 font-ui text-xs font-bold text-brand-carvao"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {/* Filtros */}
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTROS_STATUS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFiltro(st)}
            className={`rounded-full px-3.5 py-1.5 font-ui text-xs font-bold transition ${
              filtro === st
                ? 'bg-brand-terracota text-brand-creme'
                : 'border border-brand-borda bg-white text-brand-carvao hover:border-brand-terracota'
            }`}
          >
            {st}
          </button>
        ))}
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
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-brand-pergaminho/70" />
          ))}
        </div>
      ) : filtrados.length === 0 ? (
        <div className="rounded-2xl border border-brand-borda bg-white p-10 text-center text-sm text-brand-ardosia">
          Nenhum pedido encontrado para o filtro selecionado.
        </div>
      ) : (
        <div className="space-y-5">
          {filtrados.map((pedido) => {
            const proximo = PROXIMO_STATUS[pedido.status];
            const bloqueado = pedido.status === 'Entregue' || pedido.status === 'Cancelado';

            return (
              <article
                key={pedido.id}
                className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-pergaminho pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="font-display text-xl font-bold text-brand-carvao">
                        Pedido #{pedido.numero_pedido}
                      </h2>
                      <StatusBadge status={pedido.status} />
                    </div>
                    <p className="mt-1 text-xs text-brand-ardosia">
                      <strong>Cliente:</strong> {pedido.clientes?.nome || 'Cliente'} ({pedido.clientes?.telefone || '—'}) •{' '}
                      {formatarDataHora(pedido.data_criacao)}
                    </p>
                    <p className="mt-0.5 text-xs text-brand-ardosia">
                      <strong>Modalidade:</strong> {pedido.modalidade_entrega} •{' '}
                      <strong>Pagamento:</strong> {pedido.forma_pagamento}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="block text-[11px] uppercase text-brand-ardosia">Total</span>
                    <span className="font-ui text-xl font-bold text-brand-terracota">
                      {formatarMoeda(pedido.valor_total)}
                    </span>
                  </div>
                </div>

                {/* Itens */}
                <ul className="mt-3 divide-y divide-brand-pergaminho text-sm">
                  {(pedido.itens_pedido ?? []).map((item) => (
                    <li key={item.id} className="py-2 flex justify-between gap-2">
                      <div>
                        <span className="font-semibold">
                          {item.quantidade}x {item.nome_pizza}
                        </span>
                        <span className="ml-2 text-xs text-brand-ardosia">
                          ({item.tamanho}
                          {item.borda !== 'Não aplicável' ? `, Borda ${item.borda}` : ''})
                        </span>
                      </div>
                      <span className="font-ui font-semibold">
                        {formatarMoeda(item.subtotal_item)}
                      </span>
                    </li>
                  ))}
                </ul>

                {pedido.entrega_endereco && (
                  <p className="mt-3 flex items-start gap-1.5 text-xs text-brand-ardosia">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-terracota" />
                    <span>
                      {pedido.entrega_endereco}, {pedido.entrega_numero} — {pedido.entrega_bairro},{' '}
                      {pedido.entrega_cidade}/{pedido.entrega_estado}{' '}
                      {pedido.entrega_cep ? `• CEP ${formatarCep(pedido.entrega_cep)}` : ''}
                    </span>
                  </p>
                )}

                {pedido.motivo_cancelamento && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-semantic-erro">
                    <strong>Motivo do cancelamento:</strong> {pedido.motivo_cancelamento}
                  </p>
                )}

                {/* Ações Operacionais */}
                {!bloqueado && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-brand-pergaminho pt-4">
                    {proximo && (
                      <button
                        type="button"
                        onClick={() => handleAvancarStatus(pedido)}
                        className="rounded-full bg-brand-terracota px-4 py-2 font-ui text-xs font-bold text-brand-creme hover:bg-brand-brasa transition"
                      >
                        Avançar para "{proximo}"
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => abrirEdicaoPedido(pedido)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-brand-borda px-4 py-2 font-ui text-xs font-bold text-brand-carvao hover:border-brand-terracota"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Ajustar Pedido</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCancelandoPedido(pedido);
                        setJustificativaCancelamento('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-4 py-2 font-ui text-xs font-bold text-semantic-erro hover:bg-red-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Cancelar Pedido</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Cancelamento */}
      {cancelandoPedido && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/60" onClick={() => setCancelandoPedido(null)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-brand-carvao">
                Cancelar Pedido #{cancelandoPedido.numero_pedido}
              </h2>
              <button type="button" onClick={() => setCancelandoPedido(null)}><X className="h-5 w-5" /></button>
            </div>
            <p className="text-xs text-brand-ardosia mb-4">
              O pedido será preservado no histórico com registro de data, justificativa e administrador responsável.
            </p>
            <form onSubmit={handleConfirmarCancelamento} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Justificativa obrigatória *</label>
                <textarea
                  rows={3}
                  required
                  value={justificativaCancelamento}
                  onChange={(e) => setJustificativaCancelamento(e.target.value)}
                  placeholder="Ex.: Cliente solicitou cancelamento antes do preparo..."
                  className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCancelandoPedido(null)}
                  className="rounded-full border border-brand-borda px-4 py-2 text-xs font-bold"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={processando}
                  className="inline-flex items-center gap-1.5 rounded-full bg-semantic-erro px-5 py-2 text-xs font-bold text-white"
                >
                  {processando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Confirmar Cancelamento</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edição de Pedido */}
      {editandoPedido && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/60" onClick={() => setEditandoPedido(null)} />
          <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-brand-pergaminho pb-3">
              <h2 className="font-display text-xl font-bold text-brand-carvao">
                Ajustar Pedido #{editandoPedido.numero_pedido}
              </h2>
              <button type="button" onClick={() => setEditandoPedido(null)}><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSalvarEdicaoPedido} className="space-y-4">
              <div>
                <span className="block text-xs font-bold uppercase text-brand-ardosia mb-2">
                  Quantidades dos Itens
                </span>
                <div className="space-y-2">
                  {(editandoPedido.itens_pedido ?? []).map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl border border-brand-borda p-2.5 text-sm">
                      <span className="font-medium">{item.nome_pizza}</span>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={editQuantidades[item.id] ?? item.quantidade}
                        onChange={(e) =>
                          setEditQuantidades({
                            ...editQuantidades,
                            [item.id]: Number(e.target.value),
                          })
                        }
                        className="w-20 rounded-lg border border-brand-borda px-2 py-1 text-center text-sm"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Modalidade</label>
                  <select
                    value={editModalidade}
                    onChange={(e) => setEditModalidade(e.target.value as ModalidadeEntrega)}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  >
                    <option value="Entrega">Entrega</option>
                    <option value="Retirada">Retirada</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Pagamento</label>
                  <select
                    value={editPagamento}
                    onChange={(e) => setEditPagamento(e.target.value as FormaPagamento)}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  >
                    <option value="PIX na entrega">PIX na entrega</option>
                    <option value="Cartão de crédito na entrega">Cartão de crédito na entrega</option>
                    <option value="Cartão de débito na entrega">Cartão de débito na entrega</option>
                    <option value="Dinheiro">Dinheiro</option>
                  </select>
                </div>
              </div>

              {editModalidade === 'Entrega' && (
                <div className="grid grid-cols-4 gap-2 border-t border-brand-pergaminho pt-3">
                  <div className="col-span-3">
                    <label className="block text-xs font-semibold mb-1">Endereço</label>
                    <input
                      type="text"
                      value={editEndereco.endereco}
                      onChange={(e) => setEditEndereco({ ...editEndereco, endereco: e.target.value })}
                      className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Número</label>
                    <input
                      type="text"
                      value={editEndereco.numero}
                      onChange={(e) => setEditEndereco({ ...editEndereco, numero: e.target.value })}
                      className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <p className="text-[11px] text-brand-ardosia">
                Os novos subtotais e total geral serão recalculados automaticamente no PostgreSQL.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditandoPedido(null)}
                  className="rounded-full border border-brand-borda px-4 py-2 text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={processando}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-terracota px-5 py-2 text-xs font-bold text-white"
                >
                  {processando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Salvar e Recalcular</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
