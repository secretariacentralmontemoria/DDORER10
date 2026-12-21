# DPDORE — Auditoria da V10 «Reparada» e plano de evolução

Base: `DPDORE_Sistema_Gestao_Operacional_V10_Reparada.html` (ficheiro único, 3,3 MB, ~13 300 linhas de JavaScript).
Método: leitura do código + execução automática (59 ecrãs) + teste do fluxo PMP-FO. Nada abaixo foi testado em equipamento real nem com os vossos dados.

## 1. O que funciona (verificado)
| Área | Evidência |
|---|---|
| Arranque | Sem erros de página; sintaxe do script válida |
| Navegação | 22 abas e 59 ecrãs (abas + sub-abas) apresentam-se sem erro |
| Permissões por aba | Existem (ver, editar) e bloqueio após 5 tentativas de entrada falhadas |
| Histórico e reversão | Cada gravação regista quem, quando, valor anterior e novo; reversão pelo administrador |
| Lixeira | Eliminar envia para a lixeira |
| Cópias e sincronização | Cópias no navegador (IndexedDB), pasta partilhada com fusão a três vias entre postos |
| Validação de planeamentos | Avisos e erros por célula (VLAN repetida na mesma OLT, padrões de nome, campos obrigatórios) |
| Exportação | Excel e PowerPoint gerados no navegador |

## 2. Erros encontrados
| # | Erro | Estado |
|---|---|---|
| E1 | **PMP-FO:** os campos «Nome da OLT» (A27) e «Router do agregador» (A39) só ofereciam os nomes registados na tabela Routers/OLT. Os nomes já usados noutros planeamentos não apareciam, e a lista nativa não permitia pesquisa por site, província ou IP. | **Corrigido na V10.1** |
| E2 | **FH (PMP-FH):** o router do site era uma lista simples que ignorava os agregadores usados noutros planeamentos. | **Corrigido na V10.2** (pesquisa avançada) |
| E3 | **GPON, registo de OLT e Viabilidade:** o filtro «OLT», o «Router agregador» do registo de OLT e o «Site / OLT de ligação» usavam listas parciais. | **Corrigido na V10.2** |
| E4 | Registar router/OLT exigia a palavra-passe de administrador, pelo que um planeador nunca conseguia «guardar» o router. | **Corrigido na V10.2** conforme a sua decisão: o utilizador com permissão de edição em Planeamento acrescenta; **editar e eliminar** continuam só para o administrador |
| E5 | O ficheiro depende de Google Fonts (ligação externa); sem Internet cai na fonte do sistema. | Recomendação (Fase 3) |


## 2b. Verificação completa do sistema (V10.2)
Executada por `npm test` (33 verificações, todas a passar):
- Arranque sem erros e 59 ecrãs (22 abas + sub-abas) abertos sem erro.
- **Pesquisa de routers/OLT em todos os tipos de planeamento:** PMP-FO (OLT e agregador), P2P-FO (agregador), PMP-FH (router do site), P2P-FH (agregador).
- 290 botões com ação: **nenhum sem função** (o sistema ignora em silêncio um botão sem função, por isso foi verificado um a um).
- Sem identificadores (`id`) duplicados e todos os campos com nome acessível nos 59 ecrãs.
- Cálculo de endereços IP: rede, broadcast, hosts utilizáveis, pertença, sobreposição, intervalos privados, validação.
- Exemplos dos 4 tipos de planeamento validam sem erros (exceto a dependência da tabela de VRF, ver abaixo).
- A base de dados serializa e restaura.

**Observações (não alteradas, a decidir):**
1. O validador de IP aceita zeros à esquerda (`01.2.3.4`); alguns equipamentos interpretam-nos como octal. Recomenda-se rejeitar ou normalizar, mas isso pode afectar dados importados.
2. O exemplo do PMP-FH aponta para uma família («CLIENTEB») e acusa erro quando a tabela de VRF está vazia; com a tabela preenchida deixa de acusar. Não é falha do código, mas o exemplo depende de dados.
3. Limites do teste: foi feito num navegador simulado, sem gráficos reais, sem exportação Excel/PowerPoint e sem cópias em IndexedDB; estes pontos precisam de teste manual em Chrome/Edge.

## 3. O que está incompleto
| Pedido | Situação |
|---|---|
| Numeração automática dos planeamentos | Não existe |
| Identificação de pedidos duplicados | Só avisa IDs repetidos em registos; não compara cliente, site e serviço entre planeamentos |
| Distribuição de actividades por técnico | Existe reatribuição em Survey; falta carga por técnico e visão para o planeamento |
| Controlo de prazos e actividades atrasadas | Existem alertas em alguns módulos; planeamentos não têm prazo nem estado «atrasado» |
| Previsto vs. realizado no planeamento | Só na execução financeira por PO |
| Associação planeamento ↔ Survey, viabilidade, constrangimento | Parcial (Viabilidade gera planeamento); sem ligação cruzada por ID |
| Histórico completo de alterações | Existe, mas limitado e local (ver 4) |
| Relatórios diário, semanal, mensal, de planeamentos, Surveys, constrangimentos | Existem exportações por aba; não existe relatório diário/executivo consolidado |
| Relatório de produtividade, relatório executivo | Não existem |
| Testes automáticos | Não existiam (criados: `tests/run.js`) |

