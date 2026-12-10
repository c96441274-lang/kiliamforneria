# Product Backlog — KILIAM Forneria

**Projeto Acadêmico:** Sistema Web para Pizzaria — SENAI (Curso Técnico em Desenvolvimento de Sistemas)  
**Etapa:** 1 — Concepção, Documentação e Identidade Visual  
**Responsável pelo Projeto:** Davi Kiliam de Almeida  
**Marca:** KILIAM Forneria (*"Seu momento tem sabor."*)  
**Versão do Documento:** 1.0  

> **Nota de Planejamento:** Este Product Backlog reúne todas as histórias de usuário do sistema voltado ao cliente, priorizadas conforme valor de negócio e dependência técnica. O documento também organiza as entregas de acordo com os **quatro períodos do roteiro SENAI**, destacando claramente o escopo do **1º e 2º períodos** e o que ficará planejado para as **etapas futuras (3º e 4º períodos)**.

---

## 1. Visão Geral por Período do Projeto SENAI

| Período | Foco da Etapa | Histórias Associadas | Status na Etapa Atual |
| :--- | :--- | :--- | :--- |
| **1º Período** | Concepção, Identidade Visual, Arquitetura da Landing Page e Base do Cardápio | `HU01`, `HU02`, `HU03` | Planejamento documental concluído na Etapa 1; base estrutural para primeira entrega visual. |
| **2º Período** | Interatividade Front-end, Cadastro, Autenticação, Filtros, Seleção de Produtos e Carrinho | `HU04`, `HU05`, `HU06`, `HU07`, `HU08` | Planejado para implementação na sequência imediata (2º período). |
| **3º Período *(Etapa Futura)*** | Persistência, Checkout, Finalização de Pedidos, Acompanhamento de Status e Histórico | `HU09`, `HU10`, `HU11`, `HU12`, `HU13` | Planejado para etapas futuras (back-end e integração de pedidos). |
| **4º Período *(Etapa Futura)*** | Edição de Perfil, Recuperação de Senha, Recompra Rápida e Consolidação de Qualidade | `HU14`, `HU15`, `HU16` | Planejado para etapas futuras (refinamento, testes finais e entrega completa). |

---

## 2. Resumo do Backlog Ordenado por Prioridade

| Ordem | ID | História (Resumo) | Módulo | Prioridade | Período SENAI |
| :---: | :---: | :--- | :--- | :---: | :--- |
| 1 | **HU01** | Visualização da Landing Page institucional | Landing Page | **Alta** | 1º Período |
| 2 | **HU02** | Visualização do cardápio por categorias | Cardápio | **Alta** | 1º Período |
| 3 | **HU04** | Cadastro de novo cliente | Cadastro | **Alta** | 2º Período |
| 4 | **HU05** | Autenticação de cliente (Login e Logout) | Login / Sessão | **Alta** | 2º Período |
| 5 | **HU07** | Seleção e personalização de produtos | Seleção de Produtos | **Alta** | 2º Período |
| 6 | **HU08** | Gerenciamento do carrinho e cálculo de totais | Carrinho | **Alta** | 2º Período |
| 7 | **HU09** | Escolha de modalidade (entrega/retirada) e endereço | Finalização (Checkout) | **Alta** | 3º Período *(Futuro)* |
| 8 | **HU10** | Seleção da forma de pagamento no checkout | Finalização (Checkout) | **Alta** | 3º Período *(Futuro)* |
| 9 | **HU11** | Revisão, confirmação e geração do pedido | Finalização (Checkout) | **Alta** | 3º Período *(Futuro)* |
| 10 | **HU12** | Acompanhamento de status do pedido em andamento | Acompanhamento | **Alta** | 3º Período *(Futuro)* |
| 11 | **HU03** | Exibição de informações comerciais e horários | Landing Page | **Média** | 1º Período |
| 12 | **HU06** | Busca e filtragem de sabores no cardápio | Cardápio | **Média** | 2º Período |
| 13 | **HU13** | Consulta ao histórico de pedidos | Histórico | **Média** | 3º Período *(Futuro)* |
| 14 | **HU14** | Edição de perfil, endereços e recuperação de senha | Conta do Cliente | **Média** | 4º Período *(Futuro)* |
| 15 | **HU16** | Validação de responsividade, acessibilidade e navegadores | Qualidade Global | **Média** | 4º Período *(Futuro)* |
| 16 | **HU15** | Detalhamento de pedido antigo e recompra rápida | Histórico | **Baixa** | 4º Período *(Futuro)* |

