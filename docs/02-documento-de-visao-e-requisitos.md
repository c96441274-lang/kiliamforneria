# Documento de Visão e Requisitos — KILIAM Forneria

**Projeto Acadêmico:** Sistema Web para Pizzaria — SENAI (Curso Técnico em Desenvolvimento de Sistemas)  
**Etapa:** 1 — Concepção, Documentação e Identidade Visual  
**Responsável pelo Projeto:** Davi Kiliam de Almeida  
**Marca:** KILIAM Forneria (*"Seu momento tem sabor."*)  
**Versão do Documento:** 1.0  

> **Nota de Escopo:** Este documento especifica a visão, o escopo e os requisitos do sistema web voltado ao cliente da **KILIAM Forneria**, conforme o roteiro da Etapa 1 do projeto SENAI. Nenhum código de aplicação é produzido nesta fase, e dados de funcionamento ou cardápio citados como exemplo são meramente demonstrativos.

---

## 1. Apresentação do Projeto

O projeto **KILIAM Forneria** tem como finalidade planejar, especificar e estruturar um sistema web completo para uma pizzaria contemporânea de perfil artesanal, permitindo que clientes conheçam a marca, consultem o cardápio digital, personalizem seus pedidos, gerenciem o carrinho de compras, concluam pedidos para entrega ou retirada e acompanhem o andamento e o histórico de suas solicitações.

Por tratar-se de um projeto integrador do curso Técnico em Desenvolvimento de Sistemas do SENAI, o desenvolvimento é organizado de forma incremental em quatro períodos letivos. Esta primeira etapa consolida a identidade visual e toda a base documental de engenharia de requisitos para orientar com precisão as etapas seguintes de construção do front-end, back-end e integração final.

---

## 2. Problema que o Sistema Pretende Resolver

Estabelecimentos gastronômicos que operam exclusivamente por atendimento telefônico ou aplicativos de mensagens manuais enfrentam gargalos recorrentes que prejudicam tanto a experiência do consumidor quanto a organização do pedido:

1. **Cardápios estáticos ou desatualizados:** arquivos em PDF ou imagens dificultam a leitura em dispositivos móveis, não filtram sabores e não refletem rapidamente alterações de disponibilidade.
2. **Erros de comunicação na personalização:** escolhas de tamanho, tipo de borda, observações (*"sem cebola"*, *"bem assada"*) e endereços digitados livremente geram falhas de entendimento e retrabalho.
3. **Falta de transparência no valor final e na entrega:** o cliente nem sempre visualiza de imediato o valor consolidado com taxa de entrega ou a diferença entre entrega e retirada no balcão.
4. **Ausência de acompanhamento estruturado:** após confirmar o pedido manualmente, o consumidor fica sem visibilidade clara sobre o estágio atual (em preparo, no forno ou em rota), sobrecarregando o atendimento com perguntas repetitivas.
5. **Dependência exclusiva de plataformas terceiras:** marketplaces cobram taxas elevadas por pedido e limitam a construção de identidade própria e relacionamento direto com o cliente.

O sistema web da **KILIAM Forneria** resolve esses pontos ao oferecer um canal digital próprio, responsivo, alinhado à identidade da marca e estruturado do primeiro contato até o acompanhamento pós-pedido.

---

## 3. Objetivos

### 3.1 Objetivo Geral
Especificar e projetar um sistema web próprio para a pizzaria artesanal **KILIAM Forneria**, oferecendo ao cliente uma jornada digital intuitiva, segura e visualmente consistente para consulta de cardápio, realização de pedidos e acompanhamento de status.

### 3.2 Objetivos Específicos
- Apresentar a marca, o posicionamento artesanal e as informações comerciais da forneria por meio de uma Landing Page clara e atrativa.
- Disponibilizar um cardápio digital categorizado, pesquisável e responsivo, com detalhamento de ingredientes e opções de personalização.
- Permitir o gerenciamento completo do carrinho de compras com cálculo automático de subtotais, adicionais, taxa de entrega e total geral.
- Viabilizar o cadastro e a autenticação segura de clientes para finalização de pedidos (entrega em domicílio ou retirada no balcão).
- Oferecer acompanhamento de status do pedido em andamento e consulta ao histórico de pedidos anteriores do cliente.
- Garantir alinhamento rigoroso entre requisitos funcionais, não funcionais, regras de negócio e o Product Backlog ao longo dos quatro períodos do projeto SENAI.

---

## 4. Público-Alvo

O sistema é direcionado a consumidores habituados a realizar pedidos de alimentação pela internet, especialmente via smartphone e navegador desktop:

- **Jovens adultos e adultos (22 a 48 anos):** que valorizam pizzas artesanais, boa apresentação visual e praticidade na escolha e fechamento do pedido.
- **Famílias e grupos de amigos:** que realizam pedidos recorrentes nos fins de semana ou em ocasiões especiais e necessitam de transparência nos preços, observações claras por item e previsão de entrega.
- **Clientes recorrentes:** que desejam manter seus endereços salvos, consultar pedidos anteriores e repetir escolhas favoritas rapidamente.

*(O detalhamento das personas demonstrativas encontra-se no documento [`01-guia-de-marca.md`](./01-guia-de-marca.md)).*

---

## 5. Escopo e Limitações

### 5.1 Dentro do Escopo (Sistema Voltado ao Cliente)
- **Landing Page institucional:** apresentação da KILIAM Forneria, slogan, proposta artesanal, destaques do cardápio e informações demonstrativas de funcionamento e localização.
- **Gestão de Conta do Cliente:** cadastro, login, logout, edição básica de dados/endereços e solicitação de recuperação de senha.
- **Cardápio Digital:** listagem por categorias, busca por nome/ingrediente, visualização de detalhes e seleção de variações (tamanho, borda e observações).
- **Carrinho de Compras:** adição, alteração de quantidade, remoção de itens, limpeza e cálculo automático de valores.
- **Finalização de Pedido (Checkout):** escolha entre entrega ou retirada, seleção de endereço, escolha da forma de pagamento prevista para recebimento/simulação, resumo e geração de código de protocolo.
- **Acompanhamento e Histórico:** exibição do estágio atual do pedido em andamento e listagem de pedidos anteriores do cliente autenticado.

### 5.2 Limitações e Itens Fora do Escopo
Conforme as diretrizes desta etapa do roteiro SENAI, **não fazem parte deste documento nem do escopo atual**:
- **Painel Administrativo Completo (Backoffice / ERP):** gestão de funcionários, controle financeiro, fluxo de caixa, controle de estoque de insumos, cadastro administrativo de entregadores ou relatórios gerenciais avançados. *(Funcionalidades administrativas completas pertencem exclusivamente a expansões ou etapas posteriores não previstas nesta especificação).*
- **Processamento Financeiro Real / Gateways Bancários:** integração com adquirentes de cartão de crédito online, conciliação bancária automática ou emissão de Nota Fiscal Eletrônica (NF-e/NFC-e). O pagamento no checkout representa a seleção da modalidade pelo cliente para pagamento na entrega/retirada ou fluxo simulado acadêmico.
- **Aplicativos Nativos (Android/iOS):** o projeto contempla exclusivamente uma aplicação web responsiva acessível por navegador.
- **Dados Reais de Estabelecimento:** endereços, telefones, horários, preços e sabores apresentados durante o projeto são fictícios e demonstrativos.

---

## 6. Atores Envolvidos

| Ator | Descrição | Principais Interações |
| :--- | :--- | :--- |
| **Visitante** | Usuário não autenticado que acessa o site pela primeira vez ou sem iniciar sessão. | Visualizar Landing Page, consultar cardápio, buscar/filtrar produtos, montar carrinho e iniciar cadastro ou login. |
| **Cliente Autenticado** | Usuário com conta cadastrada e sessão ativa no sistema. | Todas as ações do Visitante, além de gerenciar seus dados e endereços, finalizar pedidos, acompanhar status em andamento e consultar histórico. |
| **Sistema (Aplicação Web)** | Plataforma web da KILIAM Forneria responsável pelo processamento das regras. | Validar formulários e regras de negócio, calcular totais, proteger credenciais, gerar código único de pedido e disponibilizar o status atualizado. |

---

## 7. Requisitos Funcionais (RF)

