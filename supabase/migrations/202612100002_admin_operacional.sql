-- ============================================================================
-- KILIAM FORNERIA — MIGRATION 002 (3º PERÍODO SENAI)
-- Painel Administrativo, Gestão Operacional, Auditoria de Status e Realtime
-- Responsável: Davi Kiliam de Almeida
-- Operações idempotentes e não destrutivas (preserva pedidos existentes, ex: #1001).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. EVOLUÇÃO SEGURA DAS TABELAS EXISTENTES
-- ----------------------------------------------------------------------------

-- Adiciona e-mail em clientes para busca administrativa sem expor auth.users
ALTER TABLE public.clientes
  ADD COLUMN IF NOT EXISTS email text;

-- Campos de auditoria de cancelamento em pedidos
ALTER TABLE public.pedidos
  ADD COLUMN IF NOT EXISTS motivo_cancelamento text,
  ADD COLUMN IF NOT EXISTS cancelado_em timestamptz,
  ADD COLUMN IF NOT EXISTS cancelado_por uuid REFERENCES public.administradores(id);

-- Atualiza constraint de forma_pagamento mantendo compatibilidade com registros
-- anteriores ('Cartão na entrega') e contemplando Crédito e Débito na entrega
ALTER TABLE public.pedidos
  DROP CONSTRAINT IF EXISTS pedidos_forma_pagamento_check;

ALTER TABLE public.pedidos
  ADD CONSTRAINT pedidos_forma_pagamento_check CHECK (
    forma_pagamento IN (
      'PIX na entrega',
      'Cartão de crédito na entrega',
      'Cartão de débito na entrega',
      'Cartão na entrega',
      'Dinheiro'
    )
  );

-- ----------------------------------------------------------------------------
-- 2. ATUALIZAÇÃO DE FUNÇÕES SECURITY DEFINER DA MIGRATION 001
--    Padroniza SET search_path = '' e qualificação explícita de schemas.
-- ----------------------------------------------------------------------------

-- Atualiza trigger de novo cliente para também salvar o e-mail com search_path = ''
CREATE OR REPLACE FUNCTION public.handle_new_cliente_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_meta jsonb;
  v_estado text;
BEGIN
  v_meta := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);

  IF (v_meta ? 'nome')
     AND (v_meta ? 'telefone')
     AND (v_meta ? 'cep')
     AND (v_meta ? 'endereco')
     AND (v_meta ? 'numero')
     AND (v_meta ? 'bairro')
     AND (v_meta ? 'cidade')
     AND (v_meta ? 'estado') THEN

    v_estado := upper(left(trim(v_meta->>'estado'), 2));

    INSERT INTO public.clientes (
      id, nome, email, telefone, cep, endereco, numero, complemento, bairro, cidade, estado
    )
    VALUES (
      NEW.id,
      trim(v_meta->>'nome'),
      NEW.email,
      trim(v_meta->>'telefone'),
      regexp_replace(v_meta->>'cep', '\D', '', 'g'),
      trim(v_meta->>'endereco'),
      trim(v_meta->>'numero'),
      NULLIF(trim(COALESCE(v_meta->>'complemento', '')), ''),
      trim(v_meta->>'bairro'),
      trim(v_meta->>'cidade'),
      v_estado
    )
    ON CONFLICT (id) DO UPDATE SET
      email = COALESCE(public.clientes.email, EXCLUDED.email);
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_cliente_user() FROM PUBLIC;

