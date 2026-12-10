import { getSupabaseClient } from '../lib/supabase';
import type {
  Administrador,
  Cliente,
  FormaPagamento,
  ModalidadeEntrega,
  Pedido,
  Pizza,
  PizzaBorda,
  PizzaCategoria,
  PizzaTamanho,
  StatusPedido,
} from '../types/database';

export async function verificarAdministrador(
  userId: string,
): Promise<Administrador | null> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('administradores')
    .select('*')
    .eq('id', userId)
    .eq('situacao', 'ativo')
    .maybeSingle();

  if (error) {
    return null;
  }

  return data as Administrador | null;
}

export interface DashboardIndicadores {
  totalPedidos: number;
  recebidos: number;
  emPreparo: number;
  emEntrega: number;
  entregues: number;
  cancelados: number;
  totalClientes: number;
  produtosDisponiveis: number;
  pedidosRecentes: Pedido[];
}

export async function carregarDashboardAdmin(): Promise<DashboardIndicadores> {
  const client = getSupabaseClient();

  const [pedidosRes, clientesCountRes, pizzasCountRes] = await Promise.all([
    client
      .from('pedidos')
      .select('*, itens_pedido(*), clientes(id, nome, email, telefone)')
      .order('data_criacao', { ascending: false }),
    client.from('clientes').select('id', { count: 'exact', head: true }),
    client
      .from('pizzas')
      .select('id', { count: 'exact', head: true })
      .eq('disponibilidade', true),
  ]);

  if (pedidosRes.error) {
    throw new Error(`Erro ao carregar pedidos: ${pedidosRes.error.message}`);
  }
  if (clientesCountRes.error) {
    throw new Error(`Erro ao contar clientes: ${clientesCountRes.error.message}`);
  }
  if (pizzasCountRes.error) {
    throw new Error(`Erro ao contar produtos: ${pizzasCountRes.error.message}`);
  }

  const pedidos = (pedidosRes.data ?? []).map((p) => ({
    ...p,
    subtotal: Number(p.subtotal),
    taxa_entrega: Number(p.taxa_entrega),
    valor_total: Number(p.valor_total),
    troco_para: p.troco_para !== null ? Number(p.troco_para) : null,
  })) as Pedido[];

  return {
    totalPedidos: pedidos.length,
    recebidos: pedidos.filter((p) => p.status === 'Recebido').length,
    emPreparo: pedidos.filter((p) => p.status === 'Em preparo').length,
    emEntrega: pedidos.filter((p) => p.status === 'Saiu para entrega').length,
    entregues: pedidos.filter((p) => p.status === 'Entregue').length,
    cancelados: pedidos.filter((p) => p.status === 'Cancelado').length,
    totalClientes: clientesCountRes.count ?? 0,
    produtosDisponiveis: pizzasCountRes.count ?? 0,
    pedidosRecentes: pedidos.slice(0, 6),
  };
}

// ----------------------------------------------------------------------------
// GESTÃO DE PRODUTOS (pizzas)
// ----------------------------------------------------------------------------
export interface PizzaFormInput {
  nome: string;
  descricao: string;
  ingredientes: string;
  preco: number;
  imagem_url: string;
  categoria: PizzaCategoria;
  destaque: boolean;
  disponibilidade: boolean;
}

export async function adminListarPizzas(): Promise<Pizza[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('pizzas')
    .select('*')
    .order('categoria', { ascending: true })
    .order('nome', { ascending: true });

  if (error) {
    throw new Error(`Erro ao listar produtos: ${error.message}`);
  }

  return (data ?? []).map((p) => ({ ...p, preco: Number(p.preco) })) as Pizza[];
}

export async function adminCriarPizza(input: PizzaFormInput): Promise<Pizza> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('pizzas')
    .insert({
      nome: input.nome.trim(),
      descricao: input.descricao.trim(),
      ingredientes: input.ingredientes.trim(),
      preco: input.preco,
      imagem_url: input.imagem_url.trim(),
      categoria: input.categoria,
      destaque: input.destaque,
      disponibilidade: input.disponibilidade,
    })
    .select('*')
    .single();

  if (error) {
    throw new Error(`Erro ao cadastrar produto: ${error.message}`);
  }
  return { ...data, preco: Number(data.preco) } as Pizza;
}

export async function adminAtualizarPizza(
  id: string,
  input: PizzaFormInput,
): Promise<Pizza> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('pizzas')
    .update({
      nome: input.nome.trim(),
      descricao: input.descricao.trim(),
      ingredientes: input.ingredientes.trim(),
      preco: input.preco,
      imagem_url: input.imagem_url.trim(),
      categoria: input.categoria,
      destaque: input.destaque,
      disponibilidade: input.disponibilidade,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(`Erro ao atualizar produto: ${error.message}`);
  }
  return { ...data, preco: Number(data.preco) } as Pizza;
}

