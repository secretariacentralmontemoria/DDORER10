/* Protecção de privacidade: impede publicar dados pessoais ou operacionais reais.
   Corre no `npm test` e no GitHub Actions antes de cada publicação.
   Opcional: crie tests/proibidos.local.json (ignorado pelo Git) com a lista de nomes de clientes a bloquear: ["NOME1","NOME2"] */
'use strict';
const fs = require('fs'); const path = require('path');
const ficheiro = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
const linhas = fs.readFileSync(ficheiro, 'utf8').split('\n'); let falhas = 0;
const ok = (c, m) => { console.log(`${c ? 'ok   ' : 'FALHA'} ${m}`); if (!c) falhas += 1; };
const codigo = linhas.filter((l) => l.length < 3000).join('\n'); // ignora bibliotecas minificadas

const seed = linhas.find((l) => l.startsWith('window.DPDORE_SEED'));
ok(seed === 'window.DPDORE_SEED = {};', 'o ficheiro não leva dados embutidos (DPDORE_SEED vazio)');
ok(!/(?<!\d)(?:\+?244)?\s?9\d{2}[\s-]?\d{3}[\s-]?\d{3}(?!\d)/.test(codigo), 'sem números de telefone');
ok(!/[\w.+-]+@(?!users\.noreply)[\w-]+\.[a-z]{2,}/i.test(codigo), 'sem endereços de e-mail');
ok(!/-\d{1,2}\.\d{5,}\D{1,3}1[0-9]\.\d{5,}/.test(codigo), 'sem coordenadas GPS');
const local = path.join(__dirname, 'proibidos.local.json');
if (fs.existsSync(local)) { const lista = JSON.parse(fs.readFileSync(local, 'utf8')); lista.forEach((t) => ok(!new RegExp(t, 'i').test(codigo), `sem a referência proibida n.º ${lista.indexOf(t) + 1}`)); }
else console.log('aviso: tests/proibidos.local.json não existe (verificação por nomes só no seu computador)');
console.log(falhas ? `\n${falhas} falha(s): NÃO publique.` : '\nPrivacidade OK'); process.exit(falhas ? 1 : 0);
