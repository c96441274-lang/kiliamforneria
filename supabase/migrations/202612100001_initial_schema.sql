-- ============================================================================
-- KILIAM FORNERIA — MIGRATION INICIAL (ETAPA 2 — SENAI)
-- Projeto: Sistema Web para Pizzaria
-- Responsável: Davi Kiliam de Almeida
-- Banco: PostgreSQL (Supabase)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. FUNÇÃO AUXILIAR DE DATA DE ATUALIZAÇÃO
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.atualizar_data_atualizacao()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.data_atualizacao = now();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2. TABELA: clientes (vinculada a auth.users)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.clientes (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL CHECK (char_length(trim(nome)) >= 2),
  telefone text NOT NULL CHECK (char_length(regexp_replace(telefone, '\D', '', 'g')) >= 10),
  cep text NOT NULL CHECK (char_length(regexp_replace(cep, '\D', '', 'g')) = 8),
  endereco text NOT NULL CHECK (char_length(trim(endereco)) >= 2),
  numero text NOT NULL CHECK (char_length(trim(numero)) >= 1),
  complemento text,
  bairro text NOT NULL CHECK (char_length(trim(bairro)) >= 2),
  cidade text NOT NULL CHECK (char_length(trim(cidade)) >= 2),
  estado char(2) NOT NULL CHECK (estado ~ '^[A-Z]{2}$'),
  data_cadastro timestamptz NOT NULL DEFAULT now(),
  data_atualizacao timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_clientes_atualizado
  BEFORE UPDATE ON public.clientes
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_data_atualizacao();

-- ----------------------------------------------------------------------------
-- 3. TABELA: pizzas (catálogo oficial)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pizzas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL UNIQUE CHECK (char_length(trim(nome)) >= 2),
  descricao text NOT NULL CHECK (char_length(trim(descricao)) >= 5),
  ingredientes text NOT NULL CHECK (char_length(trim(ingredientes)) >= 3),
  preco numeric(10, 2) NOT NULL CHECK (preco > 0),
  imagem_url text NOT NULL CHECK (char_length(trim(imagem_url)) >= 1),
  categoria text NOT NULL CHECK (
    categoria IN (
      'Pizzas Clássicas',
      'Especiais da Forneria',
      'Pizzas Doces',
      'Bebidas e Acompanhamentos'
    )
  ),
  destaque boolean NOT NULL DEFAULT false,
  disponibilidade boolean NOT NULL DEFAULT true,
  data_criacao timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pizzas_categoria_disp
  ON public.pizzas (categoria, disponibilidade);

CREATE INDEX IF NOT EXISTS idx_pizzas_destaque_disp
  ON public.pizzas (destaque, disponibilidade);

-- ----------------------------------------------------------------------------
-- 4. TABELA: pedidos
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.pedidos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_pedido bigint GENERATED ALWAYS AS IDENTITY (START WITH 1001) UNIQUE,
  cliente_id uuid NOT NULL REFERENCES public.clientes(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'Recebido' CHECK (
    status IN ('Recebido', 'Em preparo', 'Saiu para entrega', 'Entregue', 'Cancelado')
  ),
  modalidade_entrega text NOT NULL DEFAULT 'Entrega' CHECK (
    modalidade_entrega IN ('Entrega', 'Retirada')
  ),
  forma_pagamento text NOT NULL DEFAULT 'PIX na entrega' CHECK (
    forma_pagamento IN ('PIX na entrega', 'Cartão na entrega', 'Dinheiro')
  ),
  troco_para numeric(10, 2),
  subtotal numeric(10, 2) NOT NULL CHECK (subtotal >= 0),
  taxa_entrega numeric(10, 2) NOT NULL DEFAULT 0 CHECK (taxa_entrega >= 0),
  valor_total numeric(10, 2) NOT NULL CHECK (valor_total >= 0),
  entrega_cep text,
  entrega_endereco text,
  entrega_numero text,
  entrega_complemento text,
  entrega_bairro text,
  entrega_cidade text,
  entrega_estado char(2),
  observacoes text,
  data_criacao timestamptz NOT NULL DEFAULT now(),
  data_atualizacao timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT chk_troco_valido CHECK (troco_para IS NULL OR troco_para >= valor_total)
);

CREATE INDEX IF NOT EXISTS idx_pedidos_cliente_data
  ON public.pedidos (cliente_id, data_criacao DESC);

CREATE INDEX IF NOT EXISTS idx_pedidos_status
  ON public.pedidos (status);

CREATE TRIGGER trg_pedidos_atualizado
  BEFORE UPDATE ON public.pedidos
  FOR EACH ROW
  EXECUTE FUNCTION public.atualizar_data_atualizacao();

-- ----------------------------------------------------------------------------
-- 5. TABELA: itens_pedido
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.itens_pedido (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id uuid NOT NULL REFERENCES public.pedidos(id) ON DELETE CASCADE,
  pizza_id uuid NOT NULL REFERENCES public.pizzas(id) ON DELETE RESTRICT,
  nome_pizza text NOT NULL,
  tamanho text NOT NULL DEFAULT 'Grande (8 fatias)' CHECK (
    tamanho IN ('Média (6 fatias)', 'Grande (8 fatias)', 'Único')
  ),
  borda text NOT NULL DEFAULT 'Tradicional' CHECK (
    borda IN ('Tradicional', 'Catupiry', 'Cheddar', 'Não aplicável')
  ),
  observacao_item text,
  quantidade integer NOT NULL CHECK (quantidade > 0 AND quantidade <= 50),
  preco_unitario numeric(10, 2) NOT NULL CHECK (preco_unitario > 0),
  subtotal_item numeric(10, 2) NOT NULL CHECK (subtotal_item > 0)
);

CREATE INDEX IF NOT EXISTS idx_itens_pedido_pedido_id
  ON public.itens_pedido (pedido_id);

CREATE INDEX IF NOT EXISTS idx_itens_pedido_pizza_id
  ON public.itens_pedido (pizza_id);

-- ----------------------------------------------------------------------------
-- 6. TABELA: administradores (estrutura preparada para etapas futuras)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.administradores (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL CHECK (char_length(trim(nome)) >= 2),
  email text NOT NULL UNIQUE,
  situacao text NOT NULL DEFAULT 'ativo' CHECK (situacao IN ('ativo', 'inativo')),
  data_criacao timestamptz NOT NULL DEFAULT now()
);

-- ----------------------------------------------------------------------------
-- 7. TRIGGER DE CRIAÇÃO AUTOMÁTICA DO PERFIL DE CLIENTE NO SIGNUP
-- Garante persistência em public.clientes mesmo quando confirmação de e-mail
-- está habilitada (session = null logo após signUp).
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_cliente_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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
      id,
      nome,
      telefone,
      cep,
      endereco,
      numero,
      complemento,
      bairro,
      cidade,
      estado
    )
    VALUES (
      NEW.id,
      trim(v_meta->>'nome'),
      trim(v_meta->>'telefone'),
      regexp_replace(v_meta->>'cep', '\D', '', 'g'),
      trim(v_meta->>'endereco'),
      trim(v_meta->>'numero'),
      NULLIF(trim(COALESCE(v_meta->>'complemento', '')), ''),
      trim(v_meta->>'bairro'),
      trim(v_meta->>'cidade'),
      v_estado
    )
    ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created_cliente ON auth.users;
