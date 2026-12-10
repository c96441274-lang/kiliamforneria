# Matriz de Rastreabilidade — KILIAM Forneria

**Projeto Acadêmico:** Sistema Web para Pizzaria — SENAI (Curso Técnico em Desenvolvimento de Sistemas)  
**Etapa:** 1 — Concepção, Documentação e Identidade Visual  
**Responsável pelo Projeto:** Davi Kiliam de Almeida  
**Marca:** KILIAM Forneria (*"Seu momento tem sabor."*)  
**Versão do Documento:** 1.0  

> **Objetivo da Matriz:** Garantir a rastreabilidade bidirecional entre os objetivos do projeto, os Requisitos Funcionais (`RF`), os Requisitos Não Funcionais (`RNF`), as Regras de Negócio (`RN`) definidos em [`02-documento-de-visao-e-requisitos.md`](./02-documento-de-visao-e-requisitos.md) e as Histórias de Usuário (`HU`) especificadas em [`03-product-backlog.md`](./03-product-backlog.md), distribuídas pelos quatro períodos do roteiro SENAI.

---

## 1. Rastreabilidade: Requisitos Funcionais (RF) → Histórias de Usuário (HU)

| ID RF | Requisito Funcional | Histórias Associadas | Período Previsto | Prioridade | Cobertura |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **RF01** | Exibição da Landing Page Institucional | `HU01`, `HU03` | 1º Período | Alta / Média | 100% |
| **RF02** | Cadastro de Cliente | `HU04` | 2º Período | Alta | 100% |
| **RF03** | Autenticação de Cliente (Login e Logout) | `HU05` | 2º Período | Alta | 100% |
| **RF04** | Recuperação de Senha e Edição de Perfil | `HU14` | 4º Período *(Futuro)* | Média | 100% |
| **RF05** | Visualização do Cardápio por Categorias | `HU02` | 1º Período | Alta | 100% |
| **RF06** | Busca e Filtragem no Cardápio | `HU06` | 2º Período | Média | 100% |
| **RF07** | Detalhamento e Seleção de Produto | `HU07` | 2º Período | Alta | 100% |
| **RF08** | Adição de Itens ao Carrinho | `HU07`, `HU08` | 2º Período | Alta | 100% |
| **RF09** | Gerenciamento do Carrinho de Compras | `HU08` | 2º Período | Alta | 100% |
| **RF10** | Cálculo Automático de Valores | `HU08` | 2º Período | Alta | 100% |
| **RF11** | Escolha da Modalidade de Recebimento | `HU09` | 3º Período *(Futuro)* | Alta | 100% |
| **RF12** | Seleção da Forma de Pagamento | `HU10` | 3º Período *(Futuro)* | Alta | 100% |
| **RF13** | Revisão e Confirmação do Pedido (Checkout) | `HU11` | 3º Período *(Futuro)* | Alta | 100% |
| **RF14** | Registro e Protocolo do Pedido | `HU11` | 3º Período *(Futuro)* | Alta | 100% |
| **RF15** | Acompanhamento de Status do Pedido | `HU12` | 3º Período *(Futuro)* | Alta | 100% |
| **RF16** | Consulta ao Histórico de Pedidos | `HU13` | 3º Período *(Futuro)* | Média | 100% |
| **RF17** | Detalhamento e Repetição de Pedido Anterior | `HU15` | 4º Período *(Futuro)* | Baixa | 100% |

---

## 2. Rastreabilidade: Requisitos Não Funcionais (RNF) → Histórias e Artefatos

| ID RNF | Categoria | Requisito Não Funcional | Histórias Impactadas | Referência / Verificação |
| :---: | :--- | :--- | :--- | :--- |
| **RNF01** | Responsividade | Adaptação fluida a smartphones (`360px`), tablets e desktops | `HU01`, `HU02`, `HU13`, `HU16` | Inspeção em viewports padrão |
| **RNF02** | Identidade Visual | Conformidade com paleta HEX, tipografia e logotipos oficiais | `HU01`, `HU02`, `HU16` | [`01-guia-de-marca.md`](./01-guia-de-marca.md) |
| **RNF03** | Desempenho | Carregamento ágil e atualização local do carrinho `< 500ms` | `HU01`, `HU06`, `HU08` | Medição no navegador / DevTools |
| **RNF04** | Segurança | Cifragem de senhas (*hash*) e proteção de credenciais | `HU04`, `HU05`, `HU14` | Auditoria de armazenamento e API |
| **RNF05** | Usabilidade | Fluxo intuitivo com feedbacks claros de ação e erro | `HU03`, `HU06`, `HU07`, `HU08`, `HU09`, `HU12`, `HU15` | Teste de fluxo ponta a ponta |
| **RNF06** | Acessibilidade | Contraste mínimo `4.5:1`, semântica HTML5, `label` e `alt` | `HU01`, `HU02`, `HU16` | Checklist WCAG 2.1 A/AA |
| **RNF07** | Compatibilidade | Funcionamento nos principais navegadores modernos | `HU16` | Testes em Chrome, Edge, Firefox, Safari |
| **RNF08** | Integridade | Validação sintática e semântica de formulários | `HU04`, `HU05`, `HU09`, `HU10`, `HU11`, `HU14` | Testes de entrada válida/inválida |
| **RNF09** | Manutenibilidade | Arquitetura modular e versionamento em Git | `HU16` | Revisão estrutural do código nas etapas seguintes |
| **RNF10** | Privacidade | Coleta mínima de dados e aviso de privacidade no cadastro | `HU04`, `HU14` | Presença de termo demonstrativo no cadastro |

---

## 3. Rastreabilidade: Regras de Negócio (RN) → RF e Histórias (HU)

