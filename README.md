# DPDORE — Sistema de Gestão Operacional (V10.1)

Ficheiro único e offline: `DPDORE_Sistema_Gestao_Operacional_V10_1.html` (abrir no Chrome ou Edge).

## Novidades da V10.1
- **PMP-FO:** pesquisa avançada de routers (A39) e OLT (A27). Ao escrever, mostra todos os nomes guardados (registados e usados em planeamentos) e filtra por nome, site, província, IP ou modelo; setas + Enter para escolher; Esc fecha; pode sempre escrever um nome livre.
- A lista de routers do FH e o filtro de OLT do GPON usam o mesmo catálogo.

## Testes
`npm install` e `npm test` (Node 18+). Verifica o arranque, 59 ecrãs e a pesquisa de routers/OLT.

## Documentação
`docs/AUDITORIA_E_PLANO.md`: o que funciona, erros, o que falta, o que reformular e plano por fases.

## Git
```
git init && git add . && git commit -m "DPDORE V10.1"
```
O `.gitignore` exclui cópias de segurança e ficheiros de dados.