-- Atualiza finalizar_pedido preservando assinatura, lógica transacional e retorno,
-- alinhando formas de pagamento e endurecendo SET search_path = ''
CREATE OR REPLACE FUNCTION public.finalizar_pedido(
  p_itens jsonb,
  p_modalidade_entrega text DEFAULT 'Entrega',
  p_forma_pagamento text DEFAULT 'PIX na entrega',
  p_troco_para numeric DEFAULT NULL,
  p_endereco jsonb DEFAULT NULL,
  p_observacoes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_cliente_id uuid;
  v_cliente public.clientes%ROWTYPE;
  v_pedido_id uuid;
  v_numero_pedido bigint;
  v_data_criacao timestamptz;
  v_item jsonb;
  v_pizza public.pizzas%ROWTYPE;
  v_quantidade integer;
  v_tamanho text;
  v_borda text;
  v_obs_item text;
  v_preco_unitario numeric(10, 2);
  v_subtotal_item numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_taxa_entrega numeric(10, 2) := 0;
  v_valor_total numeric(10, 2) := 0;

  v_cep text;
  v_endereco text;
  v_numero text;
  v_complemento text;
  v_bairro text;
  v_cidade text;
  v_estado text;
BEGIN
  v_cliente_id := auth.uid();
  IF v_cliente_id IS NULL THEN
    RAISE EXCEPTION 'Autenticação obrigatória para finalizar o pedido.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_cliente
  FROM public.clientes
  WHERE id = v_cliente_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Cadastro de cliente não encontrado. Complete seu perfil antes de finalizar o pedido.' USING ERRCODE = '23503';
  END IF;

  IF p_itens IS NULL OR jsonb_typeof(p_itens) <> 'array' OR jsonb_array_length(p_itens) = 0 THEN
    RAISE EXCEPTION 'O carrinho está vazio. Adicione ao menos um item antes de finalizar.' USING ERRCODE = '22023';
  END IF;

  IF p_modalidade_entrega NOT IN ('Entrega', 'Retirada') THEN
    RAISE EXCEPTION 'Modalidade de recebimento inválida.' USING ERRCODE = '22023';
  END IF;

  IF p_forma_pagamento NOT IN (
    'PIX na entrega',
    'Cartão na entrega',
    'Cartão de crédito na entrega',
    'Cartão de débito na entrega',
    'Dinheiro'
  ) THEN
    RAISE EXCEPTION 'Forma de pagamento inválida.' USING ERRCODE = '22023';
  END IF;

  IF p_modalidade_entrega = 'Entrega' THEN
    v_taxa_entrega := 8.00;
    v_cep := regexp_replace(COALESCE(NULLIF(trim(p_endereco->>'cep'), ''), v_cliente.cep), '\D', '', 'g');
    v_endereco := COALESCE(NULLIF(trim(p_endereco->>'endereco'), ''), v_cliente.endereco);
    v_numero := COALESCE(NULLIF(trim(p_endereco->>'numero'), ''), v_cliente.numero);
    v_complemento := COALESCE(NULLIF(trim(p_endereco->>'complemento'), ''), v_cliente.complemento);
    v_bairro := COALESCE(NULLIF(trim(p_endereco->>'bairro'), ''), v_cliente.bairro);
    v_cidade := COALESCE(NULLIF(trim(p_endereco->>'cidade'), ''), v_cliente.cidade);
    v_estado := upper(left(COALESCE(NULLIF(trim(p_endereco->>'estado'), ''), v_cliente.estado), 2));

    IF char_length(COALESCE(v_cep, '')) <> 8
       OR NULLIF(trim(COALESCE(v_endereco, '')), '') IS NULL
       OR NULLIF(trim(COALESCE(v_numero, '')), '') IS NULL
       OR NULLIF(trim(COALESCE(v_bairro, '')), '') IS NULL
       OR NULLIF(trim(COALESCE(v_cidade, '')), '') IS NULL
       OR v_estado !~ '^[A-Z]{2}$' THEN
      RAISE EXCEPTION 'Endereço de entrega incompleto ou inválido.' USING ERRCODE = '22023';
    END IF;
  ELSE
    v_taxa_entrega := 0.00;
    v_cep := '19900000';
    v_endereco := 'Retirada no Balcão — Av. Antônio de Almeida Leite (Demonstrativo)';
    v_numero := '420';
    v_complemento := 'Balcão KILIAM Forneria';
    v_bairro := 'Centro';
    v_cidade := 'Ourinhos';
    v_estado := 'SP';
  END IF;

  INSERT INTO public.pedidos (
    cliente_id,
    status,
    modalidade_entrega,
    forma_pagamento,
    troco_para,
    subtotal,
    taxa_entrega,
    valor_total,
    entrega_cep,
    entrega_endereco,
    entrega_numero,
    entrega_complemento,
    entrega_bairro,
    entrega_cidade,
    entrega_estado,
    observacoes
  )
  VALUES (
    v_cliente_id,
    'Recebido',
    p_modalidade_entrega,
    p_forma_pagamento,
    NULL,
    0,
    v_taxa_entrega,
    0,
    v_cep,
    v_endereco,
    v_numero,
    v_complemento,
    v_bairro,
    v_cidade,
    v_estado,
    NULLIF(left(trim(COALESCE(p_observacoes, '')), 400), '')
  )
  RETURNING id, numero_pedido, data_criacao
  INTO v_pedido_id, v_numero_pedido, v_data_criacao;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens)
  LOOP
    v_quantidade := COALESCE((v_item->>'quantidade')::integer, 0);
    IF v_quantidade <= 0 OR v_quantidade > 50 THEN
      RAISE EXCEPTION 'Quantidade inválida para item do pedido.' USING ERRCODE = '22023';
    END IF;

    SELECT * INTO v_pizza
    FROM public.pizzas
    WHERE id = (v_item->>'pizza_id')::uuid;

    IF NOT FOUND OR v_pizza.disponibilidade = false THEN
      RAISE EXCEPTION 'Produto indisponível ou não encontrado no cardápio.' USING ERRCODE = '22023';
    END IF;

    v_obs_item := NULLIF(left(trim(COALESCE(v_item->>'observacao_item', '')), 200), '');

    IF v_pizza.categoria = 'Bebidas e Acompanhamentos' THEN
      v_tamanho := 'Único';
      v_borda := 'Não aplicável';
      v_preco_unitario := v_pizza.preco;
    ELSE
      v_tamanho := COALESCE(NULLIF(trim(v_item->>'tamanho'), ''), 'Grande (8 fatias)');
      IF v_tamanho NOT IN ('Média (6 fatias)', 'Grande (8 fatias)') THEN
        RAISE EXCEPTION 'Tamanho inválido selecionado para %.', v_pizza.nome USING ERRCODE = '22023';
      END IF;

      v_borda := COALESCE(NULLIF(trim(v_item->>'borda'), ''), 'Tradicional');
      IF v_borda NOT IN ('Tradicional', 'Catupiry', 'Cheddar') THEN
        RAISE EXCEPTION 'Tipo de borda inválido selecionado para %.', v_pizza.nome USING ERRCODE = '22023';
      END IF;

      v_preco_unitario := CASE
        WHEN v_tamanho = 'Média (6 fatias)' THEN round(v_pizza.preco * 0.85, 2)
        ELSE v_pizza.preco
      END;

      IF v_borda IN ('Catupiry', 'Cheddar') THEN
        v_preco_unitario := v_preco_unitario + 10.00;
      END IF;
    END IF;

    v_subtotal_item := round(v_preco_unitario * v_quantidade, 2);
    v_subtotal := v_subtotal + v_subtotal_item;

    INSERT INTO public.itens_pedido (
      pedido_id,
      pizza_id,
      nome_pizza,
      tamanho,
      borda,
      observacao_item,
      quantidade,
      preco_unitario,
      subtotal_item
    )
    VALUES (
      v_pedido_id,
      v_pizza.id,
      v_pizza.nome,
      v_tamanho,
      v_borda,
      v_obs_item,
      v_quantidade,
      v_preco_unitario,
      v_subtotal_item
    );
  END LOOP;

  v_valor_total := round(v_subtotal + v_taxa_entrega, 2);

  IF p_forma_pagamento = 'Dinheiro' AND p_troco_para IS NOT NULL AND p_troco_para < v_valor_total THEN
    RAISE EXCEPTION 'O valor informado para troco (R$ %) é menor que o total do pedido (R$ %).', p_troco_para, v_valor_total USING ERRCODE = '22023';
  END IF;

  UPDATE public.pedidos
  SET
    subtotal = v_subtotal,
    taxa_entrega = v_taxa_entrega,
    valor_total = v_valor_total,
    troco_para = CASE WHEN p_forma_pagamento = 'Dinheiro' THEN p_troco_para ELSE NULL END
  WHERE id = v_pedido_id;

  RETURN jsonb_build_object(
    'id', v_pedido_id,
    'numero_pedido', v_numero_pedido,
    'status', 'Recebido',
    'modalidade_entrega', p_modalidade_entrega,
    'forma_pagamento', p_forma_pagamento,
    'subtotal', v_subtotal,
    'taxa_entrega', v_taxa_entrega,
    'valor_total', v_valor_total,
    'data_criacao', v_data_criacao
  );