| ID RN | Regra de Negócio | Requisitos Relacionados | Histórias que Aplicam a Regra |
| :---: | :--- | :--- | :--- |
| **RN01** | Unicidade de e-mail no cadastro | `RF02` | `HU04` |
| **RN02** | Política mínima de senha (8+ caracteres, letra e número) | `RF02`, `RF04` | `HU04`, `HU14` |
| **RN03** | Autenticação obrigatória para checkout, acompanhamento e histórico | `RF03`, `RF11`, `RF13`, `RF16` | `HU05`, `HU09`, `HU11`, `HU13` |
| **RN04** | Bloqueio de checkout com carrinho vazio (`0` itens) | `RF09`, `RF13` | `HU08`, `HU11` |
| **RN05** | Composição de preço por tamanho, borda e quantidade | `RF07`, `RF10` | `HU07`, `HU08` |
| **RN06** | Aplicação da taxa de entrega apenas na modalidade Entrega | `RF11` | `HU09` |
| **RN07** | Bloqueio de inclusão de produtos indisponíveis | `RF05`, `RF07`, `RF17` | `HU02`, `HU07`, `HU15` |
| **RN08** | Validação de troco para pagamento em dinheiro (`>= total`) | `RF12` | `HU10` |
| **RN09** | Imutabilidade do pedido após confirmação e protocolo | `RF14` | `HU11` |
| **RN10** | Progressão lógica de status conforme modalidade (Entrega/Retirada) | `RF15` | `HU12` |

---

## 4. Rastreabilidade Reversa: Histórias de Usuário (HU) → Requisitos e Período

| ID HU | História de Usuário (Título) | Prioridade | Período SENAI | RFs | RNFs | RNs |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| **HU01** | Visualização da Landing Page Institucional | Alta | 1º Período | `RF01` | `RNF01`, `RNF02`, `RNF03`, `RNF06` | — |
| **HU02** | Visualização do Cardápio por Categorias | Alta | 1º Período | `RF05` | `RNF01`, `RNF02`, `RNF06` | `RN07` |
| **HU03** | Exibição de Informações Comerciais e Horários | Média | 1º Período | `RF01` | `RNF05` | — |
| **HU04** | Cadastro de Novo Cliente | Alta | 2º Período | `RF02` | `RNF04`, `RNF08`, `RNF10` | `RN01`, `RN02` |
| **HU05** | Autenticação de Cliente (Login e Logout) | Alta | 2º Período | `RF03` | `RNF04`, `RNF08` | `RN03` |
| **HU06** | Busca e Filtragem de Produtos no Cardápio | Média | 2º Período | `RF06` | `RNF03`, `RNF05` | — |
| **HU07** | Seleção e Personalização de Produtos | Alta | 2º Período | `RF07`, `RF08` | `RNF05` | `RN05`, `RN07` |
| **HU08** | Gerenciamento do Carrinho e Cálculo de Totais | Alta | 2º Período | `RF08`, `RF09`, `RF10` | `RNF03`, `RNF05` | `RN04`, `RN05` |
| **HU09** | Escolha de Modalidade (Entrega/Retirada) e Endereço | Alta | 3º Período *(Futuro)* | `RF11` | `RNF05`, `RNF08` | `RN03`, `RN06` |
| **HU10** | Seleção da Forma de Pagamento no Checkout | Alta | 3º Período *(Futuro)* | `RF12` | `RNF08` | `RN08` |
| **HU11** | Revisão, Confirmação e Geração do Pedido | Alta | 3º Período *(Futuro)* | `RF13`, `RF14` | `RNF08` | `RN03`, `RN04`, `RN09` |
| **HU12** | Acompanhamento de Status do Pedido em Andamento | Alta | 3º Período *(Futuro)* | `RF15` | `RNF05` | `RN10` |
| **HU13** | Consulta ao Histórico de Pedidos | Média | 3º Período *(Futuro)* | `RF16` | `RNF01` | `RN03` |
| **HU14** | Edição de Perfil, Endereços e Recuperação de Senha | Média | 4º Período *(Futuro)* | `RF04` | `RNF04`, `RNF08`, `RNF10` | `RN02` |
| **HU15** | Detalhamento de Pedido Antigo e Recompra Rápida | Baixa | 4º Período *(Futuro)* | `RF17` | `RNF05` | `RN07` |
| **HU16** | Validação Global de Responsividade, Acessibilidade e Compatibilidade | Média | 4º Período *(Futuro)* | — | `RNF01`, `RNF02`, `RNF06`, `RNF07`, `RNF09` | — |

---

## 5. Resumo de Validação e Consistência (Checklist da Etapa 1)

| Verificação | Resultado | Observação |
| :--- | :---: | :--- |
| Todos os Requisitos Funcionais (`RF01`–`RF17`) possuem ao menos uma História (`HU`)? | **Aprovado** | `17/17` RFs rastreados no Product Backlog. |
| Todos os Requisitos Não Funcionais (`RNF01`–`RNF10`) estão vinculados a histórias e critérios? | **Aprovado** | `10/10` RNFs rastreados e verificáveis. |
| Todas as Regras de Negócio (`RN01`–`RN10`) estão refletidas nos critérios de aceitação? | **Aprovado** | `10/10` RNs vinculadas às respectivas HUs. |
| Todas as Histórias de Usuário (`HU01`–`HU16`) possuem prioridade, período e critérios objetivos? | **Aprovado** | `16/16` histórias padronizadas e priorizadas. |
| Escopo respeita a Etapa 1 sem painel administrativo completo ou implementação antecipada? | **Aprovado** | Nenhum código do sistema web criado nesta etapa; escopo limitado à concepção, branding e documentação. |
