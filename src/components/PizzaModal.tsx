import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import type { Pizza, PizzaBorda, PizzaTamanho } from '../types/database';
import { formatarMoeda } from '../utils/formatters';
import { ADICIONAL_BORDA_RECHEADA, calcularPrecoUnitarioPreview } from '../utils/pricing';

interface PizzaModalProps {
  pizza: Pizza | null;
  onClose: () => void;
}

const TAMANHOS: PizzaTamanho[] = ['Grande (8 fatias)', 'Média (6 fatias)'];
const BORDAS: PizzaBorda[] = ['Tradicional', 'Catupiry', 'Cheddar'];

export function PizzaModal({ pizza, onClose }: PizzaModalProps) {
  const { addItem } = useCart();
  const [tamanho, setTamanho] = useState<PizzaTamanho>('Grande (8 fatias)');
  const [borda, setBorda] = useState<PizzaBorda>('Tradicional');
  const [observacao, setObservacao] = useState('');
  const [quantidade, setQuantidade] = useState(1);

  useEffect(() => {
    if (pizza) {
      setTamanho(
        pizza.categoria === 'Bebidas e Acompanhamentos' ? 'Único' : 'Grande (8 fatias)',
      );
      setBorda(
        pizza.categoria === 'Bebidas e Acompanhamentos' ? 'Não aplicável' : 'Tradicional',
      );
      setObservacao('');
      setQuantidade(1);
    }
  }, [pizza]);

  if (!pizza) return null;

  const isBebida = pizza.categoria === 'Bebidas e Acompanhamentos';
  const precoUnitario = calcularPrecoUnitarioPreview(pizza, tamanho, borda);
  const precoTotal = precoUnitario * quantidade;

  const handleAdicionar = () => {
    addItem({
      pizza,
      tamanho,
      borda,
      observacao,
      quantidade,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-pizza-titulo"
    >
      <div
        className="fixed inset-0 bg-brand-carvao/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-brand-borda bg-brand-creme shadow-2xl animate-fade-up">
        {/* Topo com imagem */}
        <div className="relative aspect-[16/9] w-full bg-brand-pergaminho">
          <img
            src={pizza.imagem_url}
            alt={pizza.nome}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            className="absolute right-3 top-3 rounded-full bg-brand-carvao/80 p-2 text-brand-creme hover:bg-brand-carvao"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="absolute bottom-3 left-3 rounded-full bg-brand-carvao/85 px-3 py-1 font-ui text-xs font-bold uppercase tracking-wider text-brand-dourado">
            {pizza.categoria}
          </span>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h2
              id="modal-pizza-titulo"
              className="font-display text-2xl font-bold text-brand-carvao"
            >
              {pizza.nome}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-brand-ardosia">
              {pizza.descricao}
            </p>
            <p className="mt-2 rounded-lg bg-brand-pergaminho/70 px-3 py-2 text-xs text-brand-ardosia">
              <strong className="text-brand-carvao">Ingredientes:</strong>{' '}
              {pizza.ingredientes}
            </p>
          </div>

          {!isBebida && (
            <>
              {/* Tamanho */}
              <div>
                <span className="block font-ui text-xs font-bold uppercase tracking-wider text-brand-carvao mb-2">
                  Escolha o tamanho
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {TAMANHOS.map((tam) => {
                    const precoTam = calcularPrecoUnitarioPreview(pizza, tam, 'Tradicional');
                    const ativo = tamanho === tam;
                    return (
                      <button
                        key={tam}
                        type="button"
                        onClick={() => setTamanho(tam)}
                        className={`rounded-xl border p-3 text-left transition ${
                          ativo
                            ? 'border-brand-terracota bg-white ring-2 ring-brand-terracota/20'
                            : 'border-brand-borda bg-white/70 hover:border-brand-ardosia'
                        }`}
                      >
                        <span className="block font-ui text-sm font-bold text-brand-carvao">
                          {tam}
                        </span>
                        <span className="text-xs font-semibold text-brand-terracota">
                          {formatarMoeda(precoTam)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Borda */}
              <div>
                <span className="block font-ui text-xs font-bold uppercase tracking-wider text-brand-carvao mb-2">
                  Tipo de borda
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {BORDAS.map((b) => {
                    const ativo = borda === b;
                    const extra = b === 'Tradicional' ? 'Inclusa' : `+ ${formatarMoeda(ADICIONAL_BORDA_RECHEADA)}`;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBorda(b)}
                        className={`rounded-xl border p-2.5 text-left transition ${
                          ativo
                            ? 'border-brand-terracota bg-white ring-2 ring-brand-terracota/20'
                            : 'border-brand-borda bg-white/70 hover:border-brand-ardosia'
                        }`}
                      >
                        <span className="block font-ui text-xs font-bold text-brand-carvao">
                          {b}
                        </span>
                        <span className="text-[11px] text-brand-ardosia">{extra}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Observações */}
          <div>
            <label
              htmlFor="observacao-item"
              className="block font-ui text-xs font-bold uppercase tracking-wider text-brand-carvao mb-1.5"
            >
              Observações (opcional)
            </label>
            <textarea
              id="observacao-item"
              rows={2}
              maxLength={200}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex.: Sem cebola, massa bem assada..."
              className="w-full rounded-xl border border-brand-borda bg-white px-3.5 py-2 text-sm text-brand-carvao placeholder:text-brand-ardosia/60 focus:border-brand-terracota focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
            />
            <span className="mt-1 block text-right text-[11px] text-brand-ardosia">
              {observacao.length}/200 caracteres
            </span>
          </div>

          {/* Quantidade e Botão Adicionar */}
          <div className="flex flex-col gap-3 border-t border-brand-borda pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex items-center justify-between rounded-full border border-brand-borda bg-white px-2 py-1">
              <button
                type="button"
                onClick={() => setQuantidade((q) => Math.max(1, q - 1))}
                className="p-2 text-brand-carvao hover:text-brand-terracota"
                aria-label="Diminuir quantidade"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[36px] text-center font-ui text-sm font-bold">
                {quantidade}
              </span>
              <button
                type="button"
                onClick={() => setQuantidade((q) => Math.min(50, q + 1))}
                className="p-2 text-brand-carvao hover:text-brand-terracota"
                aria-label="Aumentar quantidade"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdicionar}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme shadow-sm hover:bg-brand-brasa transition"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Adicionar ao carrinho • {formatarMoeda(precoTotal)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
