import { Plus, Sparkles } from 'lucide-react';
import type { Pizza } from '../types/database';
import { formatarMoeda } from '../utils/formatters';

interface PizzaCardProps {
  pizza: Pizza;
  onSelecionar: (pizza: Pizza) => void;
}

export function PizzaCard({ pizza, onSelecionar }: PizzaCardProps) {
  const isBebida = pizza.categoria === 'Bebidas e Acompanhamentos';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-brand-borda bg-white shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
      {/* Imagem */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-pergaminho">
        <img
          src={pizza.imagem_url}
          alt={`${pizza.nome} — KILIAM Forneria`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-brand-carvao/85 px-2.5 py-1 font-ui text-[10px] font-bold uppercase tracking-wider text-brand-creme backdrop-blur-xs">
            {pizza.categoria}
          </span>
          {pizza.destaque && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-dourado px-2.5 py-1 font-ui text-[10px] font-bold uppercase tracking-wider text-brand-carvao">
              <Sparkles className="h-3 w-3" />
              Destaque
            </span>
          )}
        </div>

        {!pizza.disponibilidade && (
          <div className="absolute inset-0 flex items-center justify-center bg-brand-carvao/65">
            <span className="rounded-full bg-brand-creme px-3.5 py-1 font-ui text-xs font-bold uppercase tracking-wider text-brand-carvao">
              Indisponível no momento
            </span>
          </div>
        )}
      </div>

      {/* Conteúdo */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-brand-carvao leading-tight">
            {pizza.nome}
          </h3>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-brand-ardosia line-clamp-2">
          {pizza.descricao}
        </p>

        <p className="mt-2.5 text-xs leading-relaxed text-brand-ardosia/90">
          <strong className="font-semibold text-brand-carvao">Ingredientes:</strong>{' '}
          {pizza.ingredientes}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-brand-pergaminho pt-4 mt-5">
          <div>
            <span className="block font-ui text-[11px] font-semibold uppercase tracking-wider text-brand-ardosia">
              {isBebida ? 'Valor unitário' : 'Grande (8 fatias)'}
            </span>
            <span className="font-ui text-xl font-bold text-brand-terracota">
              {formatarMoeda(pizza.preco)}
            </span>
          </div>

          <button
            type="button"
            disabled={!pizza.disponibilidade}
            onClick={() => onSelecionar(pizza)}
            className="inline-flex items-center gap-1.5 rounded-full bg-brand-terracota px-4 py-2.5 font-ui text-xs font-bold uppercase tracking-wider text-brand-creme transition hover:bg-brand-brasa disabled:cursor-not-allowed disabled:bg-brand-borda disabled:text-brand-ardosia"
          >
            <Plus className="h-4 w-4" />
            <span>{pizza.disponibilidade ? 'Pedir' : 'Indisponível'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
