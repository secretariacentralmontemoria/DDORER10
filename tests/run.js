/* Testes automáticos do DPDORE (Node 18+ e jsdom): node tests/run.js [ficheiro.html] */
'use strict';
const http = require('http'); const fs = require('fs'); const path = require('path');
const { JSDOM, VirtualConsole } = require('jsdom');
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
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

  // 3) A pesquisa de routers/OLT está em TODOS os tipos de planeamento
  const tipos = JSON.parse(ev('JSON.stringify(DB.lists.txMedia.map(t => t.nome))'));
  const campo = (f) => { const e = q(`#main input[data-pf="${f}"]`); return e ? e.getAttribute('role') === 'combobox' : null; };
  const esperado = { 'PMP-FO': ['aggName', 'oltName'], 'P2P-FO': ['aggName'], 'PMP-FH': ['siteRouter'], 'P2P-FH': ['aggName'] };
  for (const tx of tipos) {
    ev(`Planner.models['${tx}'] = Planner.blank('${tx}'); App.go('planning', { sub: '${tx}' });`);
    (esperado[tx] || []).forEach((f) => ok(campo(f) === true, `${tx}: campo ${f} com pesquisa avançada`));
  }

  // 4) Ações dos botões: nenhuma sem função (o sistema ignora-as em silêncio)
  const src = fs.readFileSync(file, 'utf8'); const usadas = [...new Set([...src.matchAll(/data-action=\\?"([A-Za-z0-9:._-]+)\\?"/g)].map((m) => m[1]))];
  const sem = JSON.parse(ev(`JSON.stringify(${JSON.stringify(usadas)}.filter(n => typeof App.actions[n] !== 'function'))`));
  ok(sem.length === 0, `${usadas.length} ações de botões têm função associada ${sem.join(',')}`);

  // 5) Ids duplicados e campos sem nome acessível nos ecrãs
  const acess = JSON.parse(ev(`(() => { const dup = [], sem = []; for (const m of MODULES) { App.go(m[0]); const subs = [...document.querySelectorAll('#main [role=tab][data-sub]')].map(b => b.dataset.sub);
    for (const s of [null, ...subs]) { if (s) { App.sub[m[0]] = s; App.rerender({ keepScroll: false }); } const ids = {}; document.querySelectorAll('#main [id]').forEach(e => { ids[e.id] = (ids[e.id] || 0) + 1; });
      Object.keys(ids).filter(i => ids[i] > 1).forEach(i => dup.push(m[0] + '/' + (s || '') + ':' + i));
      [...document.querySelectorAll('#main input:not([type=hidden]):not([type=checkbox]):not([type=radio]), #main select, #main textarea')].filter(e => !(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.title || (e.id && document.querySelector('label[for="' + CSS.escape(e.id) + '"]')) || e.closest('label'))).forEach(e => sem.push(m[0] + '/' + (s || '') + ':' + (e.name || e.dataset.pf || e.tagName))); } } return JSON.stringify({ dup, sem }); })()`));
  ok(acess.dup.length === 0, `sem ids duplicados nos ecrãs ${acess.dup.slice(0, 3).join(',')}`);
  ok(acess.sem.length === 0, `todos os campos têm nome acessível ${acess.sem.slice(0, 3).join(',')}`);

  // 6) Cálculo de endereços IP (núcleo do planeamento)
  const ip = JSON.parse(ev(`JSON.stringify({ p: IP.parse('192.168.1.10/30'), h: IP.hosts('10.0.0.0/30'), h24: IP.hosts('10.0.0.0/24').length, c: [IP.contains('10.0.0.0/24', '10.0.0.77'), IP.contains('10.0.0.0/24', '10.0.1.1')], o: [IP.overlaps('10.0.0.0/24', '10.0.0.128/25'), IP.overlaps('10.0.0.0/24', '10.0.1.0/24')], pr: [IP.isPrivate('10.1.2.3'), IP.isPrivate('8.8.8.8'), IP.isPrivate('172.20.1.1'), IP.isPrivate('172.32.1.1')], v: [IP.isIP('1.2.3.4'), IP.isIP('999.1.1.1'), IP.isIP('1.2.3')] })`));
  ok(ip.p.cidr === '192.168.1.8/30' && ip.p.size === 4 && ip.p.net === 3232235784 && ip.p.bcast === 3232235787, 'IP: rede, broadcast e tamanho de /30');
  ok(ip.h.join() === '10.0.0.1,10.0.0.2' && ip.h24 === 254, 'IP: hosts utilizáveis (/30 → 2, /24 → 254)');
  ok(ip.c.join() === 'true,false' && ip.o.join() === 'true,false', 'IP: pertença e sobreposição de redes');
  ok(ip.pr.join() === 'true,false,true,false', 'IP: intervalos privados (172.16–172.31)');
  ok(ip.v.join() === 'true,false,false', 'IP: validação de endereços');

  // 7) Exemplos de planeamento e cópia da base de dados
  const val = JSON.parse(ev(`JSON.stringify(Object.fromEntries(DB.lists.txMedia.map(t => [t.nome, Planner.validate({ ...Planner.blank(t.nome), ...Planner.example(t.nome) }).filter(c => c.sev === 'error' && !/não existe VRF/.test(c.msg || c.text || c.m || '')).length])))`));
  Object.entries(val).forEach(([tx, n]) => ok(n === 0, `${tx}: exemplo sem erros de validação`));
  ok(ev('JSON.parse(JSON.stringify(DB)) && Object.keys(DB).length') >= 30, 'base de dados serializa e restaura');

  // 8) Registo de routers/OLT: o utilizador acrescenta; só o administrador edita e elimina
  const chamadas = ev(`(() => { const c = []; const orig = Auth.requireAdmin; const crud = Crud.edit; Auth.requireAdmin = (fn, r) => { c.push(r); }; Crud.edit = () => c.push('modal');
    Auth.user = { id: 'u', user: 'planeador', role: 'user', perms: { planning: { view: true, edit: true } } };
    App.actions['neteq-add']({ dataset: { k: 'netRouters' } }); App.actions['neteq-edit']({ dataset: { k: 'netRouters', id: 'x' } }); App.actions['neteq-del']({ dataset: { k: 'netRouters', id: 'x' } });
    Auth.requireAdmin = orig; Crud.edit = crud; return JSON.stringify(c); })()`);
  const ch = JSON.parse(chamadas);
  ok(ch[0] === 'modal', 'utilizador com edição em Planeamento pode adicionar router/OLT');
  ok(ch.length === 3 && /Editar/.test(ch[1]) && /Eliminar/.test(ch[2]), 'editar e eliminar continuam a exigir administrador');
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram'); server.close(); process.exit(falhas ? 1 : 0);
});