| ID | Título | Descrição | Ator Principal |
| :--- | :--- | :--- | :--- |
| **RF01** | Exibição da Landing Page Institucional | O sistema deve exibir uma página inicial com a identidade visual da KILIAM Forneria, slogan (*"Seu momento tem sabor."*), proposta artesanal, destaques do cardápio, informações demonstrativas de funcionamento e atalho direto para o cardápio. | Visitante / Cliente |
| **RF02** | Cadastro de Cliente | O sistema deve permitir que um visitante crie uma conta informando nome completo, e-mail, telefone/WhatsApp, endereço principal de entrega e senha de acesso. | Visitante |
| **RF03** | Autenticação de Cliente (Login e Logout) | O sistema deve permitir que o cliente cadastrado realize login mediante e-mail e senha válidos e encerre sua sessão (logout) de forma segura. | Visitante / Cliente |
| **RF04** | Recuperação de Senha e Edição de Perfil | O sistema deve permitir ao cliente autenticado visualizar e atualizar seus dados cadastrais e endereços de entrega, bem como solicitar redefinição de senha em caso de esquecimento. | Cliente Autenticado |
| **RF05** | Visualização do Cardápio por Categorias | O sistema deve apresentar o cardápio dividido em categorias (ex.: Pizzas Clássicas, Especiais da Forneria, Pizzas Doces, Bebidas e Acompanhamentos), exibindo imagem ilustrativa, nome, descrição dos ingredientes e preço base. | Visitante / Cliente |
| **RF06** | Busca e Filtragem no Cardápio | O sistema deve permitir filtrar os itens do cardápio por categoria e realizar busca textual pelo nome do produto ou por ingrediente. | Visitante / Cliente |
| **RF07** | Detalhamento e Seleção de Produto | O sistema deve exibir os detalhes do item selecionado, permitindo escolher variações aplicáveis (tamanho, tipo de borda) e inserir observações específicas antes de adicioná-lo. | Visitante / Cliente |
| **RF08** | Adição de Itens ao Carrinho | O sistema deve permitir adicionar produtos configurados ao carrinho de compras, mantendo os itens armazenados durante a navegação na sessão. | Visitante / Cliente |
| **RF09** | Gerenciamento do Carrinho de Compras | O sistema deve permitir visualizar os itens do carrinho, alterar a quantidade de cada item, remover itens individualmente ou esvaziar o carrinho. | Visitante / Cliente |
| **RF10** | Cálculo Automático de Valores | O sistema deve calcular automaticamente o valor unitário ajustado (com tamanho e adicionais), o subtotal por item, a taxa de entrega aplicável e o valor total do pedido. | Sistema |
| **RF11** | Escolha da Modalidade de Recebimento | O sistema deve permitir ao cliente autenticado selecionar, no checkout, entre **Entrega em Domicílio** (escolhendo ou informando endereço válido) ou **Retirada no Balcão**. | Cliente Autenticado |
| **RF12** | Seleção da Forma de Pagamento | O sistema deve permitir ao cliente selecionar a forma de pagamento desejada (ex.: PIX na entrega/simulado, Cartão na entrega ou Dinheiro, com campo para informar troco). | Cliente Autenticado |
| **RF13** | Revisão e Confirmação do Pedido (Checkout) | O sistema deve exibir um resumo completo do pedido (itens, quantidades, observações, modalidade/endereço, pagamento e total) e exigir confirmação explícita para finalização. | Cliente Autenticado |
| **RF14** | Registro e Protocolo do Pedido | Ao confirmar o checkout, o sistema deve registrar o pedido, gerar um código identificador único (protocolo) e exibir a tela de confirmação com previsão estimada de preparo/entrega. | Sistema |
| **RF15** | Acompanhamento de Status do Pedido | O sistema deve permitir ao cliente autenticado visualizar o estágio atual de seu pedido em andamento (`Recebido`, `Em Preparo`, `No Forno`, `Saiu para Entrega` ou `Pronto para Retirada`, `Concluído`). | Cliente Autenticado |
| **RF16** | Consulta ao Histórico de Pedidos | O sistema deve exibir ao cliente autenticado uma lista cronológica de seus pedidos anteriores, contendo número do protocolo, data/hora, resumo dos itens, valor total e status final. | Cliente Autenticado |
| **RF17** | Detalhamento e Repetição de Pedido Anterior | O sistema deve permitir visualizar todos os detalhes de um pedido do histórico e oferecer a opção **"Pedir novamente"**, recarregando os itens disponíveis no carrinho atual. | Cliente Autenticado |

---

## 8. Requisitos Não Funcionais (RNF)

