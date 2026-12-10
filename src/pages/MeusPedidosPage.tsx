import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  MapPin,
  Package,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { OrderTimeline, StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { supabase } from '../lib/supabase';
import { listarMeusPedidos } from '../services/pedidosService';
import { listarPizzasDisponiveis } from '../services/pizzasService';
import type { Pedido } from '../types/database';
import { formatarCep, formatarDataHora, formatarMoeda } from '../utils/formatters';

export function MeusPedidosPage() {
  const { user } = useAuth();
  const { addItem, openCart } = useCart();

  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [avisoRecompra, setAvisoRecompra] = useState<string | null>(null);

  const carregarPedidos = useCallback(async () => {
    if (!user) return;
    setCarregando(true);
    setErro(null);
    try {
      const lista = await listarMeusPedidos(user.id);
      setPedidos(lista);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao consultar seus pedidos.');
    } finally {
      setCarregando(false);
    }
  }, [user]);

  useEffect(() => {
    carregarPedidos();
  }, [carregarPedidos]);

  // Atualização em tempo real via Supabase Realtime + fallback periódico (30s)
  useEffect(() => {
    if (!user || !supabase) return;

    const channel = supabase
      .channel(`pedidos-cliente-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'pedidos',
          filter: `cliente_id=eq.${user.id}`,
        },
        () => {
          carregarPedidos();
        },
      )
      .subscribe();

    const intervalId = window.setInterval(() => {
      carregarPedidos();
    }, 30000);

    return () => {
      window.clearInterval(intervalId);
      supabase?.removeChannel(channel);
    };
  }, [user, carregarPedidos]);

  const handlePedirNovamente = async (pedido: Pedido) => {
    setAvisoRecompra(null);
    const itens = pedido.itens_pedido ?? [];
    if (itens.length === 0) return;

    try {
      const pizzasAtuais = await listarPizzasDisponiveis();
      let adicionados = 0;
      const indisponiveis: string[] = [];

      for (const item of itens) {
        const pizzaAtual = pizzasAtuais.find((p) => p.id === item.pizza_id);
        if (pizzaAtual && pizzaAtual.disponibilidade) {
          addItem({
            pizza: pizzaAtual,
            tamanho: item.tamanho,
            borda: item.borda,
            observacao: item.observacao_item ?? '',
            quantidade: item.quantidade,
          });
          adicionados += 1;
        } else {
          indisponiveis.push(item.nome_pizza);
        }
      }

      if (indisponiveis.length > 0) {
        setAvisoRecompra(
          `Alguns itens não estão disponíveis no momento e não foram adicionados: ${indisponiveis.join(', ')}.`,
        );
      }

      if (adicionados > 0) {
        openCart();
      }
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao repetir pedido.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-brand-borda pb-5">
        <div>
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            Histórico e Acompanhamento
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
            Meus Pedidos
          </h1>
          <p className="mt-1 text-sm text-brand-ardosia">
            Consulte seus pedidos realizados e acompanhe o status atualizado diretamente do Supabase.
          </p>
        </div>

        <button
          type="button"
          onClick={carregarPedidos}
          disabled={carregando}
          className="inline-flex items-center gap-2 rounded-full border border-brand-borda bg-white px-4 py-2 font-ui text-xs font-bold text-brand-carvao hover:border-brand-terracota hover:text-brand-terracota transition"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`} />
          <span>Atualizar Status</span>
        </button>
      </div>

      {avisoRecompra && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {avisoRecompra}
        </div>
      )}

      {carregando ? (
        <div className="space-y-4">
          {[1, 2].map((idx) => (
            <div
              key={idx}
              className="h-52 animate-pulse rounded-2xl border border-brand-borda bg-brand-pergaminho/70"
            />
          ))}
        </div>
      ) : erro ? (
        <div className="rounded-2xl border border-semantic-erro/30 bg-red-50 p-6 text-semantic-erro">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-ui text-sm font-bold">Erro ao consultar pedidos</p>
              <p className="mt-1 text-sm">{erro}</p>
            </div>
          </div>
        </div>
      ) : pedidos.length === 0 ? (
        <div className="rounded-3xl border border-brand-borda bg-white p-12 text-center shadow-card">
          <Package className="mx-auto mb-3 h-11 w-11 text-brand-terracota" />
          <h2 className="font-display text-2xl font-bold text-brand-carvao">
            Você ainda não possui pedidos
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-brand-ardosia">
            Escolha sua pizza favorita no cardápio e acompanhe por aqui cada etapa do preparo até a entrega.
          </p>
          <Link
            to="/cardapio"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme hover:bg-brand-brasa"
          >
            <span>Explorar Cardápio</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {pedidos.map((pedido) => (
            <article
              key={pedido.id}
              className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card"
            >
              {/* Cabeçalho do Pedido */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-pergaminho pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-xl font-bold text-brand-carvao">
                      Pedido #{pedido.numero_pedido}
                    </h2>
                    <StatusBadge status={pedido.status} />
                  </div>
                  <p className="mt-1 text-xs text-brand-ardosia">
                    Realizado em {formatarDataHora(pedido.data_criacao)} •{' '}
                    {pedido.modalidade_entrega} • {pedido.forma_pagamento}
                  </p>
                </div>

                <div className="text-right">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-brand-ardosia">
                    Valor Total
                  </span>
                  <span className="font-ui text-xl font-bold text-brand-terracota">
                    {formatarMoeda(pedido.valor_total)}
                  </span>
                </div>
              </div>

              {/* Linha do tempo do Status */}
              <OrderTimeline
                status={pedido.status}
                modalidade={pedido.modalidade_entrega}
              />

              {/* Itens do Pedido */}
              <div className="mt-5 rounded-xl bg-brand-creme/70 p-4">
                <h3 className="font-ui text-xs font-bold uppercase tracking-wider text-brand-ardosia mb-2.5">
                  Itens do Pedido
                </h3>
                <ul className="divide-y divide-brand-borda/60 text-sm">
                  {(pedido.itens_pedido ?? []).map((item) => (
                    <li key={item.id} className="py-2 flex items-start justify-between gap-3">
                      <div>
                        <span className="font-semibold text-brand-carvao">
                          {item.quantidade}x {item.nome_pizza}
                        </span>
                        <span className="block text-xs text-brand-ardosia">
                          {item.tamanho}
                          {item.borda !== 'Não aplicável' ? ` • Borda ${item.borda}` : ''}
                          {' • '}
                          {formatarMoeda(item.preco_unitario)} un.
                        </span>
                        {item.observacao_item && (
                          <span className="block text-xs italic text-brand-ardosia">
                            Obs.: {item.observacao_item}
                          </span>
                        )}
                      </div>
                      <span className="font-ui font-bold text-brand-carvao">
                        {formatarMoeda(item.subtotal_item)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap justify-between gap-2 border-t border-brand-borda/70 pt-2.5 text-xs text-brand-ardosia">
                  <span>Subtotal: {formatarMoeda(pedido.subtotal)}</span>
                  <span>Taxa de entrega: {formatarMoeda(pedido.taxa_entrega)}</span>
                </div>
              </div>

              {/* Rodapé do Card: Endereço + Pedir Novamente */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                {pedido.entrega_endereco && (
                  <p className="flex items-start gap-1.5 text-xs text-brand-ardosia">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-terracota" />
                    <span>
                      {pedido.entrega_endereco}, {pedido.entrega_numero}
                      {pedido.entrega_complemento ? ` (${pedido.entrega_complemento})` : ''} —{' '}
                      {pedido.entrega_bairro}, {pedido.entrega_cidade}/{pedido.entrega_estado}{' '}
                      {pedido.entrega_cep ? `• CEP ${formatarCep(pedido.entrega_cep)}` : ''}
                    </span>
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => handlePedirNovamente(pedido)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-brand-terracota px-4 py-1.5 font-ui text-xs font-bold text-brand-terracota hover:bg-brand-terracota hover:text-brand-creme transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Pedir novamente</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
