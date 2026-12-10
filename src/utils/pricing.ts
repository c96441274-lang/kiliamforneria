import type { Pizza, PizzaBorda, PizzaTamanho } from '../types/database';

export const TAXA_ENTREGA_FIXA = 8.0;
export const ADICIONAL_BORDA_RECHEADA = 10.0;

/**
 * Calcula uma prévia do preço unitário na interface seguindo exatamente
 * a mesma regra executada no PostgreSQL pela RPC finalizar_pedido.
 * O valor oficial cobrado no pedido é sempre recalculado no banco.
 */
export function calcularPrecoUnitarioPreview(
  pizza: Pick<Pizza, 'preco' | 'categoria'>,
  tamanho: PizzaTamanho,
  borda: PizzaBorda,
): number {
  if (pizza.categoria === 'Bebidas e Acompanhamentos') {
    return Number(pizza.preco);
  }

  const baseTamanho =
    tamanho === 'Média (6 fatias)'
      ? Math.round(Number(pizza.preco) * 0.85 * 100) / 100
      : Number(pizza.preco);

  const extraBorda =
    borda === 'Catupiry' || borda === 'Cheddar' ? ADICIONAL_BORDA_RECHEADA : 0;

  return Math.round((baseTamanho + extraBorda) * 100) / 100;
}

export function buildCartItemKey(
  pizzaId: string,
  tamanho: PizzaTamanho,
  borda: PizzaBorda,
  observacao: string,
): string {
  return `${pizzaId}::${tamanho}::${borda}::${observacao.trim().toLowerCase()}`;
}
