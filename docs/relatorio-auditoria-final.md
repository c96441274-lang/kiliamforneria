# Relatório de Auditoria Final — KILIAM Forneria

**Projeto Acadêmico:** Sistema Web para Pizzaria — SENAI (1º e 2º Períodos)  
**Responsável pelo Projeto:** Davi Kiliam de Almeida  
**Marca:** KILIAM Forneria (*"Seu momento tem sabor."*)  
**Tipo de Auditoria:** Inspeção estática de documentação, código, banco de dados, segurança, build e consolidação de evidências reais de testes.

---

## Resumo Executivo

A auditoria confirmou que o projeto **KILIAM Forneria** apresenta aderência consistente entre a concepção documental (Etapa 1), a identidade visual, a modelagem relacional com segurança no Supabase e a aplicação web em React + TypeScript + Tailwind CSS (Etapa 2).

Este relatório diferencia explicitamente o que foi **testado em execução real**, o que foi **implementado e verificado por inspeção de código/SQL** e o que permanece **pendente de teste autenticado ponta a ponta**.

---

## 1. Documentação (Etapa 1)

Todos os artefatos documentais previstos para o 1º período estão presentes em `docs/`:

| Artefato | Arquivo | Tamanho | Situação |
| :--- | :--- | :---: | :--- |
| Guia de Marca e Identidade Visual | `docs/01-guia-de-marca.md` | 14.371 bytes | Presente e completo |
| Documento de Visão e Requisitos | `docs/02-documento-de-visao-e-requisitos.md` | 18.141 bytes | Presente e completo |
| Product Backlog (`HU01`–`HU16`) | `docs/03-product-backlog.md` | 20.655 bytes | Presente e completo |
| Matriz de Rastreabilidade (`RF`/`RNF`/`RN` → `HU`) | `docs/04-matriz-de-rastreabilidade.md` | 9.048 bytes | Presente e completo |
| Manual Visual da Marca (HTML) | `docs/manual-visual-da-marca.html` | 19.372 bytes | Presente e completo |
| Guia de Execução do Projeto | `README.md` | 4.513 bytes | Presente e completo |

---

## 2. Identidade Visual

- **Logotipos e aplicações SVG (`assets/brand/`):**
  - `assets/brand/logo-principal.svg` (2.458 bytes)
  - `assets/brand/logo-fundo-claro.svg` (2.081 bytes)
  - `assets/brand/logo-fundo-escuro.svg` (2.208 bytes)
  - `assets/brand/exemplos-aplicacao.svg` (12.315 bytes)
- **Paleta de cores oficial (`tailwind.config.js` e `docs/manual-visual-da-marca.html`):**
  - `brand.terracota`: `#B83B24`
  - `brand.brasa`: `#8C2716`
  - `brand.terracota-luz`: `#D94E34`
  - `brand.carvao`: `#1F1B18`
  - `brand.oliva`: `#4A5D3F`
  - `brand.creme`: `#FAF6F0`
  - `brand.pergaminho`: `#EFE7DA`
  - `brand.ardosia`: `#5C534A`
  - `brand.borda`: `#DED3C3`
  - `brand.dourado`: `#D49A3A`
  - Cores semânticas (`sucesso`: `#2F6F4E`, `alerta`: `#C97A16`, `erro`: `#B42318`)
- **Tipografia:** `Playfair Display` (display), `Plus Jakarta Sans` (UI) e `Inter` (corpo), alinhadas ao Manual Visual.

---

## 3. Banco de Dados (Supabase / PostgreSQL)

Inspeção realizada nos scripts em `supabase/`:

- **Migration SQL (`supabase/migrations/202612100001_initial_schema.sql`):**
  - **5 tabelas** definidas no schema `public`:
    1. `public.clientes` (vinculada a `auth.users(id)` com `ON DELETE CASCADE` e trigger `on_auth_user_created_cliente`)
    2. `public.pizzas` (catálogo com `categoria`, `destaque`, `disponibilidade`)
    3. `public.pedidos` (modalidade `Entrega` / `Retirada`, pagamento, `troco_para`, snapshot de endereço e `chk_troco_valido`)
    4. `public.itens_pedido` (vínculo com `pedidos` e `pizzas`, tamanho, borda, quantidade e subtotais)
    5. `public.administradores` (estrutura reservada para etapas futuras, com escrita revogada para `anon` e `authenticated`)
- **Seed (`supabase/seed.sql`):**
  - Contém **12 itens** cadastrados (`ON CONFLICT (nome) DO UPDATE`), sendo 11 com `disponibilidade = true` e 1 (*Truffa & Cogumelos*) com `disponibilidade = false`.
- **Políticas RLS (Row Level Security):**
  - Habilitado nas 5 tabelas (`clientes`, `pizzas`, `pedidos`, `itens_pedido`, `administradores`).
  - `pizzas`: leitura pública apenas onde `disponibilidade = true`.
  - `clientes`: `SELECT`, `INSERT` e `UPDATE` restritos a `auth.uid() = id`.
  - `pedidos` e `itens_pedido`: `SELECT` restrito ao próprio `cliente_id = auth.uid()`, bloqueando escrita direta pelo cliente.
- **Função RPC `public.finalizar_pedido` (`SECURITY DEFINER`):**
  - Exige `auth.uid()`, valida cadastro em `public.clientes`, calcula todos os preços e subtotais no servidor a partir de `public.pizzas`, aplica taxa de entrega (`R$ 8,00` para `Entrega` e `R$ 0,00` para `Retirada`), valida `troco_para >= valor_total` quando `Dinheiro` e retorna protocolo (`numero_pedido`, `status`, valores).
  - **Observação de compatibilidade:** A restrição `CHECK` de `public.pedidos.forma_pagamento` e da RPC aceita `'PIX na entrega'`, `'Cartão na entrega'` e `'Dinheiro'`. No checkout, *Cartão de crédito* e *Cartão de débito* utilizam `'Cartão na entrega'` na RPC e registram a distinção em `observacoes` sem modificar o banco.

---

## 4. Aplicação Web (`src/`)

### 4.1 Funcionalidades Testadas em Execução Real
- **Landing Page (`/` — `src/pages/LandingPage.tsx`):**
  - Carregada no navegador (`http://localhost:5173/`) com HTTP `200`, `0` erros no console e `0` requisições com falha.
  - Seção *Pizzas em Destaque* carregou **3 pizzas** diretamente do Supabase (`Burrata & Parma`, `Diavola da Pedra`, `Margherita D'Oro`), com todas as imagens retornando HTTP `200`.
- **Cardápio (`/cardapio` — `src/pages/CardapioPage.tsx`, `PizzaCard.tsx`, `PizzaModal.tsx`):**
  - Carregou **11 itens disponíveis** diretamente do Supabase (`0` imagens quebradas, todas HTTP `200`).
  - Filtros por categoria validados: `Todas` (11), `Especiais da Forneria` (3), `Pizzas Clássicas` (4), `Pizzas Doces` (2), `Bebidas e Acompanhamentos` (2).
  - Busca validada para termos existentes (`"Margherita"`, `"Catupiry"`) e termo inexistente com botão *Limpar Filtros*.
  - `PizzaModal` testado com cálculo dinâmico de tamanho (`Média` / `Grande`) e borda (`Tradicional` / `Catupiry`).
- **Integração ViaCEP (`src/services/viacepService.ts`, `src/hooks/useCepLookup.ts`, `src/pages/CadastroPage.tsx`):**
  - Testes unitários de `consultarCep`: CEP incompleto (`19900`), CEP válido (`01001-000`), CEP inexistente (`99999-999` com `erro: "true"`) e falha de conexão simulada (`Failed to fetch`).
  - Teste no navegador em `/cadastro`: máscara `00000-000`, preenchimento automático de logradouro/bairro/cidade/UF para CEP válido, edição manual preservada e tratamento de CEP inexistente sem bloqueio de campos.