---

## 3. Detalhamento das Histórias de Usuário por Período

### 3.1 Histórias do 1º Período — Landing Page e Base do Cardápio

#### **HU01 — Visualização da Landing Page Institucional**
- **Prioridade:** Alta
- **Período:** 1º Período
- **Requisitos Relacionados:** `RF01`, `RNF01`, `RNF02`, `RNF03`, `RNF06`
- **História:**  
  > **Como** visitante, **quero** visualizar uma página inicial apresentando a proposta artesanal, o logotipo e os destaques da KILIAM Forneria, **para** conhecer a marca e acessar rapidamente o cardápio.
- **Critérios de Aceitação:**
  1. A página exibe o logotipo oficial da KILIAM Forneria, o slogan *"Seu momento tem sabor."* e uma seção principal (*Hero*) com botão de chamada para ação direcionando ao cardápio.
  2. A paleta de cores (`#B83B24`, `#1F1B18`, `#FAF6F0`, `#D49A3A`) e a hierarquia tipográfica definidas no Guia de Marca são aplicadas em toda a página.
  3. A seção de destaques apresenta ao menos três produtos ilustrativos da forneria com nome, descrição resumida e valor demonstrativo.
  4. O layout adapta-se corretamente a telas móveis (`360px`) e desktops (`1280px`) sem rolagem horizontal.

#### **HU02 — Visualização do Cardápio por Categorias**
- **Prioridade:** Alta
- **Período:** 1º Período
- **Requisitos Relacionados:** `RF05`, `RNF01`, `RNF02`, `RNF06`, `RN07`
- **História:**  
  > **Como** visitante ou cliente, **quero** visualizar o cardápio organizado por categorias com fotos, ingredientes e preços, **para** comparar opções e escolher o que desejo pedir.
- **Critérios de Aceitação:**
  1. O cardápio apresenta categorias claramente identificadas (ex.: *Pizzas Clássicas*, *Especiais da Forneria*, *Pizzas Doces*, *Bebidas e Acompanhamentos*).
  2. Cada item exibido mostra imagem com texto alternativo (`alt`), nome do produto, lista de ingredientes/descrição e preço base formatado em Reais (`R$`).
  3. Itens marcados como indisponíveis aparecem identificados visualmente como *"Indisponível"* e não permitem ação de compra (`RN07`).
  4. A navegação entre categorias funciona sem recarregamento completo da página ou por rolagem clara até a seção correspondente.

#### **HU03 — Exibição de Informações Comerciais e Horários**
- **Prioridade:** Média
- **Período:** 1º Período
- **Requisitos Relacionados:** `RF01`, `RNF05`
- **História:**  
  > **Como** visitante, **quero** consultar na página inicial o horário de funcionamento, endereço demonstrativo e canais de atendimento da forneria, **para** saber quando posso realizar pedidos ou retirar no balcão.
- **Critérios de Aceitação:**
  1. A Landing Page ou seu rodapé exibe dias e horários de funcionamento, endereço e telefone/WhatsApp identificados claramente como dados demonstrativos.
  2. O menu de navegação oferece links diretos para *Início*, *Cardápio*, *Entrar/Cadastrar* e *Carrinho*.
  3. Um botão ou atalho visível permite abrir diretamente a seção ou página do cardápio a partir da página inicial.

---

### 3.2 Histórias do 2º Período — Cadastro, Login, Seleção de Produtos e Carrinho

#### **HU04 — Cadastro de Novo Cliente**
- **Prioridade:** Alta
- **Período:** 2º Período
- **Requisitos Relacionados:** `RF02`, `RNF04`, `RNF08`, `RNF10`, `RN01`, `RN02`
- **História:**  
  > **Como** visitante, **quero** criar minha conta informando dados pessoais, endereço principal e senha, **para** estar habilitado a finalizar pedidos e acompanhar minhas solicitações.
- **Critérios de Aceitação:**
  1. O formulário solicita nome completo, e-mail válido, telefone/WhatsApp, endereço de entrega (CEP, logradouro, número, bairro e complemento opcional), senha e confirmação de senha, com rótulos (`<label>`) associados.
  2. O sistema impede o envio caso campos obrigatórios estejam vazios, o e-mail tenha formato inválido ou as senhas não coincidam (`RNF08`).
  3. O sistema exige senha com no mínimo `8` caracteres, contendo pelo menos uma letra e um número (`RN02`).
  4. Tentativas de cadastro com e-mail já existente exibem mensagem clara informando a duplicidade (`RN01`).
  5. O formulário apresenta aviso de privacidade de dados (`RNF10`) e a senha nunca é armazenada em texto plano (`RNF04`).

