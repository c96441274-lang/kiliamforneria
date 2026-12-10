import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import logoFundoEscuro from '../../assets/brand/logo-fundo-escuro.svg';

export function Footer() {
  return (
    <footer className="border-t border-[#342D28] bg-brand-carvao text-brand-creme">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Marca */}
          <div className="space-y-4">
            <img
              src={logoFundoEscuro}
              alt="KILIAM Forneria — Seu momento tem sabor."
              className="h-16 w-auto"
            />
            <p className="text-sm leading-relaxed text-brand-borda">
              Pizzaria contemporânea de conceito artesanal. Massa de longa fermentação,
              ingredientes selecionados e preparo cuidadoso para cada momento especial.
            </p>
          </div>

          {/* Navegação */}
          <div>
            <h3 className="font-ui text-xs font-bold uppercase tracking-widest text-brand-dourado">
              Navegação
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-brand-borda">
              <li>
                <Link to="/" className="hover:text-brand-creme transition-colors">
                  Página Inicial
                </Link>
              </li>
              <li>
                <Link to="/cardapio" className="hover:text-brand-creme transition-colors">
                  Cardápio Artesanal
                </Link>
              </li>
              <li>
                <Link to="/cadastro" className="hover:text-brand-creme transition-colors">
                  Criar Conta
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand-creme transition-colors">
                  Acessar Minha Conta
                </Link>
              </li>
              <li>
                <Link to="/meus-pedidos" className="hover:text-brand-creme transition-colors">
                  Acompanhar Pedidos
                </Link>
              </li>
            </ul>
          </div>

          {/* Horários e Localização (Ourinhos/SP - Demonstrativo) */}
          <div>
            <h3 className="font-ui text-xs font-bold uppercase tracking-widest text-brand-dourado">
              Atendimento &amp; Endereço
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-brand-borda">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand-dourado" />
                <span>
                  Terça a Domingo: <strong className="text-brand-creme">18h00 às 23h30</strong>
                  <br />
                  <span className="text-xs opacity-80">Segunda-feira: Fechado para descanso da massa</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-dourado" />
                <span>
                  Av. Antônio de Almeida Leite, 420 — Centro
                  <br />
                  <strong className="text-brand-creme">Ourinhos / SP</strong> • CEP 19900-000
                  <span className="block text-xs opacity-75">(Endereço demonstrativo)</span>
                </span>
              </li>
            </ul>
          </div>

          {/* Contato Demonstrativo */}
          <div>
            <h3 className="font-ui text-xs font-bold uppercase tracking-widest text-brand-dourado">
              Contato Demonstrativo
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-brand-borda">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-dourado" />
                <span>(14) 99999-0000 (WhatsApp / Pedidos)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-dourado" />
                <span>contato@kiliamforneria.com.br</span>
              </li>
            </ul>
            <p className="mt-4 rounded-lg border border-[#38302A] bg-[#28221E] p-3 text-xs text-brand-borda">
              Projeto acadêmico SENAI — Curso Técnico em Desenvolvimento de Sistemas.
              Informações comerciais exibidas exclusivamente para demonstração.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#342D28] pt-6 text-xs text-brand-borda sm:flex-row">
          <p>
            © {new Date().getFullYear()} KILIAM Forneria — <em>Seu momento tem sabor.</em>
          </p>
          <p>Responsável pelo projeto: Davi Kiliam de Almeida</p>
        </div>
      </div>
    </footer>
  );
}
