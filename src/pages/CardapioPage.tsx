import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, RefreshCw, Search, UtensilsCrossed } from 'lucide-react';
import { PizzaCard } from '../components/PizzaCard';
import { PizzaModal } from '../components/PizzaModal';
import { listarPizzasDisponiveis } from '../services/pizzasService';
import type { Pizza, PizzaCategoria } from '../types/database';

const CATEGORIAS: Array<'Todas' | PizzaCategoria> = [
  'Todas',
  'Especiais da Forneria',
  'Pizzas Clássicas',
  'Pizzas Doces',
  'Bebidas e Acompanhamentos',
];

export function CardapioPage() {
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [categoriaAtiva, setCategoriaAtiva] = useState<'Todas' | PizzaCategoria>('Todas');
  const [busca, setBusca] = useState('');
  const [pizzaSelecionada, setPizzaSelecionada] = useState<Pizza | null>(null);

  const carregarCardapio = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const dados = await listarPizzasDisponiveis();
      setPizzas(dados);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao consultar o cardápio.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarCardapio();
  }, [carregarCardapio]);

  const pizzasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return pizzas.filter((pizza) => {
      const matchCategoria =
        categoriaAtiva === 'Todas' || pizza.categoria === categoriaAtiva;
      if (!matchCategoria) return false;

      if (!termo) return true;
      return (
        pizza.nome.toLowerCase().includes(termo) ||
        pizza.ingredientes.toLowerCase().includes(termo) ||
        pizza.descricao.toLowerCase().includes(termo)
      );
    });
  }, [pizzas, categoriaAtiva, busca]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Cabeçalho do Cardápio */}
      <div className="mb-8 flex flex-col gap-4 border-b border-brand-borda pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            KILIAM Forneria
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao sm:text-4xl">
            Cardápio Artesanal
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-brand-ardosia">
            Escolha sua pizza, personalize o tamanho e a borda e adicione ao carrinho.
            Todos os itens e disponibilidade são consultados diretamente do Supabase.
          </p>
        </div>

        {/* Busca */}
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ardosia" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar sabor ou ingrediente..."
            aria-label="Buscar sabor ou ingrediente"
            className="w-full rounded-full border border-brand-borda bg-white py-2.5 pl-10 pr-4 text-sm text-brand-carvao placeholder:text-brand-ardosia/60 focus:border-brand-terracota focus:outline-none focus:ring-2 focus:ring-brand-terracota/20"
          />
        </div>
      </div>

      {/* Filtros por Categoria */}
      <div
        className="mb-8 flex flex-wrap gap-2"
        role="tablist"
        aria-label="Filtrar cardápio por categoria"
      >
        {CATEGORIAS.map((cat) => {
          const ativa = categoriaAtiva === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={ativa}
              onClick={() => setCategoriaAtiva(cat)}
              className={`rounded-full px-4 py-2 font-ui text-xs font-bold uppercase tracking-wider transition ${
                ativa
                  ? 'bg-brand-terracota text-brand-creme shadow-sm'
                  : 'border border-brand-borda bg-white text-brand-carvao hover:border-brand-terracota hover:text-brand-terracota'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Estados: Carregamento / Erro / Lista Vazia / Grid */}
      {carregando ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="h-96 animate-pulse rounded-2xl border border-brand-borda bg-brand-pergaminho/70"
            />
          ))}
        </div>
      ) : erro ? (
        <div className="rounded-2xl border border-semantic-erro/30 bg-red-50 p-6 text-semantic-erro">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <h2 className="font-ui text-sm font-bold">
                  Erro ao carregar o cardápio
                </h2>
                <p className="mt-1 text-sm">{erro}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={carregarCardapio}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-semantic-erro px-4 py-2 font-ui text-xs font-bold text-white hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Tentar novamente
            </button>
          </div>
        </div>
      ) : pizzas.length === 0 ? (
        <div className="rounded-2xl border border-brand-borda bg-white p-12 text-center shadow-card">
          <UtensilsCrossed className="mx-auto mb-3 h-10 w-10 text-brand-terracota" />
          <h2 className="font-display text-xl font-bold text-brand-carvao">
            Nenhuma pizza disponível no catálogo
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-brand-ardosia">
            O banco de dados não retornou itens disponíveis. Verifique se as migrations e o
            arquivo <code>supabase/seed.sql</code> foram executados no projeto Supabase.
          </p>
        </div>
      ) : pizzasFiltradas.length === 0 ? (
        <div className="rounded-2xl border border-brand-borda bg-white p-10 text-center shadow-card">
          <h2 className="font-display text-xl font-bold text-brand-carvao">
            Nenhum item encontrado para essa busca
          </h2>
          <p className="mt-2 text-sm text-brand-ardosia">
            Tente buscar outro sabor ou ingrediente, ou limpe os filtros aplicados.
          </p>
          <button
            type="button"
            onClick={() => {
              setBusca('');
              setCategoriaAtiva('Todas');
            }}
            className="mt-4 rounded-full bg-brand-terracota px-5 py-2.5 font-ui text-xs font-bold uppercase tracking-wider text-brand-creme hover:bg-brand-brasa"
          >
            Limpar Filtros
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pizzasFiltradas.map((pizza) => (
            <PizzaCard
              key={pizza.id}
              pizza={pizza}
              onSelecionar={(p) => setPizzaSelecionada(p)}
            />
          ))}
        </div>
      )}

      <PizzaModal
        pizza={pizzaSelecionada}
        onClose={() => setPizzaSelecionada(null)}
      />
    </div>
  );
}