## 4. O que necessita de reformulação
| Pedido | Porquê |
|---|---|
| Dados separados do código | Os dados iniciais vão dentro do HTML (`DPDORE_SEED`) e a aplicação é um único ficheiro de 3,3 MB |
| Módulos separados | Um único `<script>` de ~13 300 linhas; difícil de testar e rever |
| Autenticação segura com Argon2id | As palavras-passe são guardadas como SHA-256 no navegador. **Argon2id e sessões seguras exigem um serviço de autenticação (servidor)**; uma app só de navegador não consegue proteger-se de quem tem acesso ao ficheiro |
| Operações críticas protegidas | A «elevação» de administrador é verificada no cliente; só um servidor a impõe de facto |
| Auditoria resistente a alterações | `DB.audit` é uma lista local cortada a 800 entradas e editável por quem tem acesso aos dados; é preciso registo só de acrescentar, com encadeamento de hashes, no servidor |
| Cópias automáticas e recuperação testada | Há cópias e fusão; falta agendamento no servidor e teste de restauro automático |
| Estrutura de dados normalizada | Há listas JSON por módulo com nomes repetidos (agregador, OLT, site, router em texto livre); deve passar a tabelas com chaves |
| Git | Não havia repositório; incluído `.gitignore` e estrutura para iniciar |

## 5. Plano de evolução recomendado
| Fase | Intervenção | Prioridade | Estado |
|---|---|---|---|
| 1 | Corrigir erros e validar funcionalidades existentes | Crítica | **Concluída na V10.2** (E1–E4 corrigidos, verificação completa, testes automáticos) |
| 2 | Reforçar segurança, armazenamento e cópias | Crítica | Desenho abaixo; exige servidor |
| 3 | Navegação, formulários e interface | Alta | Parcial (pesquisa avançada); fontes locais pendentes |
| 4 | Integrar planeamento, Survey, stock e constrangimentos | Alta | Por fazer (depende da Fase 2: chaves e IDs) |
| 5 | Indicadores e relatórios executivos | Alta | Por fazer |
| 6 | Histórico anual e auditoria | Alta | Por fazer (depende do servidor) |
| 7 | Automatizações e análise inteligente | Média | Por fazer |
| 8 | Arquitectura multiutilizador | Alta | Por fazer |

### Arquitectura alvo (Fases 2, 6 e 8)
- **Serviço**: Node.js + API REST; **PostgreSQL**; autenticação com **Argon2id**, sessões em cookie `HttpOnly`/`Secure`, expiração e revogação; perfis por função (administrador, planeador, técnico, leitor) verificados no servidor.
- **Auditoria**: tabela só de acrescentar; cada linha guarda o hash da anterior (cadeia); sem permissão de UPDATE/DELETE para a aplicação.
- **Cópias**: `pg_dump` agendado, retenção diária/semanal/mensal, e um **teste de restauro** automático numa base temporária, com relatório.
- **Dados normalizados** (núcleo): `utilizador`, `perfil`, `site`, `router`, `olt`, `cliente`, `planeamento` (número sequencial `PLN-AAAA-NNNN`, chaves para cliente, site, router, OLT, técnico, prazo, estado), `planeamento_evento` (histórico), `survey`, `viabilidade`, `constrangimento`, `ligacao` (relaciona planeamento com survey/viabilidade/constrangimento), `auditoria`.
- A aplicação actual passa a cliente desse serviço, por módulos (`planeamento`, `survey`, `stock`, `relatorios`…), com os dados fora do código.

## 6. Decisões tomadas e pendentes
- **Decidido:** utilizador acrescenta routers/OLT; administrador edita, elimina e tem privilégios adicionais (feito na V10.2).
- **Decidido:** prazo de planeamento de 48 horas úteis, ajustável pelo administrador; alertas com formato profissional (a implementar na V10.3).
- **A confirmar:** servidor. A resposta «sim, serve» pode significar que há uma máquina com Node e PostgreSQL, ou que o SharePoint serviria. O SharePoint guarda ficheiros e listas, mas não executa Argon2id nem sessões; preciso de saber qual é a infraestrutura exacta.
- **A decidir:** formato do número de planeamento (proposta: `PLN-AAAA-NNNN`) e regra de duplicados (proposta: mesmo cliente + site + serviço em planeamentos abertos).
