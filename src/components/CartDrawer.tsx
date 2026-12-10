import { useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { formatarMoeda } from '../utils/formatters';
import { calcularPrecoUnitarioPreview } from '../utils/pricing';

export function CartDrawer() {
  const {
    items,
    isOpen,
    feedbackMsg,
    closeCart,
    removeItem,
    updateQuantity,
    clearCart,
    clearFeedback,
    subtotalPreview,
    totalItems,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleIrParaCheckout = () => {
    if (items.length === 0) return;
    closeCart();
    if (!user) {
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <>
      {/* Toast discreto ao adicionar item */}
      {feedbackMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-brand-dourado/40 bg-brand-carvao px-4 py-3 text-sm font-medium text-brand-creme shadow-elevated animate-fade-up"
        >
          <ShoppingBag className="h-4 w-4 text-brand-dourado" />
          <span>{feedbackMsg}</span>
          <button
            type="button"
            onClick={clearFeedback}
            className="text-brand-borda hover:text-brand-creme"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Backdrop e Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Carrinho de compras">
          <div
            className="fixed inset-0 bg-brand-carvao/60 backdrop-blur-xs transition-opacity"
            onClick={closeCart}
          />

          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-brand-creme shadow-2xl">
            {/* Cabeçalho */}
            <div className="flex items-center justify-between border-b border-brand-borda px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-bold text-brand-carvao">
                  Seu Carrinho
                </h2>
                <p className="text-xs text-brand-ardosia">
                  {totalItems === 0
                    ? 'Nenhum item selecionado'
                    : `${totalItems} ${totalItems === 1 ? 'item' : 'itens'} no pedido`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeCart}
                className="rounded-full p-2 text-brand-ardosia hover:bg-brand-pergaminho hover:text-brand-carvao"
                aria-label="Fechar carrinho"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Lista de Itens */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-pergaminho text-brand-terracota">
                    <ShoppingBag className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-brand-carvao">
                    Seu carrinho está vazio
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-brand-ardosia">
                    Explore nossas pizzas artesanais assadas na pedra e monte o seu momento.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeCart();
                      navigate('/cardapio');
                    }}
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-terracota px-5 py-2.5 font-ui text-sm font-semibold text-brand-creme hover:bg-brand-brasa transition"
                  >
                    Explorar Cardápio
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => {
                    const unit = calcularPrecoUnitarioPreview(
                      item.pizza,
                      item.tamanho,
                      item.borda,
                    );
                    const sub = unit * item.quantidade;

                    return (
                      <li
                        key={item.key}
                        className="rounded-xl border border-brand-borda bg-white p-4 shadow-sm"
                      >
                        <div className="flex gap-3.5">
                          <img
                            src={item.pizza.imagem_url}
                            alt={item.pizza.nome}
                            className="h-16 w-16 shrink-0 rounded-lg object-cover bg-brand-pergaminho"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-display text-base font-bold text-brand-carvao leading-snug">
                                {item.pizza.nome}
                              </h3>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                className="text-brand-ardosia hover:text-semantic-erro transition-colors"
                                aria-label={`Remover ${item.pizza.nome}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>

                            <p className="mt-0.5 text-xs text-brand-ardosia">
                              {item.tamanho}
                              {item.borda !== 'Não aplicável' ? ` • Borda ${item.borda}` : ''}
                            </p>

                            {item.observacao && (
                              <p className="mt-1 rounded bg-brand-pergaminho/70 px-2 py-1 text-xs italic text-brand-ardosia">
                                Obs.: {item.observacao}
                              </p>
                            )}

                            <div className="mt-3 flex items-center justify-between">
                              <div className="inline-flex items-center rounded-full border border-brand-borda bg-brand-creme">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.key, item.quantidade - 1)}
                                  className="p-1.5 text-brand-carvao hover:text-brand-terracota"
                                  aria-label="Diminuir quantidade"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="min-w-[28px] text-center font-ui text-xs font-bold">
                                  {item.quantidade}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.key, item.quantidade + 1)}
                                  className="p-1.5 text-brand-carvao hover:text-brand-terracota"
                                  aria-label="Aumentar quantidade"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <div className="text-right">
                                <span className="block font-ui text-sm font-bold text-brand-terracota">
                                  {formatarMoeda(sub)}
                                </span>
                                <span className="text-[11px] text-brand-ardosia">
                                  {formatarMoeda(unit)} un.
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Rodapé do Carrinho */}
            {items.length > 0 && (
              <div className="border-t border-brand-borda bg-white px-6 py-5 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-brand-ardosia">
                    <span>Subtotal estimado</span>
                    <span className="font-ui font-semibold text-brand-carvao">
                      {formatarMoeda(subtotalPreview)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-brand-ardosia">
                    <span>Entrega ou Retirada</span>
                    <span>Definido na finalização</span>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-brand-pergaminho pt-3">
                  <span className="font-ui text-sm font-bold text-brand-carvao">
                    Total dos itens
                  </span>
                  <span className="font-ui text-lg font-bold text-brand-terracota">
                    {formatarMoeda(subtotalPreview)}
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={handleIrParaCheckout}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-terracota px-5 py-3 font-ui text-sm font-bold text-brand-creme shadow-sm hover:bg-brand-brasa transition"
                  >
                    <span>{user ? 'Finalizar Pedido' : 'Entrar para Finalizar'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="w-full py-1.5 font-ui text-xs font-semibold text-brand-ardosia hover:text-semantic-erro transition-colors"
                  >
                    Limpar carrinho
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
