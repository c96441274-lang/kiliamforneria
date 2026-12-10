-- ============================================================================
-- KILIAM FORNERIA — SEED DEMONSTRATIVO DO CARDÁPIO (ETAPA 2 — SENAI)
-- Todos os itens e valores abaixo são demonstrativos e coerentes com a marca.
-- ============================================================================

INSERT INTO public.pizzas (
  nome,
  descricao,
  ingredientes,
  preco,
  imagem_url,
  categoria,
  destaque,
  disponibilidade
)
VALUES
  (
    'Margherita D''Oro',
    'Massa artesanal de fermentação lenta (48h) com borda alveolada, equilíbrio perfeito entre acidez do tomate italiano e frescor do manjericão.',
    'Molho de tomate pelati italiano, mozzarella fior di latte, tomate cereja assado, folhas de manjericão fresco e azeite extravirgem',
    58.00,
    '/images/pizzas/margherita-doro.jpg',
    'Especiais da Forneria',
    true,
    true
  ),
  (
    'Diavola da Pedra',
    'Assada diretamente na pedra refratária para crocância marcante, unindo salame italiano artesanal e toque sutil de mel picante.',
    'Molho de tomate pelati, mozzarella fior di latte, salame italiano artesanal, cebola roxa caramelizada, pimenta calabresa e fio de mel silvestre',
    66.00,
    '/images/pizzas/diavola-pedra.svg',
    'Especiais da Forneria',
    true,
    true
  ),
  (
    'Burrata & Parma',
    'Combinação contemporânea servida com burrata cremosa finalizada após o forno e lâminas delicadas de presunto cru.',
    'Molho de tomate pelati, mozzarella fresca, presunto tipo Parma, burrata artesanal cremosa, rúcula baby e raspas de limão siciliano',
    74.00,
    '/images/pizzas/burrata-parma.svg',
    'Especiais da Forneria',
    true,
    true
  ),
  (
    'Calabresa da Casa',
    'Clássico brasileiro elevado com calabresa artesanal levemente defumada e cebolas douradas no calor do forno.',
    'Molho de tomate da casa, mozzarella derretida, calabresa artesanal fatiada, cebola roxa em rodelas, azeitonas pretas e orégano fresco',
    54.00,
    '/images/pizzas/calabresa-casa.jpg',
    'Pizzas Clássicas',
    false,
    true
  ),
  (
    'Quattro Formaggi Artesanal',
    'Seleção harmônica de quatro queijos nobres com textura cremosa e gratinado dourado uniforme.',
    'Mozzarella fior di latte, gorgonzola dolce, provolone defumado, parmesão maturado 12 meses e toque de noz-moscada',
    62.00,
    '/images/pizzas/quattro-formaggi.jpg',
    'Pizzas Clássicas',
    false,
    true
  ),
  (
    'Portuguesa do Forno',
    'Receita tradicional executada com leveza na massa, presunto cozido nobre e ovos assados no ponto exato.',
    'Molho de tomate pelati, mozzarella, presunto cozido nobre, ovos cozidos, cebola roxa, pimentão assado, ervilha fresca e azeitonas pretas',
    57.00,
    '/images/pizzas/portuguesa-forno.svg',
    'Pizzas Clássicas',
    false,
    true
  ),
  (
    'Frango & Catupiry Rústico',
    'Frango desfiado temperado com ervas frescas e cobertura generosa de requeijão cremoso autêntico.',
    'Molho de tomate pelati, mozzarella, peito de frango desfiado temperado com alho e ervas, requeijão cremoso e salsinha fresca',
    59.00,
    '/images/pizzas/frango-catupiry.svg',
    'Pizzas Clássicas',
    false,
    true
  ),
  (
    'Truffa & Cogumelos',
    'Cogumelos salteados na manteiga de ervas sobre base cremosa, finalizados com aroma sutil de trufa negra.',
    'Mozzarella fior di latte, mix de cogumelos Paris e shimeji salteados, creme de ricota fresca, tomilho e azeite trufado',
    68.00,
    '/images/pizzas/truffa-cogumelos.jpg',
    'Especiais da Forneria',
    false,
    false
  ),
  (
    'Brigadeiro Belga & Avelã',
    'Sobremesa artesanal assada em massa fina e crocante com chocolate meio amargo e lâminas tostadas.',
    'Creme de chocolate belga meio amargo 54%, lascas de chocolate ao leite, avelãs tostadas trituradas e flor de sal',
    52.00,
    '/images/pizzas/brigadeiro-avela.jpg',
    'Pizzas Doces',
    false,
    true
  ),
  (
    'Banana Caramelizada & Canela',
    'Massa leve coberta com bananas assadas, doce de leite artesanal e açúcar mascavo caramelizado.',
    'Mozzarella suave, banana nanica fatiada, doce de leite cremoso, açúcar mascavo caramelizado e canela em pó',
    49.00,
    '/images/pizzas/banana-canela.jpg',
    'Pizzas Doces',
    false,
    true
  ),
  (
    'Soda Italiana de Limão Siciliano (350ml)',
    'Bebida artesanal refrescante preparada com xarope cítrico natural e água com gás.',
    'Água gaseificada, redução de limão siciliano, ramo de alecrim fresco e gelo',
    14.00,
    '/images/pizzas/soda-siciliano.svg',
    'Bebidas e Acompanhamentos',
    false,
    true
  ),
  (
    'Corniccione com Azeite de Ervas',
    'Tiras crocantes da nossa massa de 48h assadas na pedra, acompanhadas de dip de tomate rústico e azeite aromatizado.',
    'Massa artesanal de fermentação lenta, alecrim fresco, flor de sal, azeite extravirgem e molho pelati temperado',
    24.00,
    '/images/pizzas/corniccione-ervas.svg',
    'Bebidas e Acompanhamentos',
    false,
    true
  )
ON CONFLICT (nome) DO UPDATE SET
  descricao = EXCLUDED.descricao,
  ingredientes = EXCLUDED.ingredientes,
  preco = EXCLUDED.preco,
  imagem_url = EXCLUDED.imagem_url,
  categoria = EXCLUDED.categoria,
  destaque = EXCLUDED.destaque,
  disponibilidade = EXCLUDED.disponibilidade;
