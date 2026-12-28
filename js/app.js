import { MODULOS, REPOSITORIO } from './config.js?v=811c656c';
import { abrir, proteger, prepararPrograma, impressao, novaChave } from './preparar.js?v=811c656c';
import { ehToque, ehTablet, ehIPhone, instalado, temTelaCheia, prepararAula } from './celular.js?v=811c656c';

const dados = await import('./dados-firebase.js?v=811c656c');
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const tela = $('#tela'), raiz = document.documentElement, capaHTML = tela.innerHTML;
const h = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const guarda = { get(k) { try { return localStorage.getItem('cai.' + k); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem('cai.' + k) : localStorage.setItem('cai.' + k, v); } catch {} } };
const mb = n => (n / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + ' MB';
const daUFT = e => /@([\w-]+\.)*uft\.edu\.br$/i.test(e);
const ico = { volta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5l5.5 5.5L20 6.5"/></svg>' };

let eu = { fase: 'carregando' }, aulas = [], prog = { aulas: {} }, pedidos = 0;

/* ---------- avisos ---------- */
let tRec;
function recado(t) { const r = $('#recado'); r.textContent = t; r.classList.add('on'); clearTimeout(tRec); tRec = setTimeout(() => r.classList.remove('on'), 4500); }
function confirma(titulo, texto, botao, perigo) {
  const d = $('#dialogo');
  d.innerHTML = `<h2>${h(titulo)}</h2><p>${h(texto)}</p><form method="dialog" class="linha-b"><button class="bt" value="">Cancelar</button><button class="bt ${perigo ? 'perigo' : 'cheio'}" value="sim">${h(botao)}</button></form>`;
  d.returnValue = ''; d.showModal();
  return new Promise(r => d.addEventListener('close', () => r(d.returnValue === 'sim'), { once: true }));
}
function explica(e) {
  const c = e?.code || '';
  if (/popup-closed|cancelled-popup/.test(c)) return 'A janela do Google foi fechada antes de terminar. Toque em Entrar para tentar de novo.';
  if (/popup-blocked/.test(c)) return 'O navegador bloqueou a janela do Google. Permita janelas para este site e tente de novo.';
  if (/network|unavailable/.test(c) || !navigator.onLine) return 'Sem conexão com a internet. Verifique a rede e tente de novo.';
  if (/admin-restricted|org_internal|access_denied|user-disabled/.test(c + e?.message)) return 'A sua conta não permite entrar com o Google neste site. Avise os monitores.';
  if (/permission-denied/.test(c)) return 'Seu acesso mudou. Recarregue a página.';
  if (/resource-exhausted/.test(c)) return 'O site atingiu o limite de uso de hoje. Tente de novo amanhã.';
  return 'Algo não funcionou. Recarregue a página e tente de novo.';
}

/* ---------- tema ---------- */
function tema(t, salvar = true) {
  raiz.dataset.tema = t; guarda.set('tema', t);
  $('meta[name=theme-color]').content = t === 'claro' ? '#f3e6ea' : '#1c0a16';
  $$('[data-acao=tema]').forEach(b => b.textContent = t === 'claro' ? 'Tema escuro' : 'Tema claro');
  if (salvar && eu.fase === 'aprovado' && prog.tema !== t) { prog.tema = t; salvarLogo(); }
}

/* ---------- progresso ---------- */
let tSalva, sujo = false;
const pa = id => (prog.aulas[id] ??= { vistas: [], concluida: false });
function salvarLogo(ms = 2500) { sujo = true; clearTimeout(tSalva); tSalva = setTimeout(salvarJa, ms); }
async function salvarJa() {
  clearTimeout(tSalva); if (!sujo || eu.fase !== 'aprovado') return; sujo = false;
  try { await dados.salvarProgresso(prog); } catch (e) { sujo = true; recado('Seu progresso ainda não foi salvo. Verifique a internet.'); tSalva = setTimeout(salvarJa, 20000); }
}
document.addEventListener('visibilitychange', () => document.hidden && salvarJa());

/* ---------- telas ---------- */
const doModulo = id => aulas.filter(a => a.modulo === id);
const feitas = l => l.filter(a => prog.aulas[a.id]?.concluida).length;
const topo = atual => `<header class="topo miolo"><a class="marca" href="#inicio">Couto e Andrade:<br>Imunologia Ilustrada</a><nav aria-label="Principal">
${[['inicio', 'Início'], ...MODULOS.map(m => [m.id, m.nome]), ...(eu.admin ? [['painel', 'Painel']] : []), ['conta', 'Conta']].map(([k, t]) => `<a href="#${k}" ${k === atual ? 'aria-current="page"' : ''}>${t}${k === 'painel' && pedidos ? `<span class="conta-n" aria-label="${pedidos} pedidos">${pedidos}</span>` : ''}</a>`).join('')}
<button data-acao="tema">${raiz.dataset.tema === 'claro' ? 'Tema escuro' : 'Tema claro'}</button></nav></header>`;

function capa() {
  tela.innerHTML = capaHTML; raiz.classList.remove('voltando');
  if (/Instagram|FBAN|FBAV|Line\//.test(navigator.userAgent)) erroCapa('Abra este link no Chrome ou no Safari. O login do Google não funciona dentro deste aplicativo.');
  const p = $('.plasma');
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) $('.capa').onpointermove = e => { p.style.setProperty('--x', (.5 - e.clientX / innerWidth).toFixed(3)); p.style.setProperty('--y', (.5 - e.clientY / innerHeight).toFixed(3)); };
}
const erroCapa = t => { const n = $('#aviso-capa'); if (n) { n.textContent = t; n.classList.add('erro'); } else recado(t); };

const folha = (corpo, larga) => `<section class="folha ${larga ? 'larga' : ''}">${corpo}</section>`;

function pedido() {
  tela.innerHTML = folha(`<h1>Solicitar acesso</h1><p>Os monitores conferem cada pedido. Quando o seu for aprovado, você recebe um e-mail e entra com esta mesma conta.</p>
${daUFT(eu.email) ? '' : '<p class="atencao">Este não é um e-mail da UFT. Você pode pedir mesmo assim, mas a aprovação é mais rápida com o institucional.</p>'}
<form id="f-pedido"><label>Seu nome<input id="nome" required maxlength="60" autocomplete="name" value="${h(eu.nomeGoogle)}"><small>Escreva nome e sobrenome, para os monitores reconhecerem você.</small></label>
<label>Turma<input id="turma" required maxlength="20" placeholder="T36" autocomplete="off"></label>
<label>E-mail<input readonly value="${h(eu.email)}"></label>
<div class="linha-b"><button class="bt cheio">Enviar pedido</button><button type="button" class="bt" data-acao="trocar">Usar outra conta</button></div>
<small>Guardamos nome, turma, e-mail e o que você já estudou. <a href="#privacidade">Saiba mais</a></small></form>`);
  $('#f-pedido').onsubmit = async e => {
    e.preventDefault(); const nome = $('#nome').value.trim(), turma = $('#turma').value.trim().toUpperCase(), b = $('.cheio', e.target);
    if (!nome || !turma) return recado('Preencha nome e turma.');
    b.disabled = true; b.textContent = 'Enviando…';
    try { await dados.pedir({ nome, turma }); eu = await dados.atualizar(); rota(); } catch (x) { b.disabled = false; b.textContent = 'Enviar pedido'; recado(explica(x)); }
  };
}
function espera() {
  const t = {
    pendente: ['Pedido enviado', `${h(eu.nome)}, os monitores vão conferir o seu pedido (${h(eu.turma)}, ${h(eu.email)}). Quando o acesso for liberado, você recebe um e-mail. Se ele não aparecer, olhe também no spam ou toque em Verificar agora.`],
    recusado: ['Pedido não aprovado', 'Os monitores não aprovaram este pedido. Se você é aluno da turma, fale com eles e confira se usou o e-mail da UFT.'],
    bloqueado: ['Acesso suspenso', 'O acesso desta conta foi suspenso pelos monitores. Fale com eles se achar que foi engano.'],
    erro: ['O site não respondeu', 'Verifique a internet e tente de novo.'],
  }[eu.fase];
  tela.innerHTML = folha(`<h1>${t[0]}</h1><p>${t[1]}</p><div class="linha-b"><button class="bt cheio" data-acao="verificar">${eu.fase === 'pendente' ? 'Verificar agora' : 'Tentar de novo'}</button><button class="bt" data-acao="trocar">Usar outra conta</button></div>`);
}

function inicio() {
  const u = prog.ultima, a = u && aulas.find(x => x.id === u.aula), prox = a && prog.aulas[a.id]?.concluida ? [...aulas.slice(aulas.indexOf(a)), ...aulas].find(x => !prog.aulas[x.id]?.concluida) : null;
  const alvo = prox || a || aulas[0], cena = !prox && a ? u.cena : 1;
  const chamada = prox ? 'Próxima aula' : a ? 'Continue de onde parou' : 'Comece por aqui';
  tela.innerHTML = topo('inicio') + `<div class="miolo"><section class="ola"><h1>Olá, ${h(eu.nome.trim().split(/\s+/)[0])}</h1></section>
${alvo ? `<a class="seguir" href="#aula-${alvo.id}-cena-${cena}"><div><small>${chamada}</small><h2>${h(alvo.titulo)}</h2><small>${prox || !a ? h(alvo.resumo) : `Cena ${cena}: ${h(alvo.cenas[cena - 1])}`}</small><br><span class="bt cheio">Abrir aula</span></div><img src="${h(alvo.miniatura)}" alt=""></a>` : ''}
<section class="portas" aria-label="Módulos">${MODULOS.map(m => { const l = doModulo(m.id), n = feitas(l);
    return `<a class="porta" href="#${m.id}"><span class="leque">${l.slice(0, 4).map(x => `<img src="${h(x.miniatura)}" alt="">`).join('')}</span><h2>${m.nome}</h2><p>${l.length ? `${l.length} ${l.length > 1 ? 'aulas' : 'aula'}, ${n} ${n === 1 ? 'concluída' : 'concluídas'}` : 'As aulas deste módulo chegam em breve.'}</p>${l.length ? `<div class="medida"><i style="width:${n / l.length * 100}%"></i></div>` : ''}</a>`; }).join('')}</section></div>`;
}

function modulo(m, atividades) {
  const l = doModulo(m.id), vagas = Math.max(m.sempre, m.vagas - l.length);
  tela.innerHTML = topo(m.id) + `<div class="miolo"><section class="modulo-t"><h1>${m.nome}</h1><p>Conteúdo para a prova ${m.nome}. Assista na ordem ou vá direto à cena que precisa rever.</p></section>
<nav class="abas" aria-label="Seções do módulo"><a href="#${m.id}" ${atividades ? '' : 'aria-current="page"'}>Aulas</a><a href="#${m.id}-atividades" ${atividades ? 'aria-current="page"' : ''}>Atividades e questões</a></nav>
${atividades ? `<section class="vazio"><h2>As questões da ${m.nome} ainda estão sendo preparadas</h2><p>Quando ficarem prontas, elas aparecem aqui e o seu resultado fica salvo na sua conta. Enquanto isso, reveja as aulas.</p><div class="linha-b"><a class="bt" href="#${m.id}">Ver aulas</a></div></section>`
    : `<ul class="bandeja">${l.map(a => { const p = prog.aulas[a.id] || { vistas: [] };
      return `<li><a class="lamina" href="#aula-${a.id}-cena-1" aria-label="Abrir aula ${h(a.numero)}, ${h(a.titulo)}"><div class="rotulo"><b>${h(a.numero)}</b><h3>${h(a.titulo)}</h3></div><div class="vidro">${p.concluida ? '<span class="feita">Concluída</span>' : ''}<img src="${h(a.miniatura)}" alt="" loading="lazy"></div></a>
<div class="sobre"><p>${h(a.resumo)}</p><details><summary>${a.cenas.length} cenas <small>${p.vistas.length ? `${p.vistas.length} vistas, ` : ''}${mb(a.bytes)} para baixar</small></summary><ol class="cenas">${a.cenas.map((c, i) => `<li><a class="${p.vistas.includes(i + 1) ? 'vista' : ''}" href="#aula-${a.id}-cena-${i + 1}"><i></i>${h(c)}${p.vistas.includes(i + 1) ? '<small>Vista</small>' : ''}</a></li>`).join('')}</ol></details></div></li>`; }).join('')}
${Array.from({ length: vagas }, () => '<li><div class="lamina vazia"><div class="rotulo">Em breve</div></div></li>').join('')}</ul>`}</div>`;
}

function conta() {
  tela.innerHTML = topo('conta') + folha(`<h1>${eu.admin ? 'Conta dos monitores' : h(eu.nome)}</h1><p>${eu.turma ? `Turma ${h(eu.turma)}<br>` : ''}${h(eu.email)}</p><p>${feitas(aulas)} de ${aulas.length} aulas concluídas.</p>
<div class="linha-b"><button class="bt cheio" data-acao="sair">Sair</button><a class="bt" href="#privacidade">Privacidade</a>${eu.admin ? '' : '<button class="bt perigo" data-acao="excluir">Excluir minha conta</button>'}</div>`);
}
function privacidade() {
  tela.innerHTML = (eu.fase === 'aprovado' ? topo('') : '') + folha(`<h1>Privacidade</h1>
<h2>O que guardamos</h2><p>Nome, turma, e-mail, a situação do seu cadastro, as cenas que você viu, as aulas que concluiu e o tema escolhido.</p>
<h2>Quem vê</h2><p>Os monitores veem nome, turma, e-mail e a situação do cadastro. No site, só você vê o seu progresso.</p>
<h2>Onde fica</h2><p>No Firebase, um serviço do Google. O login é feito pelo Google e o site não recebe a sua senha.</p>
<h2>Como apagar</h2><p>Em Conta, escolha “Excluir minha conta”. O cadastro e o progresso são apagados do site na hora.</p>
<div class="linha-b"><button class="bt" data-acao="voltar">Voltar</button></div>`, true);
}

/* ---------- aula ---------- */
let aberta = null;
async function baixar(a, avanco) {
  const url = `aulas/${a.id}.bin?v=${a.versao}`;
  let cofre; try { cofre = await caches.open('cai-aulas'); const c = await cofre.match(url); if (c) return new Uint8Array(await c.arrayBuffer()); } catch {}
  const r = await fetch(url); if (!r.ok) throw Object.assign(new Error('arquivo'), { code: 'arquivo' });
  const partes = [], le = r.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await le.read(); if (done) break; partes.push(value); n += value.length; avanco(Math.min(1, n / a.bytes)); }
  const u = new Uint8Array(n); let o = 0; for (const p of partes) { u.set(p, o); o += p.length; }
  try { for (const k of await cofre.keys()) if (k.url.includes(`/aulas/${a.id}.bin`)) await cofre.delete(k); await cofre.put(url, new Response(u)); } catch {}
  return u;
}
let chaveDasAulas;
async function abrirAula(a, cena) {
  if (aberta?.id === a.id) return aberta.app()?.go(cena - 1);
  fecharAula();
  const caixa = document.createElement('section'), eu_ = aberta = { id: a.id, caixa, app: () => { try { return $('iframe', caixa)?.contentWindow.__app; } catch { return null; } } };
  caixa.className = 'aula';
  caixa.innerHTML = `<header><a href="#${a.modulo}" data-acao="fechar-aula">${ico.volta}Voltar às aulas</a><span>${h(a.numero)} ${h(a.titulo)}<i class="mais" style="font-style:normal"> em Couto e Andrade: Imunologia Ilustrada</i></span><button data-acao="concluir" aria-pressed="false"></button></header>
<div class="espera"><img src="${h(a.miniatura)}" alt=""><h2>${h(a.titulo)}</h2><div class="medida"><i style="width:0"></i></div><p role="status">Baixando a aula (${mb(a.bytes)})</p></div>`;
  document.body.append(caixa); document.body.style.overflow = 'hidden'; marcaBotao(a); document.title = a.titulo + ' | Imunologia Ilustrada';
  try {
    const bytes = await baixar(a, f => { const i = $('.medida i', caixa); if (i) i.style.width = f * 100 + '%'; });
    if (aberta !== eu_) return;
    $('.medida i', caixa).style.width = '100%'; $('.espera p', caixa).textContent = 'Montando a cena 3D';
    chaveDasAulas ??= await dados.chave();
    const html = await abrir(bytes, chaveDasAulas); if (aberta !== eu_) return;
    const q = document.createElement('iframe'); q.title = a.titulo; q.allow = 'fullscreen'; q.allowFullscreen = true; q.style.visibility = 'hidden';
    eu_.url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    q.src = eu_.url + '#cena-' + cena; caixa.append(q);
    eu_.relogio = setInterval(() => acompanha(a, eu_), 600);
  } catch (e) {
    if (aberta !== eu_) return;
    $('.espera', caixa).innerHTML = `<h2>A aula não abriu</h2><p>${e.code === 'arquivo' ? 'O arquivo desta aula não foi encontrado. Avise os monitores.' : e.name === 'OperationError' ? 'O arquivo desta aula está com defeito. Avise os monitores.' : h(explica(e))}</p><button class="bt" data-acao="recarregar">Tentar de novo</button>`;
  }
}
function acompanha(a, ab) {
  const app = ab.app(), q = $('iframe', ab.caixa); if (!app) return;
  if (!ab.pronta) {
    if (q.contentDocument.querySelector('#load')) return;
    ab.pronta = true; app.theme(raiz.dataset.tema === 'claro' ? 'light' : 'dark'); q.style.visibility = ''; $('.espera', ab.caixa)?.remove();
    if (ehToque()) try { modoCelular(a, ab, q); } catch (e) { console.error(e); }
    q.focus(); q.contentWindow.focus();
  }
  ab.cel?.confere();
  const modo = q.contentDocument.documentElement.dataset.mode === 'light' ? 'claro' : 'escuro'; if (modo !== raiz.dataset.tema) tema(modo);
  const s = app.S(), i = app.SC.findIndex(x => x === s || x.subs?.includes(s)); if (i < 0) return;
  if (prog.ultima?.aula !== a.id || prog.ultima.cena !== i + 1) { prog.ultima = { aula: a.id, cena: i + 1 }; salvarLogo(); }
  // Cena vista: o aluno chegou à última etapa (em cenas com partes, à última etapa de cada parte).
  const p = pa(a.id), partes = app.SC[i].subs, ultima = s.steps && app.an.step >= s.steps.length - 1 && !app.at.on;
  if (!ultima || p.vistas.includes(i + 1)) return;
  if (partes) { const v = ((p.partes ??= {})[i + 1] ??= []), j = partes.indexOf(s); if (j >= 0 && !v.includes(j)) { v.push(j); salvarLogo(); } if (v.length < partes.length) return; delete p.partes[i + 1]; }
  p.vistas.push(i + 1); p.vistas.sort((x, y) => x - y);
  if (p.vistas.length >= app.SC.length && !p.concluida) { p.concluida = true; marcaBotao(a); recado('Você viu todas as cenas. Aula concluída.'); }
  salvarLogo();
}
function marcaBotao(a) { const b = $('[data-acao=concluir]', aberta?.caixa); if (!b) return; const c = !!prog.aulas[a.id]?.concluida; b.setAttribute('aria-pressed', c); b.innerHTML = (c ? ico.ok : '') + (c ? 'Concluída' : innerWidth < 620 ? 'Concluir' : 'Marcar como concluída'); }
function fecharAula() { if (!aberta) return; clearInterval(aberta.relogio); aberta.cel?.fim(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); aberta.caixa.remove(); if (aberta.url) URL.revokeObjectURL(aberta.url); aberta = null; document.body.style.overflow = ''; document.title = 'Couto e Andrade: Imunologia Ilustrada'; salvarJa(); }

/* ---------- aula no celular e no tablet: tela limpa e painel de configurações ---------- */
ico.config = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';
ico.x = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const sonda = document.createElement('div'); sonda.className = 'sonda'; document.body.append(sonda);
const margens = () => { const c = getComputedStyle(sonda); return { st: parseFloat(c.paddingTop) || 0, sr: parseFloat(c.paddingRight) || 0, sb: parseFloat(c.paddingBottom) || 0, sl: parseFloat(c.paddingLeft) || 0 }; };
function modoCelular(a, ab, q) {
  const c = ab.caixa; c.classList.add('limpa');
  c.insertAdjacentHTML('beforeend', `<button class="abre-ajustes" aria-label="Configurações da aula" aria-expanded="false">${ico.config}</button><ol class="numeros" aria-label="Cenas">${ab.app().SC.map((x, i) => `<li><button data-n="${i}" aria-label="Cena ${i + 1}: ${h(a.cenas[i] || x.title)}"><span>${i + 1}</span></button></li>`).join('')}</ol><button class="seguinte" hidden></button><div class="veu" hidden></div><aside class="ajustes" role="dialog" aria-label="Configurações da aula" hidden></aside>`);
  const bt = $('.abre-ajustes', c), prox = $('.seguinte', c), veu = $('.veu', c), p = $('.ajustes', c), app = ab.app();
  const nums = $('.numeros', c); nums.style.setProperty('--n', Math.max(30, Math.min(ehTablet() ? 40 : 36, (Math.min(screen.width, screen.height) - 66) / app.SC.length)) + 'px');
  const marca = () => { const s = app.S(), at = app.SC.findIndex(x => x === s || x.subs?.includes(s)); $$('button', nums).forEach((b, i) => i === at ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  nums.onclick = e => { const b = e.target.closest('button'); if (b) { app.go(+b.dataset.n); marca(); q.focus(); } };
  const caixaDe = e => e.hidden ? null : e.getBoundingClientRect();
  const aula = prepararAula(q, { margens, guarda, obstaculos: () => [bt, prox, nums].map(caixaDe).filter(Boolean) });
  const abre = v => { p.hidden = veu.hidden = !v; bt.setAttribute('aria-expanded', v); if (v) { desenha(); p.scrollTop = 0; $('button,a', p).focus({ preventScroll: true }); } else q.focus(); };
  const opcoes = (nome, itens, atual) => `<div class="opcoes" role="group" aria-label="${nome}">${itens.map(([v, t]) => `<button data-${nome === 'Velocidade' ? 'vel' : 'qual'}="${v}" aria-pressed="${v === atual}">${t}</button>`).join('')}</div>`;
  function desenha() {
    const s = app.S(), at = app.SC.findIndex(x => x === s || x.subs?.includes(s)), vistas = prog.aulas[a.id]?.vistas || [], feita = !!prog.aulas[a.id]?.concluida, cheia = !!document.fullscreenElement, claro = raiz.dataset.tema === 'claro';
    p.innerHTML = `<header><h2>${h(a.titulo)}</h2><button data-aj="fecha" aria-label="Fechar">${ico.x}</button></header>
<div class="ac"><a class="bt cheio" href="#${a.modulo}">Voltar às aulas</a><button class="bt" data-aj="concluir" aria-pressed="${feita}">${feita ? ico.ok + 'Concluída' : 'Marcar como concluída'}</button>${instalado() ? '' : `<button class="bt" data-aj="cheia">${cheia ? 'Sair da tela cheia' : 'Tela cheia'}</button>`}</div>
<h3>Cenas</h3><ol class="cenas">${app.SC.map((x, i) => `<li><button data-cena="${i}" class="${vistas.includes(i + 1) ? 'vista' : ''}" ${i === at ? 'aria-current="true"' : ''}><i></i>${h(a.cenas[i] || x.title)}</button>${i === at && x.subs ? `<ol>${x.subs.map((y, k) => `<li><button data-cena="${i}" data-parte="${k}" ${y === s ? 'aria-current="true"' : ''}>${h(String(y.tab).replace(/\u2060/g, ''))}</button></li>`).join('')}</ol>` : ''}</li>`).join('')}</ol>
<h3>Exibição</h3><div class="ac">${aula.tablet ? `<button class="bt curto" data-aj="texto">${aula.semTexto() ? 'Mostrar texto' : 'Ocultar texto'}</button>${aula.deitado() ? `<button class="bt curto" data-aj="lado">${aula.semLado() ? 'Mostrar legendas' : 'Ocultar legendas'}</button>` : ''}` : ''}<button class="bt curto" data-aj="recentrar">Recentralizar</button><button class="bt curto" data-aj="rotulos">${aula.fechado() ? 'Mostrar rótulos' : 'Ocultar rótulos'}</button><button class="bt curto" data-aj="tema">${claro ? 'Tema escuro' : 'Tema claro'}</button></div>
<h3>Velocidade</h3>${opcoes('Velocidade', [['0.5', '0,5×'], ['0.75', '0,75×'], ['1', '1×'], ['1.5', '1,5×'], ['2', '2×']], aula.velocidade())}
<h3>Qualidade do vídeo</h3>${opcoes('Qualidade', [['auto', 'Auto'], ['alta', 'Alta'], ['media', 'Média'], ['leve', 'Leve']], aula.qualidade())}
<h3>Consulta</h3><div class="ac"><button class="bt curto" data-aj="notas">Notas e referências</button><button class="bt curto" data-aj="glossario">Glossário</button></div>`;
  }
  p.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const o = b.dataset;
    if (o.cena) { app.go(+o.cena, false, o.parte ? +o.parte : undefined); return abre(false); }
    if (o.vel) { aula.velocidade(o.vel); return desenha(); }
    if (o.qual) { aula.clica(`[data-q="${o.qual}"]`); return desenha(); }
    ({ fecha: () => abre(false), concluir: () => { acoes.concluir(); desenha(); }, cheia: () => { abre(false); telaCheia(); }, texto: () => { aula.alterna(); abre(false); }, lado: () => { aula.alternaLado(); abre(false); }, recentrar: () => { aula.clica('#zRe'); abre(false); }, rotulos: () => { aula.clica('#bLab'); abre(false); },
      tema: () => { app.theme(raiz.dataset.tema === 'claro' ? 'dark' : 'light'); tema(raiz.dataset.tema === 'claro' ? 'escuro' : 'claro'); desenha(); }, notas: () => { aula.clica('#bNotes'); abre(false); }, glossario: () => { aula.clica('#bGl'); abre(false); } })[o.aj]?.();
  };
  bt.onclick = () => abre(true); veu.onclick = () => abre(false); p.onkeydown = e => e.key === 'Escape' && abre(false);
  let nome = '';
  ab.cel = {
    confere() { const g = aula.glossario(), n = g ? null : aula.seguinte(); bt.hidden = nums.hidden = g; marca(); prox.hidden = !n; prox.style.marginRight = aula.direita() + 'px'; if (n && n.nome !== nome) { nome = n.nome; prox.textContent = 'Próxima: ' + n.nome; } prox.onclick = () => { n?.vai(); prox.hidden = true; }; },
    medir: aula.medir, fim: aula.fim,
  };
  if (!guarda.get('dica-ajustes')) { guarda.set('dica-ajustes', 1); setTimeout(() => aberta === ab && recado('Os números trocam de cena. As outras funções ficam no botão ao lado deles.'), 5200); }
}
let tMede; const remede = () => { clearTimeout(tMede); tMede = setTimeout(() => aberta?.cel?.medir(), 120); setTimeout(() => aberta?.cel?.medir(), 500); };
addEventListener('resize', remede); addEventListener('orientationchange', remede); document.addEventListener('fullscreenchange', remede);
function telaCheia() {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (temTelaCheia()) return document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => recado('O navegador não permitiu a tela cheia.'));
  const d = $('#dialogo');
  d.innerHTML = `<h2>Tela cheia no iPhone</h2><p>O iPhone só esconde a barra do navegador quando o site é aberto como aplicativo. Leva três toques:</p><ol class="passos"><li>Toque em <b>Compartilhar</b> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>. Com o celular deitado, ele já aparece no alto.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Toque em <b>Adicionar</b> e abra pelo novo ícone.</li></ol><p>Na primeira vez, entre de novo com a sua conta da UFT. O seu progresso continua salvo.</p><form method="dialog" class="linha-b"><button class="bt cheio">Entendi</button></form>`;
  d.showModal();
}

/* ---------- painel dos monitores ---------- */
const FASES = { pendente: 'Pendentes', aprovado: 'Aprovados', bloqueado: 'Bloqueados', recusado: 'Recusados' };
let filtro = 'pendente', busca = '', gente = [], marcados = new Set(), alvo = null;
async function painel(aba) {
  const cab = topo('painel') + `<div class="miolo painel"><h1>Painel</h1><nav class="abas" aria-label="Seções do painel"><a href="#painel" ${aba ? '' : 'aria-current="page"'}>Alunos</a><a href="#painel-aulas" ${aba ? 'aria-current="page"' : ''}>Aulas</a></nav><div id="p"></div></div>`;
  tela.innerHTML = cab;
  if (aba) return painelAulas();
  gente = await dados.pessoas(); pedidos = gente.filter(p => p.status === 'pendente').length; marcados.clear();
  if (alvo) { const p = gente.find(x => x.id === alvo); if (p) filtro = p.status; }
  if ($('#p')) { tela.innerHTML = topo('painel') + cab.slice(cab.indexOf('<div class="miolo painel">')); desenhaGente(); }
}
function desenhaGente() {
  const l = gente.filter(p => p.status === filtro && (p.nome + p.turma + p.email).toLowerCase().includes(busca)).sort((a, b) => filtro === 'pendente' ? a.pedidoEm - b.pedidoEm : a.nome.localeCompare(b.nome, 'pt'));
  $('#p').innerHTML = `<div class="filtros">${Object.entries(FASES).map(([k, t]) => `<button class="bt curto ${k === filtro ? 'cheio' : ''}" data-filtro="${k}" aria-pressed="${k === filtro}">${t} (${gente.filter(p => p.status === k).length})</button>`).join('')}<input id="busca" type="search" placeholder="Buscar nome, turma ou e-mail" aria-label="Buscar aluno" value="${h(busca)}"></div><div id="lista"></div>`;
  const desenha = () => {
    $('#lista').innerHTML = !l.length ? `<section class="vazio"><h2>${busca ? 'Ninguém encontrado' : filtro === 'pendente' ? 'Nenhum pedido esperando' : 'Ninguém aqui'}</h2><p>${busca ? 'Tente outra parte do nome ou do e-mail.' : filtro === 'pendente' ? 'Novos pedidos aparecem aqui e chegam ao e-mail dos monitores.' : 'Os alunos nesta situação aparecem nesta lista.'}</p></section>`
      : `<div class="massa"><label style="display:flex;align-items:center;gap:10px"><input type="checkbox" id="todos" style="width:22px;height:22px" ${marcados.size === l.length ? 'checked' : ''}>Selecionar todos</label>${marcados.size ? `<span>${marcados.size} selecionados</span>${filtro !== 'aprovado' ? '<button class="bt curto cheio" data-massa="aprovado">Aprovar</button>' : ''}${filtro === 'pendente' ? '<button class="bt curto" data-massa="recusado">Recusar</button>' : filtro === 'aprovado' ? '<button class="bt curto" data-massa="bloqueado">Bloquear</button>' : ''}` : ''}</div>
<ul class="pessoas">${l.map(p => `<li class="${p.id === alvo ? 'alvo' : ''}" data-id="${h(p.id)}"><input type="checkbox" aria-label="Selecionar ${h(p.nome)}" ${marcados.has(p.id) ? 'checked' : ''}><div><b>${h(p.nome)}</b> ${h(p.turma)}<small>${h(p.email)}</small>${daUFT(p.email) ? '' : '<small class="fora">E-mail fora da UFT</small>'}</div>
<div class="acoes">${filtro !== 'aprovado' ? '<button class="bt curto cheio" data-um="aprovado">Aprovar</button>' : '<button class="bt curto" data-um="bloqueado">Bloquear</button>'}${filtro === 'pendente' ? '<button class="bt curto" data-um="recusado">Recusar</button>' : '<button class="bt curto perigo" data-um="remover">Remover</button>'}</div></li>`).join('')}</ul>`;
  };
  desenha(); $('#lista .alvo')?.scrollIntoView({ block: 'center' });
  $('#busca').oninput = e => { busca = e.target.value.toLowerCase(); marcados.clear(); const c = e.target.selectionStart; desenhaGente(); const b = $('#busca'); b.focus(); b.setSelectionRange(c, c); };
  $('#lista').onchange = e => { if (e.target.id === 'todos') { marcados = new Set(e.target.checked ? l.map(p => p.id) : []); } else { const id = e.target.closest('li')?.dataset.id; e.target.checked ? marcados.add(id) : marcados.delete(id); } desenha(); };
  $('#p').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.filtro) { filtro = b.dataset.filtro; marcados.clear(); alvo = null; return desenhaGente(); }
    const oque = b.dataset.um || b.dataset.massa; if (!oque) return;
    const ids = b.dataset.um ? [b.closest('li').dataset.id] : [...marcados], nome = ids.length > 1 ? `${ids.length} alunos` : gente.find(p => p.id === ids[0]).nome;
    if (oque === 'remover' && !await confirma(`Remover ${nome}?`, 'O cadastro e o progresso são apagados e não podem ser recuperados. A pessoa pode pedir acesso de novo.', 'Remover', true)) return;
    if (oque === 'bloqueado' && !await confirma(`Bloquear ${nome}?`, 'O acesso às aulas para na próxima abertura do site. O progresso fica guardado.', 'Bloquear')) return;
    $$('#p button').forEach(x => x.disabled = true); let feitos = 0;
    try { for (const id of ids) { oque === 'remover' ? await dados.remover(id) : await dados.mudarStatus(id, oque); feitos++; } recado({ aprovado: 'Acesso liberado: ', recusado: 'Pedido recusado: ', bloqueado: 'Acesso bloqueado: ', remover: 'Cadastro removido: ' }[oque] + nome); }
    catch (x) { recado(`${feitos} de ${ids.length} atualizados. ${explica(x)}`); }
    alvo = null; painel();
  };
}

