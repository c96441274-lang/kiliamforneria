import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCepLookup } from '../hooks/useCepLookup';
import { salvarPerfilCliente } from '../services/clientesService';
import { finalizarPedidoTransacional } from '../services/pedidosService';
import type {
  FinalizarPedidoResposta,
  FormaPagamento,
  ModalidadeEntrega,
} from '../types/database';
import { formatarCep, formatarDataHora, formatarMoeda } from '../utils/formatters';
import { calcularPrecoUnitarioPreview, TAXA_ENTREGA_FIXA } from '../utils/pricing';
import { validarCep, validarEstadoUF } from '../utils/validators';

type OpcaoPagamentoUI = 'dinheiro' | 'credito' | 'debito' | 'pix';

const OPCOES_PAGAMENTO: Array<{
  id: OpcaoPagamentoUI;
  titulo: string;
  subtitulo: string;
  formaRpc: FormaPagamento;
  detalheObs?: string;
}> = [
  {
    id: 'dinheiro',
    titulo: 'Dinheiro na entrega ou retirada',
    subtitulo: 'Pague em espécie ao receber o pedido',
    formaRpc: 'Dinheiro',
  },
  {
    id: 'credito',
    titulo: 'Cartão de crédito na entrega ou retirada',
    subtitulo: 'Maquininha levada no momento do recebimento',
    formaRpc: 'Cartão na entrega',
    detalheObs: 'Pagamento: Cartão de crédito na entrega/retirada',
  },
  {
    id: 'debito',
    titulo: 'Cartão de débito na entrega ou retirada',
    subtitulo: 'Maquininha levada no momento do recebimento',
    formaRpc: 'Cartão na entrega',
    detalheObs: 'Pagamento: Cartão de débito na entrega/retirada',
  },
  {
    id: 'pix',
    titulo: 'Pix na entrega ou retirada',
    subtitulo: 'Chave/QR Code apresentado ao receber o pedido',
    formaRpc: 'PIX na entrega',
  },
];