### 4.2 Funcionalidades Implementadas e Verificadas por Inspeção de Código
- **Autenticação e Cadastro (`LoginPage.tsx`, `CadastroPage.tsx`, `AuthContext.tsx`, `authService.ts`, `ProtectedRoute.tsx`):** Fluxos de cadastro, login, recuperação de senha e proteção de rotas autenticadas implementados com Supabase Auth.
- **Carrinho (`CartContext.tsx`, `CartDrawer.tsx`):** Gerenciamento em memória (`useState`), adição/remoção/quantidade e cálculo de subtotal de prévia.
- **Minha Conta (`MinhaContaPage.tsx`, `clientesService.ts`):** Edição de perfil e endereço com prioridade aos dados salvos no Supabase (`sincronizarCepInicial`) e consulta ViaCEP apenas ao alterar o CEP.
- **Checkout (`CheckoutPage.tsx`, `pedidosService.ts`):** Modalidades `Entrega` e `Retirada`, aviso explícito de pagamento exclusivamente no recebimento, 4 opções de pagamento (*Dinheiro*, *Cartão de crédito*, *Cartão de débito*, *Pix*), cálculo e validação de troco estimado para dinheiro e envio transacional via `finalizar_pedido`.
- **Histórico de Pedidos (`MeusPedidosPage.tsx`):** Listagem de pedidos do cliente autenticado com status e opção de repetir pedido.

### 4.3 Pendências de Teste Funcional Autenticado Ponta a Ponta
Não foram executados testes com gravação real no banco autenticado (para evitar criação de contas/pedidos fictícios na base ativa):
- Submissão real de cadastro (`CadastroPage`) e confirmação/login (`LoginPage`).
- Atualização real de perfil e endereço em `MinhaContaPage` no Supabase.
- Finalização real de pedidos via RPC `finalizar_pedido` em `CheckoutPage` (dinheiro com troco, dinheiro sem troco, cartão crédito/débito, Pix e retirada) e conferência em `MeusPedidosPage`.

---

## 5. Segurança

- **Ausência de `localStorage`:** Verificado por busca em `src/` — não há escrita ou leitura em `window.localStorage`. A sessão Supabase Auth utiliza exclusivamente `window.sessionStorage` (`src/lib/supabase.ts`), e o carrinho permanece apenas em memória (`src/contexts/CartContext.tsx`).
- **Ausência de chaves secretas expostas:** Verificado em `src/` e `.env.example` — nenhuma ocorrência de `service_role`, `sb_secret_` ou tokens privados hardcoded.
- **Variáveis de ambiente:** Valores de `.env.local` não são exibidos nos logs ou relatórios; `.env.local` e `.env` constam no `.gitignore`.
- **Pacote de entrega (`kiliam-forneria-projeto-completo.zip`):** Verificado que `.env` e `.env.local` (`HAS_ENV_OR_ENV_LOCAL: False`) e `node_modules/` (`HAS_NODE_MODULES: False`) estão ausentes do ZIP.

---

## 6. Qualidade e Build

- **`npm.cmd run typecheck` (`tsc --noEmit`):** Executado com sucesso (código de saída `0`).
- **`npm.cmd run build` (`tsc -b && vite build`):** Executado com sucesso (código de saída `0`), gerando:
  - `dist/index.html` (`1.05 kB`)
  - `dist/assets/index-BfSGBO5J.css` (`29.43 kB`)
  - `dist/assets/index-Ce0XhyeT.js` (`619.49 kB`, com aviso padrão do Vite de chunk acima de 500 kB)
- **Organização de arquivos:** Estrutura modular clara separando `assets/`, `docs/`, `public/`, `src/` (`components/`, `contexts/`, `hooks/`, `lib/`, `pages/`, `services/`, `types/`, `utils/`) e `supabase/` (`migrations/`, `seed.sql`).
