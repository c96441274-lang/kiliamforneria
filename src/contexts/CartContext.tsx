import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, Pizza, PizzaBorda, PizzaTamanho } from '../types/database';
import { buildCartItemKey, calcularPrecoUnitarioPreview } from '../utils/pricing';

interface AddItemParams {
  pizza: Pizza;
  tamanho: PizzaTamanho;
  borda: PizzaBorda;
  observacao?: string;
  quantidade?: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  feedbackMsg: string | null;
  openCart: () => void;
  closeCart: () => void;
  addItem: (params: AddItemParams) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantidade: number) => void;
  clearCart: () => void;
  clearFeedback: () => void;
  totalItems: number;
  subtotalPreview: number;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

/**
 * Carrinho mantido exclusivamente em memória durante a sessão aberta da página.
 * Nenhum dado comercial é gravado em localStorage ou sessionStorage.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const clearFeedback = useCallback(() => setFeedbackMsg(null), []);

  const addItem = useCallback(
    ({ pizza, tamanho, borda, observacao = '', quantidade = 1 }: AddItemParams) => {
      if (!pizza.disponibilidade) return;

      const obsLimpa = observacao.trim().slice(0, 200);
      const tamanhoFinal: PizzaTamanho =
        pizza.categoria === 'Bebidas e Acompanhamentos' ? 'Único' : tamanho;
      const bordaFinal: PizzaBorda =
        pizza.categoria === 'Bebidas e Acompanhamentos' ? 'Não aplicável' : borda;

      const key = buildCartItemKey(pizza.id, tamanhoFinal, bordaFinal, obsLimpa);

      setItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantidade: Math.min(50, item.quantidade + quantidade) }
              : item,
          );
        }
        return [
          ...prev,
          {
            key,
            pizza,
            tamanho: tamanhoFinal,
            borda: bordaFinal,
            observacao: obsLimpa,
            quantidade: Math.min(50, Math.max(1, quantidade)),
          },
        ];
      });

      setFeedbackMsg(`"${pizza.nome}" adicionada ao carrinho.`);
      window.setTimeout(() => {
        setFeedbackMsg((atual) =>
          atual === `"${pizza.nome}" adicionada ao carrinho.` ? null : atual,
        );
      }, 3200);
    },
    [],
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const updateQuantity = useCallback((key: string, quantidade: number) => {
    if (quantidade <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, quantidade: Math.min(50, Math.max(1, quantidade)) }
          : item,
      ),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((acc, item) => acc + item.quantidade, 0),
    [items],
  );

  const subtotalPreview = useMemo(
    () =>
      items.reduce((acc, item) => {
        const unit = calcularPrecoUnitarioPreview(
          item.pizza,
          item.tamanho,
          item.borda,
        );
        return acc + unit * item.quantidade;
      }, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        feedbackMsg,
        openCart,
        closeCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        clearFeedback,
        totalItems,
        subtotalPreview,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart deve ser utilizado dentro de CartProvider.');
  }
  return ctx;
}