export function CheckoutPage() {
  const { user, cliente, refreshPerfil } = useAuth();
  const { items, subtotalPreview, clearCart } = useCart();
  const { consultandoCep, erroCep, avisoCep, buscarPorCep, sincronizarCepInicial } =
    useCepLookup();

  const [modalidade, setModalidade] = useState<ModalidadeEntrega>('Entrega');
  const [opcaoPagamento, setOpcaoPagamento] = useState<OpcaoPagamentoUI>('pix');
  const [precisaTroco, setPrecisaTroco] = useState(false);
  const [trocoPara, setTrocoPara] = useState('');
  const [observacoes, setObservacoes] = useState('');

  // Endereço para entrega
  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState('');
  const [numero, setNumero] = useState('');
  const [complemento, setComplemento] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('SP');

  // Caso cliente não possua telefone/nome completo salvo ainda
  const [nomeRapido, setNomeRapido] = useState('');
  const [telefoneRapido, setTelefoneRapido] = useState('');

  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [pedidoConfirmado, setPedidoConfirmado] = useState<FinalizarPedidoResposta | null>(
    null,
  );

  useEffect(() => {
    if (cliente) {
      setCep(formatarCep(cliente.cep));
      setEndereco(cliente.endereco);
      setNumero(cliente.numero);
      setComplemento(cliente.complemento ?? '');
      setBairro(cliente.bairro);
      setCidade(cliente.cidade);
      setEstado(cliente.estado);
      setNomeRapido(cliente.nome);
      setTelefoneRapido(cliente.telefone);
      sincronizarCepInicial(cliente.cep);
    }
  }, [cliente, sincronizarCepInicial]);

  const handleCepChange = (valorBruto: string) => {
    const formatado = formatarCep(valorBruto);
    setCep(formatado);
    void buscarPorCep(formatado, (dados) => {
      setEndereco((prev) => dados.logradouro || prev);
      setBairro((prev) => dados.bairro || prev);
      setCidade((prev) => dados.localidade || prev);
      setEstado((prev) => dados.uf || prev);
    });
  };

  const taxaEntregaPreview = modalidade === 'Entrega' ? TAXA_ENTREGA_FIXA : 0;
  const totalPreview = subtotalPreview + taxaEntregaPreview;

  const opcaoSelecionada =
    OPCOES_PAGAMENTO.find((op) => op.id === opcaoPagamento) ?? OPCOES_PAGAMENTO[3];

  const valorTrocoDigitado = trocoPara.trim()
    ? Number(trocoPara.replace(',', '.'))
    : null;
  const trocoValido =
    valorTrocoDigitado !== null &&
    !Number.isNaN(valorTrocoDigitado) &&
    valorTrocoDigitado >= totalPreview;
  const trocoEstimado =
    opcaoPagamento === 'dinheiro' && precisaTroco && trocoValido && valorTrocoDigitado !== null
      ? Math.max(0, Number((valorTrocoDigitado - totalPreview).toFixed(2)))
      : null;

  // Tela de confirmação após pedido salvo no Supabase
  if (pedidoConfirmado) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-3xl border border-brand-borda bg-white p-8 shadow-card sm:p-10 animate-fade-up">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-semantic-sucesso">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="text-center">
            <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
              Pedido Registrado no Supabase
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
              Pedido #{pedidoConfirmado.numero_pedido} confirmado!
            </h1>
            <p className="mt-2 text-sm text-brand-ardosia">
              Recebemos sua solicitação em {formatarDataHora(pedidoConfirmado.data_criacao)}.
              Acompanhe o preparo diretamente na página <strong>Meus Pedidos</strong>.
            </p>
          </div>

          <div className="mt-7 space-y-3 rounded-2xl border border-brand-borda bg-brand-creme/60 p-5 text-sm">
            <div className="flex justify-between">
              <span className="text-brand-ardosia">Status atual</span>
              <span className="font-ui font-bold text-brand-terracota">
                {pedidoConfirmado.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-ardosia">Modalidade</span>
              <span className="font-semibold text-brand-carvao">
                {pedidoConfirmado.modalidade_entrega}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-ardosia">Pagamento</span>
              <span className="font-semibold text-brand-carvao">
                {pedidoConfirmado.forma_pagamento}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-ardosia">Subtotal</span>
              <span>{formatarMoeda(pedidoConfirmado.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-brand-ardosia">Taxa de entrega</span>
              <span>{formatarMoeda(pedidoConfirmado.taxa_entrega)}</span>
            </div>
            <div className="flex justify-between border-t border-brand-borda pt-3 text-base font-bold text-brand-carvao">
              <span>Total confirmado pelo servidor</span>
              <span className="text-brand-terracota">
                {formatarMoeda(pedidoConfirmado.valor_total)}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/meus-pedidos"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme hover:bg-brand-brasa transition"
            >
              <span>Acompanhar Meus Pedidos</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/cardapio"
              className="inline-flex items-center justify-center rounded-full border border-brand-borda px-6 py-3 font-ui text-sm font-semibold text-brand-carvao hover:border-brand-terracota"
            >
              Voltar ao Cardápio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // RN04: Bloqueia checkout se carrinho estiver vazio
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-brand-borda bg-white p-10 shadow-card">
          <ShoppingBag className="mx-auto mb-4 h-12 w-12 text-brand-terracota" />
          <h1 className="font-display text-2xl font-bold text-brand-carvao">
            Seu carrinho está vazio
          </h1>
          <p className="mt-2 text-sm text-brand-ardosia">
            Adicione pelo menos uma pizza ou acompanhamento do cardápio antes de finalizar um pedido.
          </p>
          <Link
            to="/cardapio"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-terracota px-6 py-3 font-ui text-sm font-bold text-brand-creme hover:bg-brand-brasa"
          >
            <span>Explorar Cardápio</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const handleConfirmarPedido = async (e: FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!user) {
      setErro('Sessão expirada. Faça login novamente.');
      return;
    }

    if (modalidade === 'Entrega') {
      if (
        !validarCep(cep) ||
        endereco.trim().length < 2 ||
        !numero.trim() ||
        bairro.trim().length < 2 ||
        cidade.trim().length < 2 ||
        !validarEstadoUF(estado)
      ) {
        setErro('Preencha todos os campos obrigatórios do endereço de entrega corretamente.');
        return;
      }
    }

    let valorTrocoNumerico: number | null = null;
    if (opcaoPagamento === 'dinheiro' && precisaTroco) {
      const parsed = Number(trocoPara.replace(',', '.'));
      if (!trocoPara.trim() || Number.isNaN(parsed) || parsed < totalPreview) {
        setErro(
          `O valor entregue para troco deve ser igual ou superior ao total do pedido (${formatarMoeda(totalPreview)}).`,
        );
        return;
      }
      valorTrocoNumerico = parsed;
    }

    setEnviando(true);
    try {
      // Garante que o registro em clientes existe antes da RPC caso tenha sido criado sem metadados completos
      if (!cliente) {
        if (nomeRapido.trim().length < 2 || telefoneRapido.replace(/\D/g, '').length < 10) {
          throw new Error(
            'Complete seu nome e telefone em Minha Conta antes de finalizar o pedido.',
          );
        }
        await salvarPerfilCliente(user.id, {
          nome: nomeRapido,
          telefone: telefoneRapido,
          cep: cep || '19900000',
          endereco: endereco || 'Av. Antônio de Almeida Leite',
          numero: numero || '420',
          complemento: complemento || null,
          bairro: bairro || 'Centro',
          cidade: cidade || 'Ourinhos',
          estado: estado || 'SP',
        });
        await refreshPerfil();
      }

      const obsFinal = [opcaoSelecionada.detalheObs, observacoes.trim()]
        .filter(Boolean)
        .join(' | ');

      const resposta = await finalizarPedidoTransacional({
        itens: items.map((item) => ({
          pizza_id: item.pizza.id,
          quantidade: item.quantidade,
          tamanho: item.tamanho,
          borda: item.borda,
          observacao_item: item.observacao || undefined,
        })),
        modalidade_entrega: modalidade,
        forma_pagamento: opcaoSelecionada.formaRpc,
        troco_para: valorTrocoNumerico,
        endereco:
          modalidade === 'Entrega'
            ? {
                cep: cep.replace(/\D/g, ''),
                endereco: endereco.trim(),
                numero: numero.trim(),
                complemento: complemento.trim() || undefined,
                bairro: bairro.trim(),
                cidade: cidade.trim(),
                estado: estado.trim().toUpperCase(),
              }
            : undefined,
        observacoes: obsFinal || undefined,
      });

      clearCart();
      setPedidoConfirmado(resposta);
    } catch (err: unknown) {
      setErro(
        err instanceof Error
          ? err.message
          : 'Não foi possível finalizar seu pedido. Tente novamente.',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-brand-borda pb-4">
        <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
          Checkout
        </span>
        <h1 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
          Finalização do Pedido
        </h1>
        <p className="mt-1 text-sm text-brand-ardosia">
          Confira seus dados, escolha a modalidade de entrega e confirme seu pedido.
        </p>
      </div>

      {erro && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-xl border border-semantic-erro/30 bg-red-50 px-4 py-3 text-sm text-semantic-erro"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{erro}</span>
        </div>
      )}

      <form onSubmit={handleConfirmarPedido} className="grid gap-8 lg:grid-cols-12">
        {/* Coluna Esquerda: Dados, Entrega e Pagamento */}
        <div className="space-y-6 lg:col-span-7">
          {/* Dados do Cliente */}
          <section className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-display text-xl font-bold text-brand-carvao">
                1. Dados do Cliente
              </h2>
              <Link
                to="/minha-conta"
                className="font-ui text-xs font-semibold text-brand-terracota hover:underline"
              >
                Editar perfil
              </Link>
            </div>

            {cliente ? (
              <div className="grid gap-2 text-sm text-brand-ardosia sm:grid-cols-2">
                <p>
                  <strong className="text-brand-carvao">Nome:</strong> {cliente.nome}
                </p>
                <p>
                  <strong className="text-brand-carvao">Telefone:</strong> {cliente.telefone}
                </p>
                <p className="sm:col-span-2">
                  <strong className="text-brand-carvao">E-mail:</strong> {user?.email}
                </p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-brand-carvao mb-1">
                    Nome completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={nomeRapido}
                    onChange={(e) => setNomeRapido(e.target.value)}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brand-carvao mb-1">
                    Telefone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={telefoneRapido}
                    onChange={(e) => setTelefoneRapido(e.target.value)}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Modalidade e Endereço */}
          <section className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card space-y-5">
            <h2 className="font-display text-xl font-bold text-brand-carvao">
              2. Recebimento do Pedido
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setModalidade('Entrega')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  modalidade === 'Entrega'
                    ? 'border-brand-terracota bg-brand-creme/60 ring-2 ring-brand-terracota/20'
                    : 'border-brand-borda hover:border-brand-ardosia'
                }`}
              >
                <Truck className="mt-0.5 h-5 w-5 text-brand-terracota" />
                <div>
                  <span className="block font-ui text-sm font-bold text-brand-carvao">
                    Entrega em Domicílio
                  </span>
                  <span className="text-xs text-brand-ardosia">
                    Taxa fixa: {formatarMoeda(TAXA_ENTREGA_FIXA)}
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setModalidade('Retirada')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  modalidade === 'Retirada'
                    ? 'border-brand-terracota bg-brand-creme/60 ring-2 ring-brand-terracota/20'
                    : 'border-brand-borda hover:border-brand-ardosia'
                }`}
              >
                <Store className="mt-0.5 h-5 w-5 text-brand-terracota" />
                <div>
                  <span className="block font-ui text-sm font-bold text-brand-carvao">
                    Retirada no Balcão
                  </span>
                  <span className="text-xs text-brand-oliva font-semibold">
                    Grátis (R$ 0,00)
                  </span>
                </div>
              </button>
            </div>

            {modalidade === 'Entrega' ? (
              <div className="grid gap-3 sm:grid-cols-6 border-t border-brand-pergaminho pt-4">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-cep" className="block text-xs font-semibold text-brand-carvao mb-1">
                    CEP *
                  </label>
                  <div className="relative">
                    <input
                      id="chk-cep"
                      type="text"
                      inputMode="numeric"
                      maxLength={9}
                      required
                      value={cep}
                      onChange={(e) => handleCepChange(e.target.value)}
                      placeholder="19900-000"
                      className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 pr-8 text-sm focus:border-brand-terracota focus:bg-white focus:outline-none"
                    />
                    {consultandoCep && (
                      <Loader2
                        aria-label="Consultando CEP"
                        className="absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-brand-terracota"
                      />
                    )}
                  </div>
                  {erroCep && (
                    <p role="status" className="mt-1 text-[11px] font-medium text-amber-700">
                      {erroCep}
                    </p>
                  )}
                  {!erroCep && avisoCep && (
                    <p role="status" className="mt-1 text-[11px] font-medium text-brand-oliva">
                      {avisoCep}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor="chk-end" className="block text-xs font-semibold text-brand-carvao mb-1">
                    Endereço *
                  </label>
                  <input
                    id="chk-end"
                    type="text"
                    required
                    value={endereco}
                    onChange={(e) => setEndereco(e.target.value)}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="chk-num" className="block text-xs font-semibold text-brand-carvao mb-1">
                    Número *
                  </label>
                  <input
                    id="chk-num"
                    type="text"
                    required
                    value={numero}
                    onChange={(e) => setNumero(e.target.value)}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor="chk-comp" className="block text-xs font-semibold text-brand-carvao mb-1">
                    Complemento
                  </label>
                  <input
                    id="chk-comp"
                    type="text"
                    value={complemento}
                    onChange={(e) => setComplemento(e.target.value)}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="chk-bairro" className="block text-xs font-semibold text-brand-carvao mb-1">
                    Bairro *
                  </label>
                  <input
                    id="chk-bairro"
                    type="text"
                    required
                    value={bairro}
                    onChange={(e) => setBairro(e.target.value)}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="chk-cidade" className="block text-xs font-semibold text-brand-carvao mb-1">
                    Cidade *
                  </label>
                  <input
                    id="chk-cidade"
                    type="text"
                    required
                    value={cidade}
                    onChange={(e) => setCidade(e.target.value)}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label htmlFor="chk-uf" className="block text-xs font-semibold text-brand-carvao mb-1">
                    UF *
                  </label>
                  <input
                    id="chk-uf"
                    type="text"
                    maxLength={2}
                    required
                    value={estado}
                    onChange={(e) => setEstado(e.target.value.toUpperCase())}
                    className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3 py-2 text-center text-sm uppercase"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-xl bg-brand-pergaminho/70 p-4 text-sm text-brand-ardosia">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-terracota" />
                <div>
                  <strong className="text-brand-carvao">Retirada no Balcão KILIAM Forneria:</strong>
                  <p>Av. Antônio de Almeida Leite, 420 — Centro, Ourinhos/SP (Endereço demonstrativo).</p>
                </div>
              </div>
            )}
          </section>

          {/* Forma de Pagamento */}
          <section className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-brand-terracota" />
              <h2 className="font-display text-xl font-bold text-brand-carvao">
                3. Pagamento no Recebimento
              </h2>
            </div>

            <div className="rounded-xl border border-brand-dourado/40 bg-brand-creme px-4 py-3 text-xs leading-relaxed text-brand-carvao">
              <strong>Pagamento exclusivamente no recebimento:</strong> o acerto será feito
              somente no momento da entrega ou da retirada no balcão. Não realizamos cobrança
              online ou pagamento antecipado pelo site.
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {OPCOES_PAGAMENTO.map((opcao) => {
                const selecionada = opcaoPagamento === opcao.id;
                return (
                  <button
                    key={opcao.id}
                    type="button"
                    onClick={() => {
                      setOpcaoPagamento(opcao.id);
                      if (opcao.id !== 'dinheiro') {
                        setPrecisaTroco(false);
                        setTrocoPara('');
                      }
                    }}
                    className={`rounded-xl border px-3.5 py-3 text-left transition ${
                      selecionada
                        ? 'border-brand-terracota bg-brand-creme text-brand-terracota ring-2 ring-brand-terracota/20'
                        : 'border-brand-borda text-brand-carvao hover:border-brand-ardosia'
                    }`}
                  >
                    <span className="block font-ui text-xs font-bold">{opcao.titulo}</span>
                    <span className="mt-0.5 block text-[11px] font-normal text-brand-ardosia">
                      {opcao.subtitulo}
                    </span>
                  </button>
                );
              })}
            </div>

            {opcaoPagamento === 'dinheiro' && (
              <div className="rounded-xl bg-brand-pergaminho/60 p-4 space-y-3">
                <label className="flex items-center gap-2 text-sm font-medium text-brand-carvao cursor-pointer">
                  <input
                    type="checkbox"
                    checked={precisaTroco}
                    onChange={(e) => {
                      setPrecisaTroco(e.target.checked);
                      if (!e.target.checked) setTrocoPara('');
                    }}
                    className="h-4 w-4 rounded border-brand-borda text-brand-terracota"
                  />
                  <span>Precisa de troco?</span>
                </label>

                {precisaTroco && (
                  <div className="space-y-2">
                    <label
                      htmlFor="chk-troco"
                      className="block text-xs font-semibold text-brand-carvao"
                    >
                      Valor entregue para troco (mínimo {formatarMoeda(totalPreview)})
                    </label>
                    <input
                      id="chk-troco"
                      type="text"
                      inputMode="decimal"
                      value={trocoPara}
                      onChange={(e) => setTrocoPara(e.target.value)}
                      placeholder="Ex.: 100,00"
                      className="w-full max-w-xs rounded-xl border border-brand-borda bg-white px-3 py-2 text-sm focus:border-brand-terracota focus:outline-none"
                    />
                    {trocoEstimado !== null && (
                      <p className="text-xs font-semibold text-brand-oliva">
                        Troco estimado: {formatarMoeda(trocoEstimado)}
                      </p>
                    )}
                    {trocoPara.trim() !== '' && !trocoValido && (
                      <p className="text-xs font-medium text-semantic-erro">
                        O valor informado deve ser igual ou superior a{' '}
                        {formatarMoeda(totalPreview)}.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            <div>
              <label htmlFor="chk-obs" className="block text-xs font-semibold text-brand-carvao mb-1">
                Observações gerais do pedido (opcional)
              </label>
              <textarea
                id="chk-obs"
                rows={2}
                maxLength={400}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Ex.: Interfone 12, avisar ao chegar..."
                className="w-full rounded-xl border border-brand-borda bg-brand-creme/40 px-3.5 py-2 text-sm"
              />
            </div>
          </section>
        </div>

        {/* Coluna Direita: Resumo do Pedido */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-brand-borda bg-white p-6 shadow-card space-y-5">
            <h2 className="font-display text-xl font-bold text-brand-carvao border-b border-brand-pergaminho pb-3">
              Resumo do Pedido
            </h2>

            <ul className="divide-y divide-brand-pergaminho max-h-80 overflow-y-auto pr-1">
              {items.map((item) => {
                const unit = calcularPrecoUnitarioPreview(
                  item.pizza,
                  item.tamanho,
                  item.borda,
                );
                return (
                  <li key={item.key} className="py-3 flex justify-between gap-3 text-sm">
                    <div>
                      <p className="font-semibold text-brand-carvao">
                        {item.quantidade}x {item.pizza.nome}
                      </p>
                      <p className="text-xs text-brand-ardosia">
                        {item.tamanho}
                        {item.borda !== 'Não aplicável' ? ` • Borda ${item.borda}` : ''}
                      </p>
                      {item.observacao && (
                        <p className="text-xs italic text-brand-ardosia">
                          Obs.: {item.observacao}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 font-ui font-bold text-brand-carvao">
                      {formatarMoeda(unit * item.quantidade)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="space-y-2 border-t border-brand-pergaminho pt-4 text-sm">
              <div className="flex justify-between text-brand-ardosia">
                <span>Subtotal dos itens</span>
                <span>{formatarMoeda(subtotalPreview)}</span>
              </div>
              <div className="flex justify-between text-brand-ardosia">
                <span>Taxa ({modalidade})</span>
                <span>{formatarMoeda(taxaEntregaPreview)}</span>
              </div>
              <div className="flex justify-between border-t border-brand-borda pt-3 text-base font-bold text-brand-carvao">
                <span>Total estimado</span>
                <span className="font-ui text-xl text-brand-terracota">
                  {formatarMoeda(totalPreview)}
                </span>
              </div>
            </div>

            <p className="rounded-xl bg-brand-pergaminho/70 px-3 py-2 text-[11px] leading-relaxed text-brand-ardosia">
              Segurança: Os preços unitários e o valor final são validados e calculados
              novamente no servidor PostgreSQL (Supabase RPC) a partir da tabela oficial de pizzas.
            </p>

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-terracota px-6 py-3.5 font-ui text-sm font-bold text-brand-creme shadow-sm hover:bg-brand-brasa disabled:opacity-60 transition"
            >
              {enviando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Registrando no Supabase...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Confirmar Pedido</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}