END;
$$;

REVOKE ALL ON FUNCTION public.finalizar_pedido(jsonb, text, text, numeric, jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.finalizar_pedido(jsonb, text, text, numeric, jsonb, text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 3. HISTÓRICO DE ALTERAÇÕES DE STATUS DOS PEDIDOS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pedidos_historico_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id uuid NOT NULL REFERENCES public.pedidos(id) ON DELETE CASCADE,
  status_anterior text,
  status_novo text NOT NULL CHECK (
    status_novo IN ('Recebido', 'Em preparo', 'Saiu para entrega', 'Entregue', 'Cancelado')
  ),
  justificativa text,
  alterado_por uuid REFERENCES auth.users(id),
  data_alteracao timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pedidos_hist_pedido_data
  ON public.pedidos_historico_status (pedido_id, data_alteracao DESC);

ALTER TABLE public.pedidos_historico_status ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 4. FUNÇÃO DE AUTORIZAÇÃO ADMINISTRATIVA (RLS)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.administradores a
    WHERE a.id = auth.uid()
      AND a.situacao = 'ativo'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ----------------------------------------------------------------------------
-- 5. POLÍTICAS RLS ADMINISTRATIVAS
-- ----------------------------------------------------------------------------

-- PIZZAS: Admin pode consultar todas (inclusive inativas), inserir, atualizar e excluir
DROP POLICY IF EXISTS "Admin consulta todas as pizzas" ON public.pizzas;
CREATE POLICY "Admin consulta todas as pizzas"
  ON public.pizzas FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin insere pizzas" ON public.pizzas;
CREATE POLICY "Admin insere pizzas"
  ON public.pizzas FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin atualiza pizzas" ON public.pizzas;
CREATE POLICY "Admin atualiza pizzas"
  ON public.pizzas FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin exclui pizzas" ON public.pizzas;
CREATE POLICY "Admin exclui pizzas"
  ON public.pizzas FOR DELETE TO authenticated
  USING (public.is_admin());

-- CLIENTES: Admin pode consultar e atualizar dados de contato/endereço
DROP POLICY IF EXISTS "Admin consulta todos os clientes" ON public.clientes;
CREATE POLICY "Admin consulta todos os clientes"
  ON public.clientes FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admin atualiza clientes" ON public.clientes;
CREATE POLICY "Admin atualiza clientes"
  ON public.clientes FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- PEDIDOS: Admin pode consultar todos os pedidos (alterações apenas via RPC transacional)
DROP POLICY IF EXISTS "Admin consulta todos os pedidos" ON public.pedidos;
CREATE POLICY "Admin consulta todos os pedidos"
  ON public.pedidos FOR SELECT TO authenticated
  USING (public.is_admin());

-- ITENS_PEDIDO: Admin pode consultar todos os itens
DROP POLICY IF EXISTS "Admin consulta todos os itens_pedido" ON public.itens_pedido;
CREATE POLICY "Admin consulta todos os itens_pedido"
  ON public.itens_pedido FOR SELECT TO authenticated
  USING (public.is_admin());

-- HISTÓRICO DE STATUS: Cliente lê dos próprios pedidos; Admin lê todos
DROP POLICY IF EXISTS "Cliente consulta historico dos proprios pedidos" ON public.pedidos_historico_status;
CREATE POLICY "Cliente consulta historico dos proprios pedidos"
  ON public.pedidos_historico_status FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.pedidos p
      WHERE p.id = pedidos_historico_status.pedido_id
        AND p.cliente_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Admin consulta todo historico de status" ON public.pedidos_historico_status;
CREATE POLICY "Admin consulta todo historico de status"
  ON public.pedidos_historico_status FOR SELECT TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. RPCs TRANSACIONAIS ADMINISTRATIVAS
-- ----------------------------------------------------------------------------

-- Atualização de status e cancelamento com justificativa obrigatória
-- Bloqueia alterações em pedidos já Entregues ou Cancelados
CREATE OR REPLACE FUNCTION public.admin_atualizar_status_pedido(
  p_pedido_id uuid,
  p_novo_status text,
  p_justificativa text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_pedido public.pedidos%ROWTYPE;
  v_just text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Acesso negado: operação restrita a administradores ativos.' USING ERRCODE = '42501';
  END IF;

  IF p_novo_status NOT IN ('Recebido', 'Em preparo', 'Saiu para entrega', 'Entregue', 'Cancelado') THEN
    RAISE EXCEPTION 'Status de pedido inválido.' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO v_pedido FROM public.pedidos WHERE id = p_pedido_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pedido não encontrado.' USING ERRCODE = 'P0002';
  END IF;

  IF v_pedido.status IN ('Entregue', 'Cancelado') THEN
    RAISE EXCEPTION 'Pedidos já finalizados como Entregue ou Cancelado não podem ter o status alterado.' USING ERRCODE = '22023';
  END IF;

  v_just := NULLIF(trim(COALESCE(p_justificativa, '')), '');

  IF p_novo_status = 'Cancelado' AND v_just IS NULL THEN
    RAISE EXCEPTION 'Justificativa obrigatória para cancelar um pedido.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.pedidos
  SET
    status = p_novo_status,
    motivo_cancelamento = CASE WHEN p_novo_status = 'Cancelado' THEN v_just ELSE motivo_cancelamento END,
    cancelado_em = CASE WHEN p_novo_status = 'Cancelado' THEN now() ELSE cancelado_em END,
    cancelado_por = CASE WHEN p_novo_status = 'Cancelado' THEN auth.uid() ELSE cancelado_por END
  WHERE id = p_pedido_id;

  INSERT INTO public.pedidos_historico_status (
    pedido_id, status_anterior, status_novo, justificativa, alterado_por
  )
  VALUES (
    p_pedido_id, v_pedido.status, p_novo_status, v_just, auth.uid()
  );

  RETURN jsonb_build_object(
    'id', p_pedido_id,
    'numero_pedido', v_pedido.numero_pedido,
    'status_anterior', v_pedido.status,
    'status', p_novo_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_atualizar_status_pedido(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_atualizar_status_pedido(uuid, text, text) TO authenticated;

-- Edição administrativa de itens, quantidades e entrega com recálculo no banco
CREATE OR REPLACE FUNCTION public.admin_editar_pedido(
  p_pedido_id uuid,
  p_itens jsonb,
  p_modalidade_entrega text,
  p_forma_pagamento text,
  p_troco_para numeric DEFAULT NULL,
  p_endereco jsonb DEFAULT NULL,
  p_observacoes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_pedido public.pedidos%ROWTYPE;
  v_item jsonb;
  v_pizza public.pizzas%ROWTYPE;
  v_quantidade integer;
  v_tamanho text;
  v_borda text;
  v_obs_item text;
  v_preco_unitario numeric(10, 2);
  v_subtotal_item numeric(10, 2);
  v_subtotal numeric(10, 2) := 0;
  v_taxa_entrega numeric(10, 2) := 0;
  v_valor_total numeric(10, 2) := 0;

  v_cep text;
  v_endereco text;
  v_numero text;
  v_complemento text;
  v_bairro text;
  v_cidade text;
  v_estado text;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Acesso negado: operação restrita a administradores ativos.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_pedido FROM public.pedidos WHERE id = p_pedido_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pedido não encontrado.' USING ERRCODE = 'P0002';
  END IF;

  IF v_pedido.status IN ('Entregue', 'Cancelado') THEN
    RAISE EXCEPTION 'Pedidos já entregues ou cancelados não podem ser alterados.' USING ERRCODE = '22023';
  END IF;

  IF p_itens IS NULL OR jsonb_typeof(p_itens) <> 'array' OR jsonb_array_length(p_itens) = 0 THEN
    RAISE EXCEPTION 'O pedido deve conter ao menos 1 item.' USING ERRCODE = '22023';
  END IF;

  IF p_modalidade_entrega NOT IN ('Entrega', 'Retirada') THEN
    RAISE EXCEPTION 'Modalidade de recebimento inválida.' USING ERRCODE = '22023';
  END IF;

  IF p_forma_pagamento NOT IN (
    'PIX na entrega',
    'Cartão na entrega',
    'Cartão de crédito na entrega',
    'Cartão de débito na entrega',
    'Dinheiro'
  ) THEN
    RAISE EXCEPTION 'Forma de pagamento inválida.' USING ERRCODE = '22023';
  END IF;

  IF p_modalidade_entrega = 'Entrega' THEN
    v_taxa_entrega := 8.00;
    v_cep := COALESCE(NULLIF(regexp_replace(COALESCE(p_endereco->>'cep', ''), '\D', '', 'g'), ''), v_pedido.entrega_cep);
    v_endereco := COALESCE(NULLIF(trim(COALESCE(p_endereco->>'endereco', '')), ''), v_pedido.entrega_endereco);
    v_numero := COALESCE(NULLIF(trim(COALESCE(p_endereco->>'numero', '')), ''), v_pedido.entrega_numero);
    v_complemento := COALESCE(NULLIF(trim(COALESCE(p_endereco->>'complemento', '')), ''), v_pedido.entrega_complemento);
    v_bairro := COALESCE(NULLIF(trim(COALESCE(p_endereco->>'bairro', '')), ''), v_pedido.entrega_bairro);
    v_cidade := COALESCE(NULLIF(trim(COALESCE(p_endereco->>'cidade', '')), ''), v_pedido.entrega_cidade);
    v_estado := COALESCE(NULLIF(upper(left(trim(COALESCE(p_endereco->>'estado', '')), 2)), ''), v_pedido.entrega_estado);
  ELSE
    v_taxa_entrega := 0.00;
    v_cep := '19900000';
    v_endereco := 'Retirada no Balcão — Av. Antônio de Almeida Leite (Demonstrativo)';
    v_numero := '420';
    v_complemento := 'Balcão KILIAM Forneria';
    v_bairro := 'Centro';
    v_cidade := 'Ourinhos';
    v_estado := 'SP';
  END IF;

  DELETE FROM public.itens_pedido WHERE pedido_id = p_pedido_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens)
  LOOP
    v_quantidade := COALESCE((v_item->>'quantidade')::integer, 0);
    IF v_quantidade <= 0 OR v_quantidade > 50 THEN
      RAISE EXCEPTION 'Quantidade inválida.' USING ERRCODE = '22023';
    END IF;

    SELECT * INTO v_pizza FROM public.pizzas WHERE id = (v_item->>'pizza_id')::uuid;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Produto não encontrado no catálogo.' USING ERRCODE = '22023';
    END IF;

    v_obs_item := NULLIF(left(trim(COALESCE(v_item->>'observacao_item', '')), 200), '');

    IF v_pizza.categoria = 'Bebidas e Acompanhamentos' THEN
      v_tamanho := 'Único';
      v_borda := 'Não aplicável';
      v_preco_unitario := v_pizza.preco;
    ELSE
      v_tamanho := COALESCE(NULLIF(trim(v_item->>'tamanho'), ''), 'Grande (8 fatias)');
      IF v_tamanho NOT IN ('Média (6 fatias)', 'Grande (8 fatias)') THEN
        RAISE EXCEPTION 'Tamanho inválido selecionado para %.', v_pizza.nome USING ERRCODE = '22023';
      END IF;

      v_borda := COALESCE(NULLIF(trim(v_item->>'borda'), ''), 'Tradicional');
      IF v_borda NOT IN ('Tradicional', 'Catupiry', 'Cheddar') THEN
        RAISE EXCEPTION 'Tipo de borda inválido selecionado para %.', v_pizza.nome USING ERRCODE = '22023';
      END IF;

      v_preco_unitario := CASE
        WHEN v_tamanho = 'Média (6 fatias)' THEN round(v_pizza.preco * 0.85, 2)
        ELSE v_pizza.preco
      END;
      IF v_borda IN ('Catupiry', 'Cheddar') THEN
        v_preco_unitario := v_preco_unitario + 10.00;
      END IF;
    END IF;

    v_subtotal_item := round(v_preco_unitario * v_quantidade, 2);
    v_subtotal := v_subtotal + v_subtotal_item;

    INSERT INTO public.itens_pedido (
      pedido_id, pizza_id, nome_pizza, tamanho, borda, observacao_item, quantidade, preco_unitario, subtotal_item
    ) VALUES (
      p_pedido_id, v_pizza.id, v_pizza.nome, v_tamanho, v_borda, v_obs_item, v_quantidade, v_preco_unitario, v_subtotal_item
    );
  END LOOP;

  v_valor_total := round(v_subtotal + v_taxa_entrega, 2);

  IF p_forma_pagamento = 'Dinheiro' AND p_troco_para IS NOT NULL AND p_troco_para < v_valor_total THEN
    RAISE EXCEPTION 'Valor para troco inferior ao novo total do pedido.' USING ERRCODE = '22023';
  END IF;

  UPDATE public.pedidos
  SET
    modalidade_entrega = p_modalidade_entrega,
    forma_pagamento = p_forma_pagamento,
    troco_para = CASE WHEN p_forma_pagamento = 'Dinheiro' THEN p_troco_para ELSE NULL END,
    subtotal = v_subtotal,
    taxa_entrega = v_taxa_entrega,
    valor_total = v_valor_total,
    entrega_cep = v_cep,
    entrega_endereco = v_endereco,
    entrega_numero = v_numero,
    entrega_complemento = v_complemento,
    entrega_bairro = v_bairro,
    entrega_cidade = v_cidade,
    entrega_estado = v_estado,
    observacoes = COALESCE(NULLIF(trim(COALESCE(p_observacoes, '')), ''), observacoes)
  WHERE id = p_pedido_id;

  INSERT INTO public.pedidos_historico_status (
    pedido_id, status_anterior, status_novo, justificativa, alterado_por
  ) VALUES (
    p_pedido_id, v_pedido.status, v_pedido.status, 'Pedido ajustado pela gerência', auth.uid()
  );

  RETURN jsonb_build_object(
    'id', p_pedido_id,
    'subtotal', v_subtotal,
    'taxa_entrega', v_taxa_entrega,
    'valor_total', v_valor_total
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_editar_pedido(uuid, jsonb, text, text, numeric, jsonb, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_editar_pedido(uuid, jsonb, text, text, numeric, jsonb, text) TO authenticated;

-- ----------------------------------------------------------------------------
-- 7. HABILITAR SUPABASE REALTIME NA TABELA pedidos
-- ----------------------------------------------------------------------------
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.pedidos;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
