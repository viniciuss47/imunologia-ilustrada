// Modo de toque (celular e tablet): a aula ocupa a tela toda e as funções ficam num painel só.
// No tablet deitado, o texto fica à esquerda e as legendas (etapas e ordem dos eventos), à direita.
// Age por fora, na página da aula já aberta, sem alterar os programas.

export const ehCelular = () => matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 540;
export const ehTablet = () => { const m = Math.min(screen.width, screen.height); return matchMedia('(pointer:coarse)').matches && m > 540 && m <= 1040; };
export const ehToque = () => ehCelular() || ehTablet();
export const instalado = () => navigator.standalone === true || !document.fullscreenElement && matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
export const ehIPhone = () => /iPhone|iPod/.test(navigator.userAgent);
export const temTelaCheia = () => !!document.documentElement.requestFullscreen && !ehIPhone();

const ESTILO = `
html.cel{--jp:106px;--at:clamp(200px,32vh,330px);--se:var(--sl,0px);--sd:var(--sr,0px);--sc:var(--st,0px);--sf:var(--sb,0px)}
.cel #zoom,.cel #eb{display:none!important}
/* a barra de cima some, mas a altura dela diz ao programa onde a área livre começa */
.cel #top,.cel #tabs{display:block!important;visibility:hidden!important;pointer-events:none!important;position:fixed!important;left:0!important;right:0!important;top:0!important;height:var(--vt,0px)!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;overflow:hidden!important}
.cel #top *,.cel #tabs *{visibility:hidden!important}
.cel #clk{position:static!important;display:block;background:none;border:0;box-shadow:none;padding:0;margin-top:2px;font-size:14px;font-weight:600}.cel #clk small{display:inline!important}
.cel #cap .hd{position:relative;padding-right:54px!important}
#celFecha,#celAbre,#celNotas{display:none}
.cel #celFecha,.cel #celNotas{display:grid;place-items:center;position:absolute;right:4px;top:4px;width:44px;height:44px;border:0;background:none;color:inherit}
.cel #celFecha svg,.cel #celNotas svg,.cel #celAbre svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.cel .notext #celAbre{display:inline-flex;align-items:center;gap:6px;position:fixed;z-index:21;min-height:44px;padding:0 14px 0 10px;border:1px solid var(--ln);border-radius:12px;background:var(--pn);color:var(--ink);font-weight:600;font-size:15px;box-shadow:var(--sh)}
.cel .cel-gl #celAbre,.cel .adet #celAbre,.cel .foc #celAbre,.cel .notes #celAbre{display:none!important}
.cel #notesP{padding-right:48px!important}
.cel #aH{padding:calc(10px + var(--sc)) calc(12px + var(--sd)) 8px calc(12px + var(--se))!important}.cel #aG{padding-left:calc(12px + var(--se))!important;padding-right:calc(12px + var(--sd))!important}.cel #aM{padding:0 calc(12px + var(--sd)) calc(24px + var(--sf)) calc(12px + var(--se))!important}
.cel #aBar{left:calc(8px + var(--se))!important;top:calc(8px + var(--sc))!important}
.cel #toast{bottom:calc(120px + var(--sf))!important}
@media(orientation:portrait){
.cel .adet #info{bottom:calc(8px + var(--sf))!important}
.cel #player{left:calc(8px + var(--se))!important;right:calc(8px + var(--sd))!important;bottom:calc(8px + var(--sf))!important}
.cel #cap,.cel body:not(.adet) #info,.cel #notesP{bottom:calc(var(--jp) + var(--sf))!important}
.cel #cap{height:var(--at)!important}
.cel #celAbre{left:calc(8px + var(--se));bottom:calc(var(--jp) + var(--sf))}
.cel #hud{bottom:calc(var(--at) + var(--jp) + 8px + var(--sf))!important}.cel .notext #hud{bottom:calc(var(--jp) + 52px + var(--sf))!important}
.cel body:not(.adet) #menu{bottom:calc(clamp(230px,34vh,350px) + var(--jp) + 8px + var(--sf))!important}
.cel .planning #cap,.cel .planning #notesP{bottom:calc(8px + var(--sf))!important}
.cel #center{top:calc(62px + var(--sc))!important;bottom:calc(var(--at) + 16px + var(--sf))!important}.cel .notext #center{bottom:calc(60px + var(--sf))!important}
.cel .planning #celAbre{bottom:calc(8px + var(--sf))}
.cel #hud svg text{font-size:17px}
}
`;
const SO_CELULAR = `
.cel body .lb{font-size:12.5px!important;padding:1px 6px!important;gap:4px}.cel body .lb.sub{font-size:12px!important}.cel .lb i{width:9px;height:9px}
@media(orientation:landscape){
.cel .adet #info{right:calc(8px + var(--sd))!important;top:calc(8px + var(--sc))!important;bottom:calc(8px + var(--sf))!important}.cel .adet #menu.on{left:calc(8px + var(--se))!important;right:calc(306px + var(--sd))!important}
.cel #cap,.cel body:not(.adet) #info,.cel #notesP{left:calc(8px + var(--se))!important;right:auto!important;width:var(--celt)!important;top:calc(8px + var(--sc))!important;bottom:calc(8px + var(--sf))!important;height:auto!important;max-height:none!important}
.cel{--celt:clamp(210px,31vw,280px)}
.cel #cap .hd{padding:7px 46px 6px 12px!important}.cel #cTitle{font-size:14.5px!important;line-height:1.2}.cel #clk{font-size:13px!important}.cel #celFecha svg{transform:rotate(90deg)}.cel #cap .bd{padding:8px 12px!important}
.cel #player,.cel #hud,.cel #center,.cel body:not(.adet) #menu{left:calc(16px + var(--celt) + var(--se))!important;right:calc(8px + var(--sd))!important}
.cel .notext #player,.cel .notext #hud,.cel .notext #center{left:calc(8px + var(--se))!important}
.cel .notext.foc #player,.cel .notext.notes #player{left:calc(16px + var(--celt) + var(--se))!important}
.cel #player{bottom:calc(6px + var(--sf))!important;padding:3px 6px!important;display:flex;flex-direction:row-reverse;align-items:center;gap:8px}
.cel #player .r1{flex:1;min-width:0;margin:0}.cel #player .sp,.cel #player .opt,.cel #modes span,.cel #time,.cel #player #pCh{display:none!important}.cel #sw{min-width:50px}
.cel #celAbre{left:calc(8px + var(--se));top:calc(8px + var(--sc))}
.cel #hud,.cel body:not(.adet) #menu{bottom:calc(64px + var(--sf))!important}
.cel #center{top:calc(58px + var(--sc))!important}
.cel .planning #celAbre{top:auto;bottom:calc(8px + var(--sf))}
}`;
const SO_TABLET = `
html.tab{--jp:70px;--at:clamp(230px,30vh,390px)}
.tab body .lb{font-size:13.5px}
.tab #cTitle{font-size:19px!important;line-height:1.22}.tab #cNum{display:none}
/* controles em uma linha só; por extenso, apenas o modo ligado */
.tab #player{padding:6px 10px!important;display:flex;flex-direction:row-reverse;align-items:center;gap:14px}.tab #player .r1{flex:1;min-width:0;margin:0}.tab #sw{min-width:60px}
.tab #player .sp,.tab #player .opt,.tab #time,.tab #player #pCh{display:none!important}.tab #mStep{display:inline!important;font-size:15px;font-weight:600;white-space:nowrap;padding:0 4px}
.tab #player button{height:44px;min-width:44px}.tab #modes span{display:none}
@container(min-width:680px){.tab #modes [aria-pressed=true] span{display:inline}}
#celLado,#celFechaLado{display:none}
@media(orientation:portrait){
.tab #cText,.tab #cSee{font-size:16.5px}
.tab #hud svg text{font-size:14px}
}
@media(orientation:portrait) and (min-width:700px){
.tab body:not(.planning) #cap .bd{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,34%);grid-template-rows:auto auto 1fr;column-gap:26px;align-items:start;padding:14px 20px 18px}
.tab body:not(.planning) #cStep,.tab body:not(.planning) #cST,.tab body:not(.planning) #cText{grid-column:1}.tab body:not(.planning) #cSee{grid-column:2;grid-row:1/4;margin-top:4px}
.tab #cap .hd{padding-left:20px!important}
}
@media(orientation:landscape){
.tab{--te:clamp(236px,26vw,330px);--ld:clamp(204px,21vw,264px);--e0:calc(8px + var(--se));--d0:calc(8px + var(--sd));--e1:calc(var(--e0) + var(--te) + 8px);--d1:calc(var(--d0) + var(--ld) + 8px);--alto:calc(62px + var(--sc));--pe:calc(8px + var(--sf))}
.tab #cap{left:var(--e0)!important;right:auto!important;width:var(--te)!important;top:calc(8px + var(--sc))!important;bottom:var(--pe)!important;height:auto!important;max-height:none!important}
.tab #cap .hd{padding:12px 50px 10px 16px!important}.tab #cap .bd{padding:13px 16px 16px!important}.tab #celFecha svg{transform:rotate(90deg)}
.tab body:not(.noside):not(.planning):not(.at):not(.adet) #side{display:flex!important}
.tab #side{right:var(--d0)!important;top:var(--alto)!important;bottom:var(--pe)!important;width:var(--ld)!important;scrollbar-width:none}.tab #steps{display:block!important}
.tab #side .pn{position:relative;padding:12px 13px;border-radius:14px}.tab #side section:first-child .h{padding-right:36px}
.tab #steps button{min-height:38px;align-items:center}.tab #events{max-height:none}
.tab #celFechaLado{display:grid;place-items:center;position:absolute;right:2px;top:1px;width:44px;height:42px;border:0;background:none;color:inherit}
.tab #celFechaLado svg,.tab #celLado svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.tab #celFechaLado svg{transform:rotate(-90deg)}
.tab .noside #celLado{display:inline-flex;align-items:center;gap:6px;position:fixed;z-index:19;right:var(--d0);top:var(--alto);min-height:44px;padding:0 14px 0 10px;border:1px solid var(--ln);border-radius:12px;background:var(--pn);color:var(--ink);font-weight:600;font-size:15px;box-shadow:var(--sh)}
.tab .foc #side,.tab .foc #celLado{visibility:hidden}
.tab .cel-gl #celLado,.tab .adet #celLado,.tab .planning #celLado{display:none!important}
.tab #player,.tab #hud,.tab #notesP,.tab #center{left:var(--e1)!important}.tab .notext #player,.tab .notext #hud,.tab .notext #notesP,.tab .notext #center{left:var(--e0)!important}
.tab #player,.tab #hud{right:var(--d1)!important}.tab .noside #player,.tab .noside #hud{right:var(--d0)!important}
.tab #player{bottom:var(--pe)!important}.tab #hud{bottom:calc(74px + var(--sf))!important}
.tab #notesP{right:auto!important;width:min(520px,calc(100vw - var(--e1) - 8px))!important;bottom:calc(76px + var(--sf))!important}
.tab #center{right:var(--d0)!important;top:var(--alto)!important;bottom:var(--pe)!important}
.tab body:not(.adet) #info{left:auto!important;right:var(--d0)!important;top:var(--alto)!important;bottom:auto!important;width:max(var(--ld),280px)!important;height:auto!important;max-height:calc(100% - 140px - var(--sc) - var(--sf))!important}
.tab .adet #info{right:var(--d0)!important;top:calc(8px + var(--sc))!important;bottom:var(--pe)!important}.tab .adet #menu.on{bottom:var(--pe)!important}
.tab #celAbre{left:var(--e0);top:calc(8px + var(--sc))}
}
@media(orientation:landscape) and (max-height:580px){.tab #cTitle{font-size:16px!important}.tab #cap .hd{padding:9px 48px 7px 14px!important}.tab #cap .bd{padding:9px 14px 12px!important}.tab #steps button{min-height:34px;padding:3px 5px}}`;
const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const recolhe = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const texto = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h9"/></svg>';
const lista_ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 7h10M10 12h10M10 17h10M5 7h.01M5 12h.01M5 17h.01"/></svg>';

