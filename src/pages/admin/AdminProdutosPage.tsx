import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import {
  adminAlternarDisponibilidadePizza,
  adminAtualizarPizza,
  adminCriarPizza,
  adminExcluirPizza,
  adminListarPizzas,
  type PizzaFormInput,
} from '../../services/adminService';
import type { Pizza, PizzaCategoria } from '../../types/database';
import { formatarMoeda } from '../../utils/formatters';

const CATEGORIAS: PizzaCategoria[] = [
  'Especiais da Forneria',
  'Pizzas Clássicas',
  'Pizzas Doces',
  'Bebidas e Acompanhamentos',
];

const FORM_INICIAL: PizzaFormInput = {
  nome: '',
  descricao: '',
  ingredientes: '',
  preco: 58,
  imagem_url: '/images/pizzas/margherita-doro.jpg',
  categoria: 'Pizzas Clássicas',
  destaque: false,
  disponibilidade: true,
};

export function AdminProdutosPage() {
  const [pizzas, setPizzas] = useState<Pizza[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [form, setForm] = useState<PizzaFormInput>(FORM_INICIAL);
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const lista = await adminListarPizzas();
      setPizzas(lista);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar produtos.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrirNovo = () => {
    setEditandoId(null);
    setForm(FORM_INICIAL);
    setErro(null);
    setModalAberto(true);
  };

  const abrirEdicao = (pizza: Pizza) => {
    setEditandoId(pizza.id);
    setForm({
      nome: pizza.nome,
      descricao: pizza.descricao,
      ingredientes: pizza.ingredientes,
      preco: pizza.preco,
      imagem_url: pizza.imagem_url,
      categoria: pizza.categoria,
      destaque: pizza.destaque,
      disponibilidade: pizza.disponibilidade,
    });
    setErro(null);
    setModalAberto(true);
  };

  const handleSalvar = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);
    setSucesso(null);

    if (form.nome.trim().length < 2 || form.preco <= 0) {
      setErro('Informe um nome válido e preço maior que zero.');
      return;
    }

    setSalvando(true);
    try {
      if (editandoId) {
        await adminAtualizarPizza(editandoId, form);
        setSucesso(`Produto "${form.nome}" atualizado com sucesso.`);
      } else {
        await adminCriarPizza(form);
        setSucesso(`Produto "${form.nome}" cadastrado com sucesso.`);
      }
      setModalAberto(false);
      await carregar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar produto.');
    } finally {
      setSalvando(false);
    }
  };

  const handleToggleDisponibilidade = async (pizza: Pizza) => {
    setErro(null);
    setSucesso(null);
    try {
      await adminAlternarDisponibilidadePizza(pizza.id, !pizza.disponibilidade);
      setSucesso(
        `"${pizza.nome}" ${!pizza.disponibilidade ? 'ativada' : 'inativada'} no cardápio.`,
      );
      await carregar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao alterar disponibilidade.');
    }
  };

  const handleExcluir = async (pizza: Pizza) => {
    setErro(null);
    setSucesso(null);
    if (!window.confirm(`Deseja tentar excluir "${pizza.nome}"?`)) return;

    try {
      await adminExcluirPizza(pizza.id);
      setSucesso(`Produto "${pizza.nome}" excluído permanentemente.`);
      await carregar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao excluir produto.');
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            Catálogo
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
            Gestão de Produtos
          </h1>
          <p className="mt-1 text-sm text-brand-ardosia">
            Alterações refletem automaticamente no cardápio público da KILIAM Forneria.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirNovo}
          className="inline-flex items-center gap-2 rounded-full bg-brand-terracota px-5 py-2.5 font-ui text-xs font-bold uppercase tracking-wider text-brand-creme hover:bg-brand-brasa transition"
        >
          <Plus className="h-4 w-4" />
          <span>Novo Produto</span>
        </button>
      </div>

      {erro && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-semantic-erro/30 bg-red-50 px-4 py-3 text-sm text-semantic-erro">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{erro}</span>
        </div>
      )}

      {sucesso && (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-semantic-sucesso">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{sucesso}</span>
        </div>
      )}

      {carregando ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-brand-pergaminho/70" />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-brand-borda bg-white shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-brand-pergaminho bg-brand-creme/60 text-xs uppercase text-brand-ardosia">
              <tr>
                <th className="px-4 py-3">Produto</th>
                <th className="px-4 py-3">Categoria</th>
                <th className="px-4 py-3">Preço</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-pergaminho">
              {pizzas.map((pizza) => (
                <tr key={pizza.id} className={!pizza.disponibilidade ? 'opacity-60' : ''}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={pizza.imagem_url}
                        alt={pizza.nome}
                        className="h-11 w-14 rounded-lg object-cover bg-brand-pergaminho"
                      />
                      <div>
                        <span className="font-semibold text-brand-carvao">{pizza.nome}</span>
                        {pizza.destaque && (
                          <span className="ml-2 rounded-full bg-brand-dourado/30 px-2 py-0.5 font-ui text-[10px] font-bold text-brand-carvao">
                            Destaque
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-brand-ardosia">{pizza.categoria}</td>
                  <td className="px-4 py-3 font-ui font-bold text-brand-terracota">
                    {formatarMoeda(pizza.preco)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-ui text-[11px] font-bold ${
                        pizza.disponibilidade
                          ? 'bg-emerald-50 text-semantic-sucesso'
                          : 'bg-brand-pergaminho text-brand-ardosia'
                      }`}
                    >
                      {pizza.disponibilidade ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(pizza)}
                        className="rounded-lg border border-brand-borda p-1.5 text-brand-carvao hover:border-brand-terracota hover:text-brand-terracota"
                        title="Editar"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleDisponibilidade(pizza)}
                        className="rounded-lg border border-brand-borda p-1.5 text-brand-carvao hover:border-brand-terracota hover:text-brand-terracota"
                        title={pizza.disponibilidade ? 'Desativar' : 'Ativar'}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExcluir(pizza)}
                        className="rounded-lg border border-brand-borda p-1.5 text-brand-ardosia hover:border-semantic-erro hover:text-semantic-erro"
                        title="Excluir (somente sem histórico)"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Criar / Editar Produto */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-black/60" onClick={() => setModalAberto(false)} />
          <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-brand-borda bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-brand-pergaminho pb-3">
              <h2 className="font-display text-xl font-bold text-brand-carvao">
                {editandoId ? 'Editar Produto' : 'Novo Produto'}
              </h2>
              <button type="button" onClick={() => setModalAberto(false)} className="p-1 text-brand-ardosia">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSalvar} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-brand-carvao mb-1">Nome *</label>
                <input
                  type="text"
                  required
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-brand-carvao mb-1">Categoria *</label>
                  <select
                    value={form.categoria}
                    onChange={(e) => setForm({ ...form, categoria: e.target.value as PizzaCategoria })}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  >
                    {CATEGORIAS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-carvao mb-1">Preço base (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={form.preco}
                    onChange={(e) => setForm({ ...form, preco: Number(e.target.value) })}
                    className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-carvao mb-1">URL da Imagem *</label>
                <input
                  type="text"
                  required
                  value={form.imagem_url}
                  onChange={(e) => setForm({ ...form, imagem_url: e.target.value })}
                  className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-carvao mb-1">Descrição *</label>
                <textarea
                  rows={2}
                  required
                  value={form.descricao}
                  onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-carvao mb-1">Ingredientes *</label>
                <textarea
                  rows={2}
                  required
                  value={form.ingredientes}
                  onChange={(e) => setForm({ ...form, ingredientes: e.target.value })}
                  className="w-full rounded-xl border border-brand-borda px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.destaque}
                    onChange={(e) => setForm({ ...form, destaque: e.target.checked })}
                  />
                  <span>Exibir em Destaque</span>
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.disponibilidade}
                    onChange={(e) => setForm({ ...form, disponibilidade: e.target.checked })}
                  />
                  <span>Disponível no cardápio</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-brand-pergaminho pt-4">
                <button
                  type="button"
                  onClick={() => setModalAberto(false)}
                  className="rounded-full border border-brand-borda px-4 py-2 font-ui text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-terracota px-5 py-2 font-ui text-xs font-bold text-brand-creme hover:bg-brand-brasa"
                >
                  {salvando && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Salvar Produto</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
