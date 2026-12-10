import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  Package,
  Pizza,
  RefreshCw,
  Truck,
  Users,
} from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { StatusBadge } from '../../components/StatusBadge';
import {
  carregarDashboardAdmin,
  type DashboardIndicadores,
} from '../../services/adminService';
import { formatarDataHora, formatarMoeda } from '../../utils/formatters';

export function AdminDashboardPage() {
  const [dados, setDados] = useState<DashboardIndicadores | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const res = await carregarDashboardAdmin();
      setDados(res);
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar indicadores.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
            Visão Operacional
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
            Dashboard Administrativo
          </h1>
          <p className="mt-1 text-sm text-brand-ardosia">
            Indicadores reais consultados diretamente do Supabase PostgreSQL.
          </p>
        </div>

        <button
          type="button"
          onClick={carregar}
          disabled={carregando}
          className="inline-flex items-center gap-2 rounded-full border border-brand-borda bg-white px-4 py-2 font-ui text-xs font-bold text-brand-carvao hover:border-brand-terracota"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${carregando ? 'animate-spin' : ''}`} />
          <span>Atualizar</span>
        </button>
      </div>

      {erro && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-semantic-erro/30 bg-red-50 px-4 py-3 text-sm text-semantic-erro">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{erro}</span>
        </div>
      )}

      {carregando || !dados ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-brand-borda bg-brand-pergaminho/70"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              titulo="Total de Pedidos"
              valor={dados.totalPedidos}
              icone={Package}
              cor="text-brand-carvao"
            />
            <KpiCard
              titulo="Recebidos"
              valor={dados.recebidos}
              icone={Clock}
              cor="text-brand-terracota"
            />
            <KpiCard
              titulo="Em Preparo"
              valor={dados.emPreparo}
              icone={ChefHat}
              cor="text-amber-700"
            />
            <KpiCard
              titulo="Saiu para Entrega"
              valor={dados.emEntrega}
              icone={Truck}
              cor="text-blue-700"
            />
            <KpiCard
              titulo="Entregues"
              valor={dados.entregues}
              icone={CheckCircle2}
              cor="text-semantic-sucesso"
            />
            <KpiCard
              titulo="Clientes Cadastrados"
              valor={dados.totalClientes}
              icone={Users}
              cor="text-brand-carvao"
            />
            <KpiCard
              titulo="Produtos Disponíveis"
              valor={dados.produtosDisponiveis}
              icone={Pizza}
              cor="text-brand-oliva"
            />
          </div>

          {/* Pedidos Recentes */}
          <section className="mt-8 rounded-2xl border border-brand-borda bg-white p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-brand-carvao">
                Pedidos Recentes
              </h2>
              <Link
                to="/admin/pedidos"
                className="inline-flex items-center gap-1 font-ui text-xs font-bold text-brand-terracota hover:underline"
              >
                <span>Gerenciar todos</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {dados.pedidosRecentes.length === 0 ? (
              <p className="text-sm text-brand-ardosia">Nenhum pedido registrado até o momento.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-brand-pergaminho text-xs uppercase text-brand-ardosia">
                    <tr>
                      <th className="py-2.5 pr-4">Pedido</th>
                      <th className="py-2.5 pr-4">Cliente</th>
                      <th className="py-2.5 pr-4">Data</th>
                      <th className="py-2.5 pr-4">Modalidade</th>
                      <th className="py-2.5 pr-4">Total</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-pergaminho">
                    {dados.pedidosRecentes.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-ui font-bold text-brand-carvao">
                          #{p.numero_pedido}
                        </td>
                        <td className="py-3 pr-4">
                          {p.clientes?.nome || 'Cliente'}
                        </td>
                        <td className="py-3 pr-4 text-xs text-brand-ardosia">
                          {formatarDataHora(p.data_criacao)}
                        </td>
                        <td className="py-3 pr-4 text-xs">{p.modalidade_entrega}</td>
                        <td className="py-3 pr-4 font-ui font-bold text-brand-terracota">
                          {formatarMoeda(p.valor_total)}
                        </td>
                        <td className="py-3">
                          <StatusBadge status={p.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </AdminLayout>
  );
}

function KpiCard({
  titulo,
  valor,
  icone: Icon,
  cor,
}: {
  titulo: string;
  valor: number;
  icone: typeof Package;
  cor: string;
}) {
  return (
    <div className="rounded-2xl border border-brand-borda bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="font-ui text-xs font-bold uppercase tracking-wider text-brand-ardosia">
          {titulo}
        </span>
        <Icon className={`h-5 w-5 ${cor}`} />
      </div>
      <p className={`mt-3 font-display text-3xl font-bold ${cor}`}>{valor}</p>
    </div>
  );
}
