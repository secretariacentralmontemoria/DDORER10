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
| E2 | **FH:** a lista de routers de destino ignorava os agregadores usados em planeamentos PMP-FO. | **Corrigido** |
| E3 | **GPON:** o filtro «OLT» usava só a tabela registada. | **Corrigido** |
| E4 | Registar, editar ou eliminar router/OLT exige a palavra-passe de administrador; um planeador sem essa palavra-passe nunca consegue «guardar» o router. É uma decisão de controlo, por isso **não foi alterada**: a pesquisa agora mostra os nomes mesmo sem registo. | Decisão sua |
| E5 | O ficheiro depende de Google Fonts (ligação externa); sem Internet cai na fonte do sistema. | Recomendação (Fase 3) |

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
| 1 | Corrigir erros e validar funcionalidades existentes | Crítica | **Iniciada:** E1–E3 corrigidos, 59 ecrãs verificados, testes automáticos |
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

## 6. Decisões que preciso de si antes da Fase 2
1. Onde pode correr um servidor (SharePoint não serve; precisa de uma máquina ou serviço com Node e PostgreSQL)?
2. Quem pode registar routers e OLT: manter a palavra-passe de administrador ou permitir ao planeador?
3. Formato do número de planeamento e regra de duplicados (cliente + site + serviço?).
4. Prazos por tipo de planeamento (dias).