#### **HU05 — Autenticação de Cliente (Login e Logout)**
- **Prioridade:** Alta
- **Período:** 2º Período
- **Requisitos Relacionados:** `RF03`, `RNF04`, `RNF08`, `RN03`
- **História:**  
  > **Como** cliente cadastrado, **quero** acessar minha conta com e-mail e senha e sair quando desejar, **para** proteger meus dados e utilizar funcionalidades exclusivas de pedido e histórico.
- **Critérios de Aceitação:**
  1. O formulário de login exige preenchimento de e-mail e senha válidos.
  2. Credenciais inválidas retornam mensagem de erro genérica e segura (ex.: *"E-mail ou senha incorretos"*), sem revelar qual campo falhou.
  3. Após login bem-sucedido, a barra de navegação passa a exibir o nome/perfil do cliente autenticado e a opção de *Sair (Logout)*.
  4. Ao acionar *Sair*, a sessão do usuário é encerrada e rotas protegidas (checkout, acompanhamento e histórico) deixam de ser acessíveis até novo login (`RN03`).

#### **HU06 — Busca e Filtragem de Produtos no Cardápio**
- **Prioridade:** Média
- **Período:** 2º Período
- **Requisitos Relacionados:** `RF06`, `RNF03`, `RNF05`
- **História:**  
  > **Como** visitante ou cliente, **quero** pesquisar produtos por nome ou ingrediente e filtrar por categoria, **para** localizar rapidamente o sabor que desejo pedir.
- **Critérios de Aceitação:**
  1. O campo de busca filtra a listagem de produtos conforme o termo digitado (correspondendo ao nome da pizza ou a ingredientes da descrição), ignorando diferenças entre maiúsculas e minúsculas.
  2. A seleção de um filtro de categoria exibe exclusivamente os produtos pertencentes àquela categoria, com opção de voltar para *"Todos"*.
  3. Caso nenhum item corresponda à pesquisa, o sistema exibe mensagem informativa amigável com botão para limpar filtros.
  4. A filtragem responde em menos de `500ms` sem perda do conteúdo atual do carrinho.

#### **HU07 — Seleção e Personalização de Produtos**
- **Prioridade:** Alta
- **Período:** 2º Período
- **Requisitos Relacionados:** `RF07`, `RF08`, `RNF05`, `RN05`, `RN07`
- **História:**  
  > **Como** visitante ou cliente, **quero** escolher o tamanho, o tipo de borda e adicionar observações antes de incluir um produto no carrinho, **para** receber a pizza exatamente conforme minha preferência.
- **Critérios de Aceitação:**
  1. Ao selecionar um produto disponível no cardápio, o sistema abre a visualização de detalhes com imagem, descrição completa e opções aplicáveis.
  2. Para pizzas, o usuário deve selecionar o tamanho (ex.: *Média — 6 fatias* ou *Grande — 8 fatias*) e o tipo de borda (ex.: *Tradicional* ou opções *Recheadas* com valor adicional exibido).
  3. O valor unitário exibido atualiza-se automaticamente conforme o tamanho e a borda selecionados (`RN05`).
  4. Um campo opcional permite informar observações (limite sugerido de `200` caracteres, com contador ou validação de tamanho).
  5. Ao confirmar *"Adicionar ao carrinho"*, o item configurado é incluído no carrinho e um feedback visual confirma a adição.

#### **HU08 — Gerenciamento do Carrinho de Compras e Cálculo de Totais**
- **Prioridade:** Alta
- **Período:** 2º Período
- **Requisitos Relacionados:** `RF08`, `RF09`, `RF10`, `RNF03`, `RNF05`, `RN04`, `RN05`
- **História:**  
  > **Como** visitante ou cliente, **quero** visualizar meu carrinho, ajustar quantidades, excluir itens e conferir o cálculo dos valores, **para** controlar meu pedido antes de ir para a finalização.
- **Critérios de Aceitação:**
  1. O ícone do carrinho no cabeçalho exibe um contador atualizado com a quantidade total de itens adicionados.
  2. Dentro do carrinho, cada item lista nome, tamanho/borda selecionados, observação (se houver), preço unitário, controles de incremento (`+`) e decremento (`-`), botão de remoção e subtotal do item.
  3. Alterar a quantidade ou remover um item recalcula imediatamente (em menos de `500ms`) o subtotal dos itens e o total exibido.
  4. Quando o carrinho está vazio (`0` itens), é exibida mensagem informativa com atalho para o cardápio, e o botão de prosseguir para o checkout permanece desabilitado ou bloqueado (`RN04`).