| ID | Categoria | Descrição | Critério de Verificação |
| :--- | :--- | :--- | :--- |
| **RNF01** | Responsividade | A interface web deve adaptar-se de forma fluida a smartphones (a partir de `360px` de largura), tablets e desktops. | Nenhuma tela principal deve apresentar quebra de layout ou barra de rolagem horizontal em `360px`, `768px` e `1280px`. |
| **RNF02** | Identidade Visual | Todas as telas devem respeitar rigorosamente a paleta de cores, tipografia, logotipo e normas descritas no Guia de Marca (`01-guia-de-marca.md`). | Inspeção visual confirmando uso dos códigos HEX oficiais e hierarquia tipográfica definida. |
| **RNF03** | Desempenho | As páginas públicas devem carregar rapidamente e as interações locais de filtro e carrinho devem ocorrer sem travamentos perceptíveis. | Carregamento inicial das páginas públicas em até `3s` em banda larga padrão e atualização do carrinho em menos de `500ms`. |
| **RNF04** | Segurança de Credenciais | Senhas de clientes devem ser armazenadas exclusivamente em formato cifrado (*hash* seguro, como bcrypt ou Argon2) e trafegadas via HTTPS em ambiente publicado. | Verificação de que nenhuma senha é salva ou retornada em texto plano pela aplicação. |
| **RNF05** | Usabilidade | O fluxo de escolha até o checkout deve ser intuitivo, com feedback visual imediato para ações (ex.: item adicionado ao carrinho) e mensagens de erro claras. | Usuário conclui o fluxo de seleção ao resumo do pedido sem ambiguidade nos rótulos ou ações. |
| **RNF06** | Acessibilidade | A interface deve observar boas práticas de acessibilidade (WCAG 2.1 níveis A/AA), incluindo contraste adequado, HTML semântico, rótulos em formulários e textos alternativos. | Contraste mínimo de `4.5:1` em textos normais, presença de `<label>` associado e atributo `alt` nas imagens de produtos. |
| **RNF07** | Compatibilidade | O sistema deve operar corretamente nas versões estáveis atuais dos principais navegadores modernos. | Validação funcional nos navegadores Google Chrome, Mozilla Firefox, Microsoft Edge e Safari. |
| **RNF08** | Integridade e Validação | Todos os campos de entrada (cadastro, login, endereço, observações e checkout) devem passar por validação sintática e semântica no front-end e no back-end. | Tentativas de envio de campos obrigatórios vazios ou formatos inválidos devem ser bloqueadas com aviso específico. |
| **RNF09** | Manutenibilidade | O código-fonte produzido nas etapas seguintes deve manter separação clara de responsabilidades, padronização de nomenclatura e versionamento em repositório Git. | Estrutura modular de pastas e histórico de commits organizados por funcionalidade/período. |
| **RNF10** | Privacidade de Dados | O sistema deve coletar apenas os dados necessários ao atendimento do pedido e exibir aviso demonstrativo de privacidade e uso de dados no cadastro (alinhado aos princípios da LGPD). | Presença de aceite/informação de privacidade no formulário de cadastro e ausência de campos excessivos sem finalidade. |

---

## 9. Regras de Negócio (RN)

| ID | Título | Descrição |
| :--- | :--- | :--- |
| **RN01** | Unicidade de E-mail | Não é permitido realizar mais de um cadastro utilizando o mesmo endereço de e-mail. Caso o e-mail já exista, o sistema deve orientar o usuário a fazer login ou recuperar a senha. |
| **RN02** | Política Mínima de Senha | Toda senha cadastrada deve possuir no mínimo `8` caracteres, contendo pelo menos uma letra e um número. |
| **RN03** | Autenticação Obrigatória no Checkout e Histórico | Visitantes não autenticados podem explorar a Landing Page, o cardápio e montar o carrinho; porém, a finalização do pedido (checkout), o acompanhamento e o acesso ao histórico exigem login ativo. |
| **RN04** | Bloqueio de Checkout com Carrinho Vazio | O sistema não deve permitir iniciar ou confirmar a finalização de um pedido enquanto o carrinho estiver vazio (`0` itens). |
| **RN05** | Composição de Preço por Tamanho e Adicionais | O preço unitário de cada pizza resulta do valor base correspondente ao tamanho selecionado somado ao valor adicional da borda (quando recheada), sendo esse valor multiplicado pela quantidade escolhida. |
| **RN06** | Aplicação da Taxa de Entrega | A taxa de entrega fixa demonstrativa é cobrada exclusivamente para pedidos na modalidade **Entrega em Domicílio**; pedidos na modalidade **Retirada no Balcão** possuem taxa igual a `R$ 0,00`. |
| **RN07** | Disponibilidade de Produtos | Produtos marcados como indisponíveis no cardápio não podem ser adicionados ao carrinho e, caso estejam presentes em um pedido antigo acionado por **"Pedir novamente"**, devem ser sinalizados ao cliente sem inclusão automática. |
| **RN08** | Validação de Troco para Dinheiro | Ao selecionar pagamento em **Dinheiro**, o cliente deve informar se precisa de troco; caso precise, o valor informado para troco deve ser obrigatoriamente igual ou superior ao valor total do pedido. |
| **RN09** | Imutabilidade do Pedido Confirmado | Após a confirmação do pedido e emissão do protocolo, os itens, valores e endereço registrados não podem ser editados pelo cliente através da tela de acompanhamento. |
| **RN10** | Progressão Coerente de Status | O acompanhamento do pedido deve respeitar a sequência lógica de estados (`Recebido` → `Em Preparo` → `No Forno` → `Saiu para Entrega` ou `Pronto para Retirada` → `Concluído`), exibindo a etapa coerente com a modalidade selecionada no checkout. |