CREATE TRIGGER on_auth_user_created_cliente
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_cliente_user();

-- ----------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) E POLÍTICAS DE ACESSO
-- ----------------------------------------------------------------------------
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pizzas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itens_pedido ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.administradores ENABLE ROW LEVEL SECURITY;

-- PIZZAS: visitantes e clientes consultam somente pizzas disponíveis
DROP POLICY IF EXISTS "Publico consulta pizzas disponiveis" ON public.pizzas;
CREATE POLICY "Publico consulta pizzas disponiveis"
  ON public.pizzas
  FOR SELECT
  TO anon, authenticated
  USING (disponibilidade = true);

-- CLIENTES: usuário autenticado lê, insere e altera apenas os próprios dados
DROP POLICY IF EXISTS "Cliente consulta proprio perfil" ON public.clientes;
CREATE POLICY "Cliente consulta proprio perfil"
  ON public.clientes
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Cliente insere proprio perfil" ON public.clientes;
CREATE POLICY "Cliente insere proprio perfil"
  ON public.clientes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Cliente atualiza proprio perfil" ON public.clientes;
CREATE POLICY "Cliente atualiza proprio perfil"
  ON public.clientes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- PEDIDOS: cliente lê somente os próprios pedidos; inserção/alteração direta bloqueadas
DROP POLICY IF EXISTS "Cliente consulta proprios pedidos" ON public.pedidos;
CREATE POLICY "Cliente consulta proprios pedidos"
  ON public.pedidos
  FOR SELECT
  TO authenticated
  USING (auth.uid() = cliente_id);

-- ITENS_PEDIDO: cliente lê somente itens pertencentes aos seus pedidos
DROP POLICY IF EXISTS "Cliente consulta itens dos proprios pedidos" ON public.itens_pedido;
CREATE POLICY "Cliente consulta itens dos proprios pedidos"
  ON public.itens_pedido
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.pedidos p
      WHERE p.id = itens_pedido.pedido_id
        AND p.cliente_id = auth.uid()
    )
  );

-- ADMINISTRADORES: inacessível ao público e sem cadastro/escrita por clientes
REVOKE ALL ON TABLE public.administradores FROM anon;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.administradores FROM authenticated;

DROP POLICY IF EXISTS "Admin le apenas proprio registro" ON public.administradores;
CREATE POLICY "Admin le apenas proprio registro"
  ON public.administradores
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 9. FUNÇÃO RPC TRANSACIONAL PARA FINALIZAÇÃO DE PEDIDOS
-- Calcula todos os preços exclusivamente no banco a partir de public.pizzas.
-- ----------------------------------------------------------------------------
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
SET search_path = public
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

  IF p_forma_pagamento NOT IN ('PIX na entrega', 'Cartão na entrega', 'Dinheiro') THEN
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

  -- Cria cabeçalho do pedido dentro da transação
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

  -- Processa cada item buscando o preço real no banco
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
