# DPDORE — Sistema de Gestão Operacional

Aplicação web de ficheiro único (`index.html`), sem servidor: planeamento de redes IP, Surveys, viabilidades, cobertura e indicadores. Os dados ficam no navegador de cada utilizador.

> **Esta versão não contém dados reais** (sem clientes, contactos, coordenadas nem equipas). Os exemplos são fictícios.

## Utilização
- Online: o endereço do GitHub Pages do repositório (ver `docs/PUBLICAR_NO_GITHUB.md`).
- Local: abrir `index.html` no Chrome ou Edge.
- Contas iniciais: `admin`, `planeamento` e `survey`. A palavra-passe de origem tem de ser alterada no primeiro acesso.

## Novidades da V10.2
- Pesquisa avançada de routers e OLT em todos os planeamentos (PMP-FO, P2P-FO, PMP-FH, P2P-FH), no registo de OLT e na Viabilidade.
- Utilizadores com permissão de edição em Planeamento acrescentam routers/OLT; editar e eliminar só o administrador.

## Testes
```
npm install
npm test
```
Verifica privacidade (sem dados pessoais), arranque, 59 ecrãs, pesquisa de routers/OLT, ações dos botões, ids e rótulos, cálculo de IP e permissões.

## Estrutura
| Ficheiro | Conteúdo |
|---|---|
| `index.html` | A aplicação |
| `tests/privacidade.js` | Bloqueia a publicação de dados pessoais |
| `tests/run.js` | Testes automáticos |
| `.github/workflows/pages.yml` | Testa e publica no GitHub Pages |
| `docs/` | Auditoria, plano de evolução e guia de publicação |

## Dados reais
Nunca os envie para este repositório. Use a função de cópia de segurança da aplicação e guarde os ficheiros fora do Git (o `.gitignore` já exclui os nomes habituais).