---

### 3.3 Histórias das Etapas Futuras — 3º Período (Checkout, Pedidos e Histórico)

#### **HU09 — Escolha de Modalidade (Entrega ou Retirada) e Endereço**
- **Prioridade:** Alta
- **Período:** 3º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RF11`, `RNF05`, `RNF08`, `RN03`, `RN06`
- **História:**  
  > **Como** cliente autenticado, **quero** selecionar no checkout entre entrega em domicílio ou retirada no balcão e definir o endereço quando aplicável, **para** escolher como receber meu pedido e visualizar a taxa de entrega correta.
- **Critérios de Aceitação:**
  1. Caso um visitante não autenticado tente iniciar o checkout, o sistema redireciona para a tela de login/cadastro e, após autenticar, permite retomar o carrinho (`RN03`).
  2. O checkout oferece duas opções excludentes: **Entrega em Domicílio** e **Retirada no Balcão**.
  3. Ao selecionar *Entrega em Domicílio*, o sistema exibe o endereço cadastrado do cliente (permitindo selecionar ou informar endereço completo válido) e soma a taxa fixa demonstrativa de entrega ao total (`RN06`).
  4. Ao selecionar *Retirada no Balcão*, o sistema exibe o endereço demonstrativo da forneria e define a taxa de entrega como `R$ 0,00` (`RN06`).

#### **HU10 — Seleção da Forma de Pagamento no Checkout**
- **Prioridade:** Alta
- **Período:** 3º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RF12`, `RNF08`, `RN08`
- **História:**  
  > **Como** cliente autenticado, **quero** escolher a forma de pagamento durante a finalização e informar troco quando pagar em dinheiro, **para** agilizar a conferência no momento da entrega ou retirada.
- **Critérios de Aceitação:**
  1. O checkout disponibiliza seleção obrigatória entre as modalidades previstas (ex.: *PIX na entrega/simulado*, *Cartão de Crédito/Débito na entrega* e *Dinheiro*).
  2. Ao selecionar *Dinheiro*, surge a pergunta *"Precisa de troco?"* com campo numérico habilitado quando selecionado *"Sim"* (`RN08`).
  3. Caso o valor informado para troco seja menor que o total do pedido, o sistema bloqueia o avanço e exibe mensagem explicativa (`RN08`).

#### **HU11 — Revisão, Confirmação e Geração do Pedido**
- **Prioridade:** Alta
- **Período:** 3º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RF13`, `RF14`, `RNF08`, `RN03`, `RN04`, `RN09`
- **História:**  
  > **Como** cliente autenticado, **quero** revisar todos os dados do pedido e confirmá-lo para receber um código de protocolo, **para** ter certeza de que meu pedido foi registrado corretamente pela forneria.
- **Critérios de Aceitação:**
  1. Antes da confirmação final, a tela exibe resumo integral: lista de itens com personalizações, modalidade (entrega/retirada), endereço (se entrega), forma de pagamento (e troco, se houver), subtotal, taxa de entrega e total geral.
  2. Não é possível confirmar caso o carrinho esteja vazio (`RN04`) ou falte modalidade/pagamento.
  3. Após confirmar, o pedido é persistido com status inicial `Recebido`, o carrinho atual é limpo e o sistema exibe página de confirmação com código de protocolo único e estimativa de tempo demonstrativa.
  4. Após gerado, o pedido não permite edição direta de itens ou endereço pelo cliente (`RN09`).

#### **HU12 — Acompanhamento de Status do Pedido em Andamento**
- **Prioridade:** Alta
- **Período:** 3º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RF15`, `RNF05`, `RN10`
- **História:**  
  > **Como** cliente autenticado, **quero** acompanhar visualmente a etapa atual de preparo e entrega do meu pedido ativo, **para** saber quando minha pizza está no forno ou a caminho.
- **Critérios de Aceitação:**
  1. A tela de acompanhamento exibe o número do protocolo, horário do pedido, resumo dos itens e uma linha do tempo visual das etapas.
  2. Para pedidos de entrega, a sequência exibida é: `Recebido` → `Em Preparo` → `No Forno` → `Saiu para Entrega` → `Concluído` (`RN10`).
  3. Para pedidos de retirada, o quarto estágio exibido é `Pronto para Retirada` no lugar de `Saiu para Entrega` (`RN10`).
  4. A etapa atual é destacada visualmente conforme as cores da marca, mantendo clareza de leitura em dispositivos móveis.