const lerTexto = f => f.text();
function painelAulas(edita) {
  const p = $('#p');
  if (!aulas.length && !edita) {
    p.innerHTML = `<section class="vazio"><h2>Ativar as aulas iniciais</h2><p>Cole a chave das aulas que veio com o site. Isso libera os seis primeiros programas para os alunos aprovados.</p><form id="f-chave"><label>Chave das aulas<input id="chave" required autocomplete="off" spellcheck="false"></label><div><button class="bt cheio">Ativar aulas</button></div></form></section>`;
    $('#f-chave').onsubmit = async e => { e.preventDefault(); const b = $('.cheio', e.target), k = $('#chave').value.trim(); b.disabled = true;
      try { const r = await fetch('aulas/inicial.bin'); const { aulas: l } = JSON.parse(await abrir(new Uint8Array(await r.arrayBuffer()), k)); await dados.guardarChave(k); for (const a of l) await dados.salvarAula(a); aulas = await dados.aulas(); chaveDasAulas = k; recado('Aulas ativadas.'); painelAulas(); }
      catch (x) { b.disabled = false; recado(x.name === 'OperationError' || x.name === 'DataError' || x.name === 'InvalidCharacterError' ? 'Esta não é a chave certa. Copie de novo, sem espaços.' : explica(x)); } };
    return;
  }
  if (edita) return formAula(edita === 'nova' ? null : aulas.find(a => a.id === edita));
  p.innerHTML = `<div class="linha-b" style="margin:0 0 18px"><button class="bt cheio" data-aula="nova">Adicionar aula</button></div><ul class="pessoas">${aulas.map(a => `<li data-id="${h(a.id)}"><img src="${h(a.miniatura)}" alt="" width="64" height="48" style="object-fit:contain"><div><b>${h(a.numero)} ${h(a.titulo)}</b><small>${h(MODULOS.find(m => m.id === a.modulo)?.nome)}, ${a.cenas.length} cenas, ${mb(a.bytes)}</small></div><div class="acoes"><button class="bt curto" data-aula="${h(a.id)}">Editar</button><button class="bt curto perigo" data-apaga="${h(a.id)}">Retirar</button></div></li>`).join('')}</ul>`;
  p.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.aula) return painelAulas(b.dataset.aula);
    if (b.dataset.apaga) { const a = aulas.find(x => x.id === b.dataset.apaga); if (await confirma(`Retirar “${a.titulo}”?`, 'A aula some para os alunos. O arquivo continua no GitHub e o progresso deles fica guardado.', 'Retirar', true)) { try { await dados.apagarAula(a.id); aulas = await dados.aulas(); painelAulas(); recado('Aula retirada.'); } catch (x) { recado(explica(x)); } } } };
}
function lerCenas(html) { // abre o programa escondido só para ler os títulos das cenas e gerar a imagem
  return new Promise((ok, falha) => { const q = document.createElement('iframe'); q.style.cssText = 'position:fixed;left:-2000px;width:900px;height:600px'; const u = URL.createObjectURL(new Blob([html], { type: 'text/html' })); q.src = u; document.body.append(q);
    const t0 = Date.now(), fim = f => { clearInterval(t); q.remove(); URL.revokeObjectURL(u); f(); };
    const t = setInterval(() => { try { const a = q.contentWindow.__app; if (a?.SC && !q.contentDocument.querySelector('#load')) { const c = a.SC.map(s => String(s.title).replace(/\u2060/g, '')); return fim(() => ok(c)); } } catch {} if (Date.now() - t0 > 60000) fim(() => falha(new Error('cenas'))); }, 300); });
}
async function miniatura(f) { const i = await createImageBitmap(f), e = Math.min(1, 520 / i.width, 380 / i.height), c = document.createElement('canvas'); c.width = i.width * e; c.height = i.height * e; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); let u = c.toDataURL('image/webp', .82); if (u.length > 7e5) u = c.toDataURL('image/jpeg', .7); return u; }
function formAula(a) {
  const p = $('#p'); let bin = null, novo = {};
  p.onclick = null;
  p.innerHTML = `<section class="folha larga" style="margin:0;padding-top:8px"><h2>${a ? 'Editar aula' : 'Adicionar aula'}</h2><form id="f-aula">
<label>Programa em HTML${a ? ' <small>Escolha só se quiser trocar o arquivo atual.</small>' : ''}<input type="file" id="arq" accept=".html,text/html" ${a ? '' : 'required'}></label><p id="estado" role="status" class="nota"></p>
<label>Módulo<select id="mod">${MODULOS.map(m => `<option value="${m.id}" ${a?.modulo === m.id ? 'selected' : ''}>${m.nome}</option>`).join('')}</select></label>
<label>Número da aula<input id="num" required maxlength="6" value="${h(a?.numero)}" placeholder="06"></label><label>Título<input id="tit" required maxlength="70" value="${h(a?.titulo)}"></label>
<label>Resumo<textarea id="res" required maxlength="220" rows="3">${h(a?.resumo)}</textarea></label>
<label>Imagem <small>De preferência PNG com fundo transparente.</small><input type="file" id="img" accept="image/*" ${a ? '' : 'required'}></label>
<div class="linha-b"><button class="bt cheio">Salvar aula</button><button type="button" class="bt" id="volta">Cancelar</button></div></form></section>`;
  const est = t => $('#estado').textContent = t;
  $('#volta').onclick = () => painelAulas();
  $('#arq').onchange = async e => { const f = e.target.files[0]; if (!f) return; bin = null; est('Preparando o programa…');
    try { const r = prepararPrograma(await lerTexto(f)); const cenas = await lerCenas(r.html); chaveDasAulas ??= await dados.chave(); if (!chaveDasAulas) { chaveDasAulas = novaChave(); await dados.guardarChave(chaveDasAulas); }
      bin = await proteger(r.html, chaveDasAulas); novo = { cenas, bytes: bin.length, versao: await impressao(bin) };
      est(`Pronto: ${cenas.length} cenas, ${r.retiradas} notas de professor retiradas.` + (r.avisos.length ? ` Confira antes de publicar: não encontrei ${r.avisos.join(', ')}.` : '')); }
    catch (x) { est('Este arquivo não parece ser um dos seus programas de aula. Escolha o HTML original.'); } };
  $('#f-aula').onsubmit = async e => { e.preventDefault(); const b = $('.cheio', e.target); if (!a && !bin) return recado('Espere o programa ficar pronto.'); b.disabled = true;
    try {
      const titulo = $('#tit').value.trim(), numero = $('#num').value.trim(), id = a?.id || (numero + '-' + titulo).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/cena/g, 'c');
      const n = { modulo: $('#mod').value, numero, titulo, resumo: $('#res').value.trim(), ordem: a?.modulo === $('#mod').value ? a.ordem : Math.max(0, ...aulas.map(x => x.ordem)) + 1, cenas: a?.cenas, bytes: a?.bytes, versao: a?.versao, miniatura: a?.miniatura, ...novo, id };
      if ($('#img').files[0]) n.miniatura = await miniatura($('#img').files[0]);
      if (!bin) { await dados.salvarAula(n); aulas = await dados.aulas(); recado('Aula salva.'); return painelAulas(); }
      const u = URL.createObjectURL(new Blob([bin]));
      p.innerHTML = `<section class="folha larga" style="margin:0;padding-top:8px"><h2>Falta enviar o arquivo ao GitHub</h2><p>1. Baixe o arquivo protegido.<br>2. Abra a pasta de aulas no GitHub, arraste o arquivo e confirme em “Commit changes”.<br>3. Espere um ou dois minutos e publique a aula aqui.</p><div class="linha-b"><a class="bt cheio" href="${u}" download="${id}.bin">Baixar ${id}.bin</a>${REPOSITORIO ? `<a class="bt" target="_blank" rel="noopener" href="https://github.com/${REPOSITORIO}/upload/main/aulas">Abrir pasta no GitHub</a>` : ''}<button class="bt" id="pub">Publicar aula</button></div></section>`;
      $('#pub').onclick = async ev => { ev.target.disabled = true; try { const r = await fetch(`aulas/${id}.bin?t=${Date.now()}`, { cache: 'no-store' }), v = r.ok && await impressao(new Uint8Array(await r.arrayBuffer())); if (v !== n.versao) { recado('O GitHub ainda não publicou este arquivo. Espere um minuto e tente de novo.'); ev.target.disabled = false; return; } await dados.salvarAula(n); aulas = await dados.aulas(); recado('Aula publicada para os alunos.'); painelAulas(); } catch (x) { ev.target.disabled = false; recado(explica(x)); } };
    } catch (x) { b.disabled = false; recado(explica(x)); } };
}

