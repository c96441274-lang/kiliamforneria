import { getSupabaseClient } from '../lib/supabase';
import type {
  FinalizarPedidoPayload,
  FinalizarPedidoResposta,
  Pedido,
} from '../types/database';

export async function finalizarPedidoTransacional(
  payload: FinalizarPedidoPayload,
): Promise<FinalizarPedidoResposta> {
  const client = getSupabaseClient();

  const { data, error } = await client.rpc('finalizar_pedido', {
    p_itens: payload.itens,
    p_modalidade_entrega: payload.modalidade_entrega,
    p_forma_pagamento: payload.forma_pagamento,
    p_troco_para: payload.troco_para ?? null,
    p_endereco: payload.endereco ?? null,
    p_observacoes: payload.observacoes ?? null,
  });

  if (error) {
    throw new Error(error.message || 'Erro ao registrar pedido no servidor.');
  }

  return data as FinalizarPedidoResposta;
}

export async function listarMeusPedidos(clienteId: string): Promise<Pedido[]> {
  const client = getSupabaseClient();

  const { data, error } = await client
    .from('pedidos')
    .select(
      `
      *,
      itens_pedido (*)
    `,
    )
    .eq('cliente_id', clienteId)
    .order('data_criacao', { ascending: false });

  if (error) {
    throw new Error(`Erro ao carregar histórico de pedidos: ${error.message}`);
  }

  return (data ?? []).map((pedido) => ({
    ...pedido,
    subtotal: Number(pedido.subtotal),
    taxa_entrega: Number(pedido.taxa_entrega),
    valor_total: Number(pedido.valor_total),
    troco_para: pedido.troco_para !== null ? Number(pedido.troco_para) : null,
    itens_pedido: (pedido.itens_pedido ?? []).map((item: Record<string, unknown>) => ({
      ...item,
      preco_unitario: Number(item.preco_unitario),
      subtotal_item: Number(item.subtotal_item),
    })),
  })) as Pedido[];
}
