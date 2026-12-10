# KILIAM Forneria — Sistema Web para Pizzaria (Projeto SENAI)

> *“Seu momento tem sabor.”*  
> Projeto acadêmico do curso **Técnico em Desenvolvimento de Sistemas (SENAI)**  
> **Responsável pelo projeto:** Davi Kiliam de Almeida

---

## 1. Visão Geral do Projeto

O sistema **KILIAM Forneria** é uma aplicação web responsiva desenvolvida em **React, TypeScript, Tailwind CSS e Supabase** para uma pizzaria contemporânea de perfil artesanal.

- **Etapa 1 (Preservada):** Concepção, Guia de Marca, Documento de Visão e Requisitos, Product Backlog, Matriz de Rastreabilidade e ativos vetoriais em [`docs/`](./docs/) e [`assets/brand/`](./assets/brand/).
- **Etapa 2 (Preservada):** Front-end do cliente integrado ao **Supabase Auth** e **Supabase PostgreSQL**, com persistência real em banco de dados, segurança por **Row Level Security (RLS)** e finalização transacional de pedidos por **PostgreSQL RPC**.
- **Etapa 3 (Atual):** Painel Administrativo (`/admin/login`, `/admin/dashboard`, `/admin/produtos`, `/admin/clientes`, `/admin/pedidos`), atualização de status com justificativa de cancelamento e histórico (`pedidos_historico_status`), Supabase Realtime na área do cliente e preparação para deploy na **Vercel** (`vercel.json`, [`docs/deploy-producao.md`](./docs/deploy-producao.md), [`docs/configurar-primeiro-administrador.md`](./docs/configurar-primeiro-administrador.md)).

---

## 2. Tecnologias Utilizadas

- **React 19** + **Vite** + **TypeScript**
- **Tailwind CSS 3** (tokens oficiais do Guia de Marca)
- **React Router DOM**
- **Supabase (`@supabase/supabase-js`)** — PostgreSQL + Auth + RPC
- **Lucide React** (ícones de interface)

---

## 3. Configuração do Ambiente

### 3.1 Pré-requisitos
- **Node.js** `20+` (testado com `v22.23.2`)
- Conta/projeto no **Supabase**

### 3.2 Variáveis de Ambiente
Crie o arquivo `.env.local` na raiz do projeto (modelo disponível em `.env.example`):

```env
VITE_SUPABASE_URL=https://stwjmksdzrnjjsapstiz.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_P26ZcW2seiGMMG215jCI2Q_WAdR3ko5
```

> **Segurança:** Nunca utilize ou exponha `service_role` ou chaves secretas no front-end. A autenticação do cliente utiliza exclusivamente `window.sessionStorage` (`persistSession: true`, `autoRefreshToken: true`, `detectSessionInUrl: true`), sem uso de `localStorage`.

---

## 4. Banco de Dados, Migrations e Seed (Supabase)

Os scripts SQL reproduzíveis encontram-se em:
- Schema inicial, índices, triggers, RLS e RPC de checkout: [`supabase/migrations/202612100001_initial_schema.sql`](./supabase/migrations/202612100001_initial_schema.sql)
- Painel administrativo, auditoria de status e Realtime (3º Período): [`supabase/migrations/202612100002_admin_operacional.sql`](./supabase/migrations/202612100002_admin_operacional.sql)
- Carga demonstrativa de pizzas e acompanhamentos: [`supabase/seed.sql`](./supabase/seed.sql)

### Como aplicar no Supabase (Dashboard SQL Editor)
1. Acesse o painel do projeto no [Supabase Dashboard](https://supabase.com/dashboard).
2. Abra **SQL Editor** → **New query**.
3. Copie e execute integralmente o conteúdo de `supabase/migrations/202612100001_initial_schema.sql`.
4. Em seguida, copie e execute o conteúdo de `supabase/seed.sql`.
5. No menu **Authentication → Providers → Email**, confirme se o envio/confirmação de e-mail está configurado conforme desejado para testes acadêmicos.

### Estrutura Criada pela Migration
- `public.clientes` (vinculada a `auth.users` com trigger automático no cadastro)
- `public.pizzas` (catálogo com categorias, destaques e disponibilidade)
- `public.pedidos` (cabeçalho com snapshot de entrega, modalidade, pagamento e status)
- `public.itens_pedido` (itens com preço unitário e subtotal calculados no servidor)
- `public.administradores` (estrutura reservada para etapas futuras, bloqueada ao acesso público)
- Função RPC `public.finalizar_pedido(...)` (`SECURITY DEFINER`) para cálculo autoritativo de preços e gravação transacional do pedido.

---

## 5. Como Executar Localmente

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev

# 3. Gerar build de produção
npm run build

# 4. Verificar tipagem TypeScript
npm run typecheck
```

*(Em ambientes Windows onde a política de execução do PowerShell bloqueie `npm.ps1`, utilize `npm.cmd install`, `npm.cmd run dev` e `npm.cmd run build`.)*

---

## 6. Documentação da Etapa 1 (Preservada)

- [`docs/01-guia-de-marca.md`](./docs/01-guia-de-marca.md)
- [`docs/02-documento-de-visao-e-requisitos.md`](./docs/02-documento-de-visao-e-requisitos.md)
- [`docs/03-product-backlog.md`](./docs/03-product-backlog.md)
- [`docs/04-matriz-de-rastreabilidade.md`](./docs/04-matriz-de-rastreabilidade.md)
- [`docs/manual-visual-da-marca.html`](./docs/manual-visual-da-marca.html)
- [`assets/brand/`](./assets/brand/)

---

## 7. Limites da Etapa Atual

Conforme o roteiro do SENAI para a Etapa 2, **não estão implementados neste momento**:
- Painel administrativo completo e gerenciamento administrativo de pedidos/pizzas/clientes
- Integração com gateways reais de pagamento online
- Deploy em produção
