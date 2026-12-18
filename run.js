/* Testes automáticos do DPDORE (Node 18+ e jsdom): node tests/run.js [ficheiro.html] */
'use strict';
const http = require('http'); const fs = require('fs'); const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'DPDORE_Sistema_Gestao_Operacional_V10_1.html'));
let falhas = 0; const ok = (c, m) => { console.log(`${c ? 'ok   ' : 'FALHA'} ${m}`); if (!c) falhas += 1; };

const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(fs.readFileSync(file)); });
server.listen(0, async () => {
  const errs = []; const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errs.push(String(e.detail?.message || e.message)));
  vc.on('error', (e) => errs.push(String(e)));
  // jsdom não tem canvas nem CSS.escape: simulamos o mínimo (os navegadores reais têm ambos)
  const dom = await JSDOM.fromURL(`http://localhost:${server.address().port}/`, { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; Object.defineProperty(w, 'crypto', { value: require('crypto').webcrypto, configurable: true });
      w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {}; w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })); w.CSS = { escape: (s) => String(s).replace(/[^\w-]/g, (c) => `\\${c}`), supports: () => true }; } });
  await new Promise((r) => setTimeout(r, 6000));
  const w = dom.window; const ev = (s) => w.eval(s);
  const real = errs.filter((e) => !/fonts\.googleapis|ENOTFOUND|Failed to create chart|setting 'font'/.test(e));
  ok(real.length === 0, `arranque sem erros de página (${real.length})`);
  ev('Auth.user = DB.users.find(u => u.role === "admin") || DB.users[0]; Auth.elevatedUntil = Date.now() + 36e5;');

  // 1) Todas as abas e sub-abas apresentam-se sem erro
  const resumo = ev(`(() => { const bad = []; let n = 0; for (const m of MODULES) { App.go(m[0]); n++; const subs = [...document.querySelectorAll('#main [role=tab][data-sub]')].map(b => b.dataset.sub);
    const err = () => { const e = document.querySelector('#main .note.error'); return e ? e.textContent.slice(0, 100) : ''; }; if (err()) bad.push(m[0] + ': ' + err());
    for (const s of subs) { App.sub[m[0]] = s; App.rerender({ keepScroll: false }); n++; if (err()) bad.push(m[0] + '/' + s + ': ' + err()); } } return JSON.stringify({ n, bad }); })()`);
  const r1 = JSON.parse(resumo); ok(r1.bad.length === 0, `${r1.n} ecrãs (abas e sub-abas) sem erro de apresentação ${r1.bad.join(' | ')}`);

  // 2) PMP-FO: pesquisa avançada de routers e OLT mostra tudo o que está guardado
  ev(`DB.netRouters.push({ id: 'r1', nome: 'RT-LAD-SITE-G-VIANA_KM26', tipo: 'Agregador (site G)', site: 'VIANA_KM26', provincia: 'LUANDA', loopback: '10.48.135.1' });
    const mk = (o) => ({ ...Planner.blank('PMP-FO'), id: 'p' + Math.random(), cliente: 'X', ...o });
    DB.ipPlans.push(mk({ aggName: 'RT-HUA-SITE-G-HUAMBO_CENTRO', oltName: 'OLT-HUA-SITE-HUAMBO_CENTRO', provincia: 'HUAMBO' }), mk({ aggName: 'RT-BGO-SITE-G-BENGO_NORTE', oltName: 'OLT-BGO-SITE-BENGO_NORTE', provincia: 'BENGO' }));
    Planner.models['PMP-FO'] = Planner.blank('PMP-FO'); App.go('planning', { sub: 'PMP-FO' });`);
  const q = (sel) => w.document.querySelector(sel); const fire = (el, t) => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  const nomes = (el) => [...el.parentElement.querySelectorAll('li[role=option] .nq-n')].map((x) => x.textContent);
  const agg = q('#main input[data-pf="aggName"]'); const olt = q('#main input[data-pf="oltName"]');
  ok(!!agg && agg.getAttribute('role') === 'combobox', 'campo do router agregador é uma caixa de pesquisa');
  fire(agg, 'focusin'); ok(nomes(agg).length === 3, 'ao focar lista os 3 routers (1 registado + 2 usados em planeamentos)');
  agg.value = 'viana'; fire(agg, 'input'); ok(nomes(agg).join() === 'RT-LAD-SITE-G-VIANA_KM26', 'pesquisa por parte do nome');
  agg.value = 'g hua'; fire(agg, 'input'); ok(nomes(agg).join() === 'RT-HUA-SITE-G-HUAMBO_CENTRO', 'pesquisa com vários termos');
  agg.value = 'luanda'; fire(agg, 'input'); ok(nomes(agg).length === 1, 'pesquisa pela província');
  agg.value = 'zzz'; fire(agg, 'input'); ok(!!agg.parentElement.querySelector('.nq-empty'), 'sem resultados mostra mensagem e permite escrever livremente');
  agg.value = 'bengo'; fire(agg, 'input'); agg.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  ok(ev('Planner.models["PMP-FO"].aggName') === 'RT-BGO-SITE-G-BENGO_NORTE', 'Enter escolhe e grava no planeamento');
  const olt2 = q('#main input[data-pf="oltName"]'); olt2.value = 'hua'; fire(olt2, 'focusin'); fire(olt2, 'input');
  ok(nomes(olt2).join() === 'OLT-HUA-SITE-HUAMBO_CENTRO', 'pesquisa de OLT');
  ok(olt && true, 'campo da OLT presente');
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram'); server.close(); process.exit(falhas ? 1 : 0);
});
