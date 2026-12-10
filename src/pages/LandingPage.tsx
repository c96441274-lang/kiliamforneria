import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  Flame,
  Leaf,
  MapPin,
  Phone,
  Sparkles,
  Wheat,
} from 'lucide-react';
import logoPrincipal from '../../assets/brand/logo-principal.svg';
import { PizzaCard } from '../components/PizzaCard';
import { PizzaModal } from '../components/PizzaModal';
import { listarPizzasDestaque } from '../services/pizzasService';
import type { Pizza } from '../types/database';

export function LandingPage() {
  const [destaques, setDestaques] = useState<Pizza[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [pizzaSelecionada, setPizzaSelecionada] = useState<Pizza | null>(null);

  useEffect(() => {
    let ativo = true;
    setCarregando(true);
    setErro(null);

    listarPizzasDestaque()
      .then((dados) => {
        if (ativo) setDestaques(dados);
      })
      .catch((err: unknown) => {
        if (ativo) {
          setErro(
            err instanceof Error
              ? err.message
              : 'Não foi possível carregar os destaques do cardápio.',
          );
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  return (
    <div className="bg-brand-creme">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-brand-borda bg-brand-carvao text-brand-creme">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-dourado/40 bg-[#2B2420] px-3.5 py-1.5 font-ui text-xs font-bold uppercase tracking-widest text-brand-dourado">
              <Flame className="h-3.5 w-3.5" />
              <span>Forneria Artesanal • Ourinhos/SP</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.12] text-brand-creme sm:text-5xl lg:text-[54px]">
              Seu momento tem sabor.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-brand-borda sm:text-lg">
              Na <strong className="text-brand-creme">KILIAM Forneria</strong>, cada pizza nasce
              de uma massa leve de fermentação lenta (48h), molhos de tomate pelati e
              ingredientes frescos assados na pedra em alta temperatura.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/cardapio"
                className="inline-flex items-center gap-2.5 rounded-full bg-brand-terracota px-7 py-3.5 font-ui text-sm font-bold text-brand-creme shadow-lg transition hover:bg-brand-brasa focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-dourado"
              >
                <span>Ver Cardápio e Pedir</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/cadastro"
                className="inline-flex items-center gap-2 rounded-full border border-brand-borda/40 px-6 py-3.5 font-ui text-sm font-semibold text-brand-creme transition hover:border-brand-dourado hover:text-brand-dourado"
              >
                Criar Minha Conta
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-brand-borda">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-brand-dourado" />
                Terça a Domingo • 18h00 às 23h30
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-brand-dourado" />
                Entrega em domicílio ou retirada no balcão
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#3B332D] bg-[#28221E] shadow-elevated">
              <img
                src="/images/pizzas/hero-forneria.jpg"
                alt="Forno artesanal da KILIAM Forneria com pizza recém-assada"
                className="aspect-[16/11] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-carvao/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <span className="block font-ui text-[11px] font-bold uppercase tracking-widest text-brand-dourado">
                    Assado na pedra
                  </span>
                  <p className="font-display text-lg font-semibold text-brand-creme">
                    Bordas alveoladas e sabor autoral em cada fornada
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. APRESENTAÇÃO DA PIZZARIA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-3xl border border-brand-borda bg-white p-8 shadow-card lg:grid-cols-12 lg:p-12">
          <div className="flex justify-center lg:col-span-4">
            <img
              src={logoPrincipal}
              alt="Logotipo Principal — KILIAM Forneria"
              className="w-56 sm:w-64"
            />
          </div>
          <div className="space-y-4 lg:col-span-8">
            <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
              Nossa Essência
            </span>
            <h2 className="font-display text-3xl font-bold text-brand-carvao sm:text-4xl">
              Pizzaria contemporânea com alma de forneria artesanal
            </h2>
            <p className="text-base leading-relaxed text-brand-ardosia">
              Acreditamos que os melhores encontros merecem cuidado em cada detalhe. Da escolha
              da farinha à seleção de queijos, ervas frescas e embutidos artesanais, nossa
              cozinha une técnica cuidadosa e transparência do forno até a sua mesa — seja
              reunindo a família no fim de semana ou transformando uma noite comum em ocasião especial.
            </p>
          </div>
        </div>
      </section>

      {/* 3. PIZZAS EM DESTAQUE (DADOS REAIS DO SUPABASE) */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
              <Sparkles className="h-3.5 w-3.5" />
              Seleção do Forno
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
              Pizzas em Destaque
            </h2>
          </div>

          <Link
            to="/cardapio"
            className="inline-flex items-center gap-1.5 font-ui text-sm font-bold text-brand-terracota hover:text-brand-brasa transition-colors"
          >
            <span>Ver cardápio completo</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {carregando ? (
          <div className="grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-96 animate-pulse rounded-2xl border border-brand-borda bg-brand-pergaminho/70"
              />
            ))}
          </div>
        ) : erro ? (
          <div className="rounded-2xl border border-semantic-erro/30 bg-red-50 p-6 text-sm text-semantic-erro">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-ui font-bold">
                  Não foi possível consultar os destaques no Supabase
                </p>
                <p className="mt-1">{erro}</p>
              </div>
            </div>
          </div>
        ) : destaques.length === 0 ? (
          <div className="rounded-2xl border border-brand-borda bg-white p-8 text-center">
            <p className="font-display text-lg font-bold text-brand-carvao">
              Nenhuma pizza em destaque cadastrada no momento.
            </p>
            <p className="mt-1 text-sm text-brand-ardosia">
              Acesse o cardápio completo ou execute o script <code>supabase/seed.sql</code> para popular os sabores demonstrativos.
            </p>
            <Link
              to="/cardapio"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-terracota px-5 py-2.5 font-ui text-xs font-bold uppercase tracking-wider text-brand-creme hover:bg-brand-brasa"
            >
              Ir para o Cardápio
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {destaques.map((pizza) => (
              <PizzaCard
                key={pizza.id}
                pizza={pizza}
                onSelecionar={(p) => setPizzaSelecionada(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. SEÇÃO DE DIFERENCIAIS */}
      <section className="border-y border-brand-borda bg-brand-pergaminho/65 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="font-ui text-xs font-bold uppercase tracking-widest text-brand-terracota">
              Diferenciais KILIAM
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-brand-carvao">
              O cuidado por trás de cada fornada
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-terracota/10 text-brand-terracota">
                <Wheat className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-brand-carvao">
                Fermentação Lenta 48h
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-ardosia">
                Maturação controlada que resulta em massa mais leve, digestiva e com
                bordas aeradas de crocância equilibrada.
              </p>
            </div>

            <div className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-oliva/15 text-brand-oliva">
                <Leaf className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-brand-carvao">
                Ingredientes Selecionados
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-ardosia">
                Tomates pelati italianos, mozzarella fior di latte, ervas frescas e cortes
                artesanais escolhidos pelo frescor e sabor real.
              </p>
            </div>

            <div className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-dourado/20 text-brand-brasa">
                <Flame className="h-5 w-5" />
              </div>
              <h3 className="font-display text-xl font-bold text-brand-carvao">
                Pedido Direto e Transparente
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-brand-ardosia">
                Personalize tamanho, borda e observações sem ruídos e acompanhe cada etapa
                do seu pedido em tempo real na sua conta.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. HORÁRIOS, ENDEREÇO EM OURINHOS/SP E CONTATO DEMONSTRATIVO */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card">
            <div className="flex items-center gap-2.5 text-brand-terracota">
              <Clock className="h-5 w-5" />
              <h3 className="font-display text-xl font-bold text-brand-carvao">
                Horário de Funcionamento
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-brand-ardosia">
              <strong className="text-brand-carvao">Terça a Domingo:</strong> 18h00 às 23h30
              <br />
              <strong className="text-brand-carvao">Segunda-feira:</strong> Fechado
            </p>
            <p className="mt-2 text-xs text-brand-ardosia/80">
              Pedidos pelo site disponíveis durante o expediente da forneria (horários demonstrativos).
            </p>
          </div>

          <div className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card">
            <div className="flex items-center gap-2.5 text-brand-terracota">
              <MapPin className="h-5 w-5" />
              <h3 className="font-display text-xl font-bold text-brand-carvao">
                Onde Estamos (Ourinhos/SP)
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-brand-ardosia">
              Av. Antônio de Almeida Leite, 420 — Centro
              <br />
              <strong className="text-brand-carvao">Ourinhos / SP</strong> • CEP 19900-000
            </p>
            <p className="mt-2 text-xs text-brand-ardosia/80">
              Endereço fictício demonstrativo para retirada no balcão e referência de entrega local.
            </p>
          </div>

          <div className="rounded-2xl border border-brand-borda bg-white p-6 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 text-brand-terracota">
                <Phone className="h-5 w-5" />
                <h3 className="font-display text-xl font-bold text-brand-carvao">
                  Canais de Contato
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-brand-ardosia">
                WhatsApp: <strong className="text-brand-carvao">(14) 99999-0000</strong>
                <br />
                E-mail: <strong className="text-brand-carvao">contato@kiliamforneria.com.br</strong>
              </p>
            </div>
            <Link
              to="/cardapio"
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-brand-carvao px-5 py-2.5 font-ui text-xs font-bold uppercase tracking-wider text-brand-creme hover:bg-brand-terracota transition-colors"
            >
              <span>Fazer Pedido Agora</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <PizzaModal
        pizza={pizzaSelecionada}
        onClose={() => setPizzaSelecionada(null)}
      />
    </div>
  );
}
