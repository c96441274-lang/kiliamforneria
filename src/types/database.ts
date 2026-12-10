export type PizzaCategoria =
  | 'Pizzas Clássicas'
  | 'Especiais da Forneria'
  | 'Pizzas Doces'
  | 'Bebidas e Acompanhamentos';

export type PizzaTamanho = 'Média (6 fatias)' | 'Grande (8 fatias)' | 'Único';

export type PizzaBorda = 'Tradicional' | 'Catupiry' | 'Cheddar' | 'Não aplicável';

export type StatusPedido =
  | 'Recebido'
  | 'Em preparo'
  | 'Saiu para entrega'
  | 'Entregue'
  | 'Cancelado';

export type ModalidadeEntrega = 'Entrega' | 'Retirada';

export type FormaPagamento =
  | 'PIX na entrega'
  | 'Cartão de crédito na entrega'
  | 'Cartão de débito na entrega'
  | 'Cartão na entrega'
  | 'Dinheiro';

export interface Pizza {
  id: string;
  nome: string;
  descricao: string;
  ingredientes: string;
  preco: number;
  imagem_url: string;
  categoria: PizzaCategoria;
  destaque: boolean;
  disponibilidade: boolean;
  data_criacao: string;
}

export interface Cliente {
  id: string;
  nome: string;
  email?: string | null;
  telefone: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  cidade: string;
  estado: string;
  data_cadastro: string;
  data_atualizacao?: string;
}

export interface Administrador {
  id: string;
  nome: string;
  email: string;
  situacao: 'ativo' | 'inativo';
  data_criacao: string;
}

export interface PedidoHistoricoStatus {
  id: string;
  pedido_id: string;
  status_anterior: string | null;
  status_novo: StatusPedido;
  justificativa: string | null;
  alterado_por: string | null;
  data_alteracao: string;
}

export interface ItemPedido {
  id: string;
  pedido_id: string;
  pizza_id: string;
  nome_pizza: string;
  tamanho: PizzaTamanho;
  borda: PizzaBorda;
  observacao_item: string | null;
  quantidade: number;
  preco_unitario: number;
  subtotal_item: number;
}

export interface Pedido {
  id: string;
  numero_pedido: number;
  cliente_id: string;
  status: StatusPedido;
  modalidade_entrega: ModalidadeEntrega;
  forma_pagamento: FormaPagamento;
  troco_para: number | null;
  subtotal: number;
  taxa_entrega: number;
  valor_total: number;
  entrega_cep: string | null;
  entrega_endereco: string | null;
  entrega_numero: string | null;
  entrega_complemento: string | null;
  entrega_bairro: string | null;
  entrega_cidade: string | null;
  entrega_estado: string | null;
  observacoes: string | null;
  motivo_cancelamento?: string | null;
  cancelado_em?: string | null;
  cancelado_por?: string | null;
  data_criacao: string;
  data_atualizacao: string;
  itens_pedido?: ItemPedido[];
  clientes?: Pick<Cliente, 'id' | 'nome' | 'email' | 'telefone'> | null;
}

export interface CartItem {
  key: string;
  pizza: Pizza;
  tamanho: PizzaTamanho;
  borda: PizzaBorda;
  observacao: string;
  quantidade: number;
}

export interface FinalizarPedidoPayload {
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

export interface FinalizarPedidoResposta {
  id: string;
  numero_pedido: number;
  status: StatusPedido;
  modalidade_entrega: ModalidadeEntrega;
  forma_pagamento: FormaPagamento;
  subtotal: number;
  taxa_entrega: number;
  valor_total: number;
  data_criacao: string;
}
