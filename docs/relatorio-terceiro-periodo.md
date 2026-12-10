# Relatório do 3º Período SENAI — KILIAM Forneria

**Projeto:** Sistema Web para Pizzaria — SENAI (Curso Técnico em Desenvolvimento de Sistemas)  
**Etapa:** 3º Período — Painel Administrativo, Gestão Operacional e Preparação para Deploy  
**Responsável:** Davi Kiliam de Almeida  

---

## 1. Funcionalidades Implementadas
- **Autenticação e Segurança Administrativa (`/admin/login`):** Login via Supabase Auth validado contra `public.administradores` (`situacao = 'ativo'`) e função PostgreSQL `public.is_admin()`. Clientes comuns são bloqueados tanto na interface (`AdminRoute`) quanto nas políticas RLS e RPCs.
- **Dashboard Administrativo (`/admin/dashboard`):** Indicadores reais consultados do Supabase (total de pedidos, recebidos, em preparo, em entrega, entregues, clientes cadastrados, produtos disponíveis e pedidos recentes).
- **Gestão de Produtos (`/admin/produtos`):** Listagem, cadastro, edição, ativação/inativação e exclusão segura (bloqueada quando há dependência em `itens_pedido`, orientando a inativação).
- **Gestão de Clientes (`/admin/clientes`):** Listagem, busca por nome, e-mail e telefone, edição de contato/endereço com consulta ViaCEP e visualização do histórico de pedidos do cliente.
- **Gestão de Pedidos (`/admin/pedidos`):** Listagem completa com filtros de status, avanço de status (`Recebido → Em preparo → Saiu para entrega → Entregue`), cancelamento com justificativa obrigatória, edição transacional de itens/quantidades/entrega com recálculo no banco (`admin_editar_pedido`) e registro em `pedidos_historico_status`.
- **Atualização na Área do Cliente (`Meus Pedidos`):** Assinatura do Supabase Realtime na tabela `pedidos` filtrada por `cliente_id`, com fallback periódico de 30s.

---

## 2. Migrations Criadas
- `supabase/migrations/202612100002_admin_operacional.sql`: Evolução não destrutiva adicionando `email` em `clientes`, campos de cancelamento em `pedidos`, tabela `pedidos_historico_status`, função `public.is_admin()`, políticas RLS administrativas, RPCs `admin_atualizar_status_pedido` (bloqueando alterações em pedidos já `Entregue` ou `Cancelado`) e `admin_editar_pedido` (com validação explícita de tamanho, borda, modalidade e pagamento, zerando taxa de entrega em `Retirada`), atualização de `handle_new_cliente_user` e `finalizar_pedido` (aceitando todas as 5 formas de pagamento previstas), padronização de todas as 5 funções `SECURITY DEFINER` com `SET search_path = ''` e qualificação explícita de schemas, e publicação Realtime em `pedidos`.

---

## 3. Testes e Auditoria Executados e Resultados Reais
- **Typecheck (`npm.cmd run typecheck`):** Executado — aprovado com 0 erros.
- **Build de Produção (`npm.cmd run build`):** Executado com `tsc -b && vite build` — aprovado, gerando `dist/`.
- **Probe de Preview (`vite preview` em `http://127.0.0.1:4173/`):** Respondeu `HTTP 200`.
- **Auditoria Estática Final da Migration 002:**
  - `SET search_path = ''` aplicado em todas as 5 funções `SECURITY DEFINER` (`handle_new_cliente_user`, `finalizar_pedido`, `is_admin`, `admin_atualizar_status_pedido`, `admin_editar_pedido`), sem uso de `SET search_path = public`.
  - `REVOKE ALL ON FUNCTION ... FROM PUBLIC` aplicado nas 5 funções; `GRANT EXECUTE ... TO authenticated` mantido apenas nas RPCs/funções de consulta (`finalizar_pedido`, `is_admin`, `admin_atualizar_status_pedido`, `admin_editar_pedido`), com checagem interna de `public.is_admin()` nas operações administrativas.
  - Bloqueio explícito de alterações em pedidos `Entregue` e `Cancelado` tanto em `admin_atualizar_status_pedido` quanto em `admin_editar_pedido`.
  - Alinhamento completo das 5 formas de pagamento (`PIX na entrega`, `Cartão na entrega`, `Cartão de crédito na entrega`, `Cartão de débito na entrega`, `Dinheiro`) entre constraint, `finalizar_pedido` e `admin_editar_pedido`.
  - Ausência de `TRUNCATE` ou `DROP TABLE` destrutivos; preservação garantida do pedido `#1001` e demais registros.
- **Verificação de Repositório Git:** Não havia repositório `.git` inicializado nem remote configurado no ambiente local.

---

## 4. Pendências de Autorização ou Configuração
1. **Aplicação da Migration 002 no Supabase:** Executar `supabase/migrations/202612100002_admin_operacional.sql` no SQL Editor do projeto `stwjmksdzrnjjsapstiz` (sem apagar dados existentes como o pedido `#1001`).
2. **Cadastro do Primeiro Administrador:** Seguir `docs/configurar-primeiro-administrador.md`.
3. **Testes Ponta a Ponta em Produção:** Após aplicar a migration 002 e cadastrar o administrador, validar em execução real o login admin, bloqueio de cliente comum, CRUD de produtos, edição de clientes, avanço/cancelamento de pedidos e atualização Realtime em `Meus Pedidos`.
4. **Publicação GitHub + Vercel:** Inicializar/vincular o repositório remoto com autorização do proprietário e configurar as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` na Vercel conforme `docs/deploy-producao.md`.