/* ---------- rotas e ações ---------- */
function rota() {
  const r = decodeURIComponent(location.hash.slice(1)), al = /^aula-(.+?)-cena-(\d+)$/.exec(r);
  if (r === 'privacidade') { fecharAula(); return privacidade(), scrollTo(0, 0); }
  if (eu.fase === 'carregando') return;
  if (eu.fase === 'fora') { fecharAula(); return capa(); }
  raiz.classList.remove('voltando');
  if (eu.fase === 'semPedido') { fecharAula(); return pedido(); }
  if (eu.fase !== 'aprovado') { fecharAula(); return espera(); }
  if (al) { const a = aulas.find(x => x.id === al[1]); if (a) { if (!$('.miolo')) modulo(MODULOS.find(m => m.id === a.modulo) || MODULOS[0]); return void abrirAula(a, Math.min(a.cenas.length, Math.max(1, +al[2]))); } }
  fecharAula();
  const m = MODULOS.find(x => r === x.id || r === x.id + '-atividades');
  const ped = /^painel-pedido-(.+)$/.exec(r);
  if (m) modulo(m, r.endsWith('-atividades'));
  else if (r === 'conta') conta();
  else if (eu.admin && ped) { alvo = ped[1]; painel().catch(x => recado(explica(x))); }
  else if (eu.admin && (r === 'painel' || r === 'painel-aulas')) painel(r === 'painel-aulas').catch(x => recado(explica(x)));
  else inicio();
  scrollTo(0, 0);
}
addEventListener('hashchange', rota);