/** Prepara a aula aberta em `quadro` (iframe). `margens` devolve as áreas seguras da tela. */
export function prepararAula(quadro, { margens, guarda, obstaculos }) {
  const j = quadro.contentWindow, d = quadro.contentDocument, app = j.__app, q = s => d.querySelector(s);
  const tablet = ehTablet(), estilo = d.createElement('style'); estilo.textContent = ESTILO + (tablet ? SO_TABLET : SO_CELULAR); d.head.append(estilo); d.documentElement.classList.add('cel'); if (tablet) d.documentElement.classList.add('tab');
  const botao = (id, rotulo, dentro, pai) => { const b = d.createElement('button'); b.id = id; b.type = 'button'; b.setAttribute('aria-label', rotulo); b.innerHTML = dentro; pai.append(b); return b; };
  q('#cap .hd').append(q('#clk'));
  // No tablet, cada posição guarda a própria escolha: deitado, texto e legendas começam abertos.
  const deitado = () => j.innerWidth > j.innerHeight, semTexto = () => d.body.classList.contains('notext'), semLado = () => d.body.classList.contains('noside');
  const chave = () => !tablet ? 'texto' : deitado() ? 'texto-deitado' : 'texto-em-pe';
  const alterna = () => { q('#bText').click(); guarda.set(chave(), semTexto() ? 'fechado' : null); medir(); };
  const alternaLado = () => { q('#bSide').click(); guarda.set('legendas', semLado() ? 'fechado' : 'aberto'); medir(); };
  const posicao = () => {
    if ((guarda.get(chave()) === 'fechado') !== semTexto()) q('#bText').click();
    if (tablet) { const g = guarda.get('legendas'), fecha = g ? g === 'fechado' : j.innerWidth < 880; if (fecha !== semLado()) q('#bSide').click(); }
  };
  botao('celFecha', 'Recolher o texto', recolhe, q('#cap .hd')).onclick = alterna;
  botao('celAbre', 'Mostrar o texto', texto + 'Texto', d.body).onclick = alterna;
  botao('celNotas', 'Fechar notas', X, q('#notesP')).onclick = () => q('#bNotes').click();
  if (tablet) {
    botao('celFechaLado', 'Recolher as legendas', recolhe, q('#side section')).onclick = alternaLado;
    botao('celLado', 'Mostrar as legendas', lista_ + 'Legendas', d.body).onclick = alternaLado;
  }

  const medir = () => { posicao(); const m = margens(), r = d.documentElement.style; for (const k of ['st', 'sr', 'sb', 'sl']) r.setProperty('--' + k, m[k] + 'px'); app.LB().forEach(l => l.w = 0);
    // Em pé, a área livre fica mais baixa que larga, para a cena não cortar nas laterais.
    const base = (d.body.classList.contains('notext') ? q('#player') : q('#cap')).getBoundingClientRect(), fim = base.height ? base.top : j.innerHeight;
    r.setProperty('--vt', (!deitado() ? Math.max(m.st + (tablet ? 54 : 0), Math.round(fim - j.innerWidth / 1.2)) : m.st + (tablet ? 54 : 30)) + 'px');
    j.dispatchEvent(new j.Event('resize')); };

  // Rótulos: nome curto e, quando dois se encostam, o de menor desvio possível.
  let lista = null; const antes = new Map();
  const livres = () => {
    const v = s => { const e = q(s); if (!e || j.getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return r.width ? r : null; };
    return ['#cap', '#player', '#celAbre', '#celLado', '#side', '#info', '#menu', '#notesP', '#hud>[data-on]'].map(v).filter(Boolean).concat(obstaculos());
  };
  let ob = [], conta = 0, vivo = true;
  const bate = (a, b, f) => a.x < b.x + b.w + f && a.x + a.w + f > b.x && a.y < b.y + b.h + f && a.y + a.h + f > b.y;
  function rotulos() {
    if (!vivo) return; j.requestAnimationFrame(rotulos);
    const L = app.LB();
    if (L !== lista) { lista = L; antes.clear(); for (const l of L) { const t = l.e.querySelector('[data-k]'); if (!tablet && t && t.textContent.includes(': ')) t.textContent = t.textContent.split(': ')[0]; l.w = 0; } return; }
    if (conta++ % 20 === 0) ob = livres().map(r => ({ x: r.left, y: r.top, w: r.width, h: r.height }));
    const m = margens(), W = j.innerWidth, H = j.innerHeight, postos = [];
    for (const l of L) {
      if (!l.on || !l.w) { antes.delete(l); continue; }
      const t = /translate\((-?[\d.]+)px, ?(-?[\d.]+)px\)/.exec(l.e.style.transform); if (!t) continue;
      const w = l.w, h = l.h, x0 = +t[1], y0 = +t[2], ant = antes.get(l) || [0, 0]; let melhor = null;
      const tenta = (dx, dy) => {
        const x = Math.min(W - m.sr - w - 4, Math.max(m.sl + 4, x0 + dx)), y = Math.min(H - m.sb - h - 4, Math.max(m.st + 4, y0 + dy)), r = { x, y, w, h };
        let c = Math.hypot((x - x0) * .8, y - y0) - (dx === ant[0] && dy === ant[1] ? 9 : 0);
        for (const p of postos) if (bate(r, p, 2)) c += 1e4; for (const p of ob) if (bate(r, p, 2)) c += 1e4;
        if (!melhor || c < melhor.c) melhor = { c, x, y, dx, dy };
      };
      tenta(ant[0], ant[1]); tenta(0, 0);
      if (melhor.c > 6) for (let a = -5; a <= 5; a++) for (let b = -4; b <= 4; b++) tenta(b * w / 3, a * (h + 3));
      antes.set(l, [melhor.dx, melhor.dy]); postos.push({ x: melhor.x, y: melhor.y, w, h });
      if (melhor.x !== x0 || melhor.y !== y0) l.e.style.transform = `translate(${melhor.x.toFixed(1)}px, ${melhor.y.toFixed(1)}px)`;
    }
  }
  j.requestAnimationFrame(() => j.requestAnimationFrame(rotulos));
  medir();
  return {
    medir, fim() { vivo = false; },
    // No glossário a aula tem barra própria; o botão do painel sai do caminho.
    glossario() { const g = /^#gloss/.test(j.location.hash) || j.getComputedStyle(q('#atlas')).display !== 'none' || d.body.classList.contains('adet'); d.body.classList.toggle('cel-gl', g); return g; },
    tablet, deitado, semTexto, semLado, alterna, alternaLado,
    // espaço ocupado pelas legendas à direita
    direita() { const e = q('#side'), b = q('#celLado'); return !tablet ? 0 : j.getComputedStyle(e).display !== 'none' ? Math.round(e.getBoundingClientRect().width) + 8 : b && j.getComputedStyle(b).display !== 'none' ? Math.round(b.getBoundingClientRect().width) + 8 : 0; },
    fechado: () => d.body.classList.contains('nolab'),
    clica: s => q(s)?.click(),
    velocidade(v) { const s = q('#pSp'); if (v) { s.value = v; s.dispatchEvent(new j.Event('change')); } return s.value; },
    qualidade: () => app.q()[0],
    seguinte() { // próxima parte ou próxima cena, quando a atual terminou
      const s = app.S(), i = app.SC.findIndex(x => x === s || x.subs?.includes(s)), c = app.SC[i]; if (!s.steps || !app.an.end || app.at.on || app.an.step < s.steps.length - 1) return null;
      const p = c.subs?.indexOf(s) ?? -1, limpo = t => String(t).replace(/\u2060/g, '');
      if (c.subs && p >= 0 && p + 1 < c.subs.length) return { nome: limpo(c.subs[p + 1].tab), vai: () => app.go(i, false, p + 1) };
      return i + 1 < app.SC.length ? { nome: limpo(app.SC[i + 1].title), vai: () => app.go(i + 1) } : null;
    },
  };
}
