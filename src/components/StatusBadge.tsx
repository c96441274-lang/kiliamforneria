import { CheckCircle2, ChefHat, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';
import type { ModalidadeEntrega, StatusPedido } from '../types/database';

const STATUS_STYLE: Record<
  StatusPedido,
  { bg: string; text: string; border: string; icon: typeof Clock }
> = {
  Recebido: {
    bg: 'bg-brand-pergaminho',
    text: 'text-brand-carvao',
    border: 'border-brand-borda',
    icon: Clock,
  },
  'Em preparo': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: ChefHat,
  },
  'Saiu para entrega': {
    bg: 'bg-blue-50',
    text: 'text-blue-800',
    border: 'border-blue-200',
    icon: Truck,
  },
  Entregue: {
    bg: 'bg-emerald-50',
    text: 'text-semantic-sucesso',
    border: 'border-emerald-200',
    icon: CheckCircle2,
  },
  Cancelado: {
    bg: 'bg-red-50',
    text: 'text-semantic-erro',
    border: 'border-red-200',
    icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: StatusPedido }) {
  const cfg = STATUS_STYLE[status] ?? STATUS_STYLE.Recebido;
  const Icon = cfg.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-ui text-xs font-bold ${cfg.bg} ${cfg.text} ${cfg.border}`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{status}</span>
    </span>
  );
}

const ETAPAS: StatusPedido[] = [
  'Recebido',
  'Em preparo',
  'Saiu para entrega',
  'Entregue',
];

export function OrderTimeline({
  status,
  modalidade,
}: {
  status: StatusPedido;
  modalidade: ModalidadeEntrega;
}) {
  if (status === 'Cancelado') {
    return (
      <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-semantic-erro">
        Este pedido foi cancelado. Em caso de dúvidas, entre em contato pelos canais demonstrativos da forneria.
      </div>
    );
  }

  const currentIdx = Math.max(0, ETAPAS.indexOf(status));

  return (
    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {ETAPAS.map((etapa, idx) => {
        const concluida = idx <= currentIdx;
        const atual = idx === currentIdx;
        const label =
          etapa === 'Saiu para entrega' && modalidade === 'Retirada'
            ? 'Pronto para retirada'
            : etapa;
        const Icon =
          etapa === 'Recebido'
            ? Clock
            : etapa === 'Em preparo'
              ? ChefHat
              : etapa === 'Saiu para entrega'
                ? modalidade === 'Retirada'
                  ? PackageCheck
                  : Truck
                : CheckCircle2;

        return (
          <div
            key={etapa}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition ${
              atual
                ? 'border-brand-terracota bg-brand-terracota/10 font-bold text-brand-terracota'
                : concluida
                  ? 'border-brand-oliva/30 bg-brand-oliva/10 font-semibold text-brand-oliva'
                  : 'border-brand-borda bg-brand-creme/60 text-brand-ardosia'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{label}</span>
          </div>
        );
      })}
    </div>
  );
}