export async function adminAlternarDisponibilidadePizza(
  id: string,
  disponibilidade: boolean,
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client
    .from('pizzas')
    .update({ disponibilidade })
    .eq('id', id);

  if (error) {
    throw new Error(`Erro ao alterar disponibilidade: ${error.message}`);
  }
}

export async function adminExcluirPizza(id: string): Promise<void> {
  const client = getSupabaseClient();
  const { count, error: countError } = await client
    .from('itens_pedido')
    .select('id', { count: 'exact', head: true })
    .eq('pizza_id', id);

  if (countError) {
    throw new Error(`Erro ao verificar dependências do produto: ${countError.message}`);
  }

  if ((count ?? 0) > 0) {
    throw new Error(
      'Este produto já faz parte de pedidos históricos e não pode ser excluído. Utilize a opção "Desativar" para preservá-lo no histórico.',
    );
  }

  const { error } = await client.from('pizzas').delete().eq('id', id);
  if (error) {
    throw new Error(`Erro ao excluir produto: ${error.message}`);
  }
}

// ----------------------------------------------------------------------------
// GESTÃO DE CLIENTES
// ----------------------------------------------------------------------------
export async function adminListarClientes(): Promise<Cliente[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('clientes')
    .select('*')
    .order('data_cadastro', { ascending: false });

  if (error) {
    throw new Error(`Erro ao listar clientes: ${error.message}`);
  }
  return (data ?? []) as Cliente[];
}

export async function adminAtualizarCliente(
  id: string,
  dados: Omit<Cliente, 'id' | 'data_cadastro' | 'data_atualizacao' | 'email'>,
): Promise<Cliente> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('clientes')
    .update({
      nome: dados.nome.trim(),
      telefone: dados.telefone.trim(),
      cep: dados.cep.replace(/\D/g, ''),
      endereco: dados.endereco.trim(),
      numero: dados.numero.trim(),
      complemento: dados.complemento?.trim() || null,
      bairro: dados.bairro.trim(),
      cidade: dados.cidade.trim(),
      estado: dados.estado.trim().toUpperCase(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw new Error(`Erro ao atualizar cliente: ${error.message}`);
  }
  return data as Cliente;
}

export async function adminListarPedidosDoCliente(clienteId: string): Promise<Pedido[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('pedidos')
    .select('*, itens_pedido(*)')
    .eq('cliente_id', clienteId)
    .order('data_criacao', { ascending: false });

  if (error) {
    throw new Error(`Erro ao consultar pedidos do cliente: ${error.message}`);
  }

  return (data ?? []).map((p) => ({
    ...p,
    subtotal: Number(p.subtotal),
    taxa_entrega: Number(p.taxa_entrega),
    valor_total: Number(p.valor_total),
    troco_para: p.troco_para !== null ? Number(p.troco_para) : null,
  })) as Pedido[];
}

// ----------------------------------------------------------------------------
// GESTÃO DE PEDIDOS
// ----------------------------------------------------------------------------
export async function adminListarPedidos(): Promise<Pedido[]> {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('pedidos')
    .select('*, itens_pedido(*), clientes(id, nome, email, telefone)')
    .order('data_criacao', { ascending: false });

  if (error) {
    throw new Error(`Erro ao listar pedidos: ${error.message}`);
  }

  return (data ?? []).map((p) => ({
    ...p,
    subtotal: Number(p.subtotal),
    taxa_entrega: Number(p.taxa_entrega),
    valor_total: Number(p.valor_total),
    troco_para: p.troco_para !== null ? Number(p.troco_para) : null,
  })) as Pedido[];
}

export async function adminAtualizarStatusPedido(
  pedidoId: string,
  novoStatus: StatusPedido,
  justificativa?: string,
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.rpc('admin_atualizar_status_pedido', {
    p_pedido_id: pedidoId,
    p_novo_status: novoStatus,
    p_justificativa: justificativa?.trim() || null,
  });

  if (error) {
    throw new Error(error.message || 'Erro ao atualizar status do pedido.');
  }
}

export interface AdminEditarPedidoPayload {
  pedidoId: string;
  itens: Array<{
    pizza_id: string;
    quantidade: number;
    tamanho: PizzaTamanho;
    borda: PizzaBorda;
    observacao_item?: string;
  }>;
  modalidade_entrega: ModalidadeEntrega;
  forma_pagamento: FormaPagamento;
  troco_para?: number | null;
  endereco?: {
    cep: string;
    endereco: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
  };
  observacoes?: string;
}

export async function adminEditarPedido(
  payload: AdminEditarPedidoPayload,
): Promise<void> {
  const client = getSupabaseClient();
  const { error } = await client.rpc('admin_editar_pedido', {
    p_pedido_id: payload.pedidoId,
    p_itens: payload.itens,
    p_modalidade_entrega: payload.modalidade_entrega,
    p_forma_pagamento: payload.forma_pagamento,
    p_troco_para: payload.troco_para ?? null,
    p_endereco: payload.endereco ?? null,
    p_observacoes: payload.observacoes ?? null,
  });

  if (error) {
    throw new Error(error.message || 'Erro ao editar pedido.');
  }
}