const acoes = {
  async entrar(b) { b.disabled = true; guarda.set('entrou', 1); try { await dados.entrar(); } catch (e) { guarda.set('entrou', null); erroCapa(explica(e)); } b.disabled = false; },
  solicitar(b) { return acoes.entrar(b); },
  tema() { tema(raiz.dataset.tema === 'claro' ? 'escuro' : 'claro'); },
  async sair() { await salvarJa(); guarda.set('entrou', null); await dados.sair(); location.hash = ''; },
  trocar() { return acoes.sair(); },
  async verificar(b) { b.disabled = true; b.textContent = 'Verificando…'; try { const antes = eu.fase, n = await dados.atualizar(); if (n.fase === antes) recado(antes === 'pendente' ? 'Seu pedido ainda está na fila.' : 'Nada mudou por enquanto.'); await chegou(n); } catch (e) { recado(explica(e)); rota(); } },
  voltar() { history.length > 1 ? history.back() : location.hash = 'inicio'; },
  recarregar() { const x = location.hash; fecharAula(); location.hash = 'inicio'; setTimeout(() => location.hash = x, 50); },
  concluir() { const a = aulas.find(x => x.id === aberta?.id); if (!a) return; const p = pa(a.id); p.concluida = !p.concluida; marcaBotao(a); salvarLogo(300); },
  async excluir() { if (!await confirma('Excluir sua conta?', 'O cadastro e todo o seu progresso são apagados e não podem ser recuperados. O Google vai pedir que você confirme quem é.', 'Excluir conta', true)) return; try { sujo = false; clearTimeout(tSalva); await dados.excluirConta(); guarda.set('entrou', null); location.hash = ''; recado('Conta excluída.'); } catch (e) { recado(explica(e)); } },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-acao]'); if (b && acoes[b.dataset.acao]) acoes[b.dataset.acao](b); });

async function chegou(n) {
  const entrou = n.fase === 'aprovado' && (eu.fase !== 'aprovado' || eu.uid !== n.uid);
  if (n.uid !== eu.uid) { prog = { aulas: {} }; aulas = []; sujo = false; clearTimeout(tSalva); chaveDasAulas = undefined; }
  eu = n; guarda.set('entrou', n.fase === 'fora' ? null : 1);
  if (entrou) {
    raiz.classList.remove('voltando'); tela.innerHTML = '<p class="carregando" role="status">Carregando suas aulas…</p>';
    try { const [l, p] = await Promise.all([dados.aulas(), dados.lerProgresso()]); if (eu !== n) return; aulas = l; prog = { ...p, aulas: p.aulas || {} }; if (prog.tema) tema(prog.tema, false); }
    catch (e) { eu = { ...n, fase: 'erro' }; }
    if (n.admin) dados.contarPedidos().then(q => { pedidos = q; if (!aberta && !/^#painel/.test(location.hash)) rota(); }).catch(() => {});
  }
  rota();
}
tema(raiz.dataset.tema, false);
dados.iniciar(n => chegou(n));
rota();