#### **HU13 — Consulta ao Histórico de Pedidos**
- **Prioridade:** Média
- **Período:** 3º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RF16`, `RNF01`, `RN03`
- **História:**  
  > **Como** cliente autenticado, **quero** consultar a lista dos meus pedidos anteriores com data, itens e valor total, **para** acompanhar meu histórico de consumo na forneria.
- **Critérios de Aceitação:**
  1. Apenas clientes autenticados podem acessar a página de *Meus Pedidos* (`RN03`), exibindo exclusivamente os pedidos vinculados à sua própria conta.
  2. Os pedidos são listados em ordem cronológica decrescente (do mais recente para o mais antigo).
  3. Cada registro exibe código do protocolo, data e hora, modalidade (entrega/retirada), valor total e status atual ou final.
  4. Caso o cliente ainda não possua pedidos realizados, é exibida mensagem informativa com botão para acessar o cardápio.

---

### 3.4 Histórias das Etapas Futuras — 4º Período (Consolidação, Perfil e Qualidade)

#### **HU14 — Edição de Perfil, Endereços e Recuperação de Senha**
- **Prioridade:** Média
- **Período:** 4º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RF04`, `RNF04`, `RNF08`, `RNF10`, `RN02`
- **História:**  
  > **Como** cliente autenticado, **quero** atualizar meus dados de contato, editar ou cadastrar endereços e redefinir minha senha caso a esqueça, **para** manter minha conta atualizada e recuperar acesso quando necessário.
- **Critérios de Aceitação:**
  1. Na área *Minha Conta*, o cliente pode editar nome, telefone e gerenciar endereço(s) de entrega com validação de campos obrigatórios (`RNF08`).
  2. O sistema oferece fluxo *"Esqueci minha senha"* na tela de login, permitindo solicitar redefinição via e-mail cadastrado (ou fluxo simulado acadêmico documentado) sem expor dados sensíveis.
  3. Alterações de senha respeitam a política mínima (`RN02`) e armazenam apenas o novo *hash* seguro (`RNF04`).

#### **HU15 — Detalhamento de Pedido Antigo e Recompra Rápida**
- **Prioridade:** Baixa
- **Período:** 4º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RF17`, `RNF05`, `RN07`
- **História:**  
  > **Como** cliente autenticado, **quero** abrir os detalhes de um pedido anterior e clicar em *"Pedir novamente"*, **para** preencher meu carrinho com meus sabores favoritos sem precisar configurá-los um a um.
- **Critérios de Aceitação:**
  1. Ao selecionar um pedido no histórico, o sistema exibe todos os itens, tamanhos, bordas, observações, endereço/modalidade e valores cobrados na ocasião.
  2. O botão *"Pedir novamente"* verifica a disponibilidade vigente de cada item no cardápio (`RN07`).
  3. Itens disponíveis são adicionados ao carrinho atual com os preços vigentes; caso algum item esteja indisponível, o sistema informa explicitamente quais itens não puderam ser incluídos.

#### **HU16 — Validação Global de Responsividade, Acessibilidade e Compatibilidade**
- **Prioridade:** Média
- **Período:** 4º Período *(Etapa Futura)*
- **Requisitos Relacionados:** `RNF01`, `RNF02`, `RNF06`, `RNF07`, `RNF09`
- **História:**  
  > **Como** usuário da aplicação em diferentes dispositivos, **quero** navegar por todas as telas com layout adaptado, bom contraste e comportamento consistente entre navegadores, **para** realizar pedidos com conforto tanto no celular quanto no computador.
- **Critérios de Aceitação:**
  1. Todas as telas (Landing Page, Cardápio, Cadastro, Login, Carrinho, Checkout, Acompanhamento e Histórico) passam por inspeção responsiva em `360px`, `768px` e `1280px` sem quebras visuais (`RNF01`).
  2. Todos os formulários possuem `<label>` associado, foco visível de teclado e contraste mínimo `4.5:1` nos textos principais (`RNF06`).
  3. Fluxo completo validado nos navegadores Chrome, Edge e Firefox (e Safari quando disponível) sem erros no console (`RNF07`).
  4. Repositório organizado conforme arquitetura definida e documentação atualizada (`RNF09`).
