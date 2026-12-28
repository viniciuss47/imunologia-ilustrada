// Prepara um programa para os alunos e o protege com criptografia.
// Usado pelo painel (no navegador) e pela montagem inicial do site.

const TEXTO = /"((?:[^"\\]|\\.)*)"/g;
const LISTA = /\b(notas?|notes):\[((?:"(?:[^"\\]|\\.)*",?\s*)+)\]/g;
// Orientações para quem dá a aula. Referências, fontes e aprofundamentos ficam.
const SO_DO_PROFESSOR = /^(fala|sugestão|resumo no quadro|pergunta para a turma|comece pel|cor da aula)|\bturma\b|\bem aula\b/i;

function decodifica(s) {
  try { return JSON.parse('"' + s.replace(/\\'/g, "'").replace(/\\u\{([0-9a-f]+)\}/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\\x([0-9a-f]{2})/gi, '\\u00$1') + '"'); }
  catch { return s; }
}

/** Devolve { html, retiradas, avisos }. O arquivo original não é alterado. */
export function prepararPrograma(html) {
  const avisos = [];
  let retiradas = 0;
  html = html.replace(LISTA, (tudo, nome, miolo) => {
    const itens = [...miolo.matchAll(TEXTO)].map(m => m[0]);
    const ficam = itens.filter(i => !SO_DO_PROFESSOR.test(decodifica(i.slice(1, -1))));
    retiradas += itens.length - ficam.length;
    return ficam.length === itens.length ? tudo : `${nome}:[${ficam.join(',')}]`;
  });
  const troca = (o, de, para) => {
    const novo = html.replace(de, para);
    if (novo === html) avisos.push(o);
    html = novo;
  };
  troca('título das notas', '<h2 class="h">Notas do palestrante</h2>', '<h2 class="h">Notas e referências</h2>');
  troca('botão de notas', /(<button id="bNotes"[^>]*><span>)Notas(<\/span>)/, '$1Notas e referências$2');
  troca('menu de opções', /(<button id="bEd"[^>]*>)Edição /, '$1Opções ');
  troca('botão de editar', '<button id="bEdit"', '<button id="bEdit" hidden');
  troca('ação de editar', /bEdit\(\)\{[\w$]+\(![\w$]+\),/, 'bEdit(){');
  troca('atalho de editar', /\be:[\w$]+\.bEdit,/, '');
  troca('ajuda do atalho', '<tr><td><kbd>E</kbd></td><td>Editar textos</td></tr>', '');
  html = html.replace(/<meta name="claude:search"[^>]*>\s*/, '');
  html = html.replace('</head>', '<style>#bEdit,#eb{display:none!important}#notesBody ul:empty::after{content:"Sem notas nesta etapa."}</style></head>');
  return { html, retiradas, avisos };
}

const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const importa = (k, uso) => crypto.subtle.importKey('raw', deB64(k), 'AES-GCM', false, [uso]);
const passa = async (dados, fluxo) => new Uint8Array(await new Response(new Blob([dados]).stream().pipeThrough(fluxo)).arrayBuffer());

export const novaChave = () => b64(crypto.getRandomValues(new Uint8Array(32)));

export async function proteger(texto, chave) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const zip = await passa(new TextEncoder().encode(texto), new CompressionStream('gzip'));
  const cif = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await importa(chave, 'encrypt'), zip));
  const saida = new Uint8Array(12 + cif.length);
  saida.set(iv); saida.set(cif, 12);
  return saida;
}

export async function abrir(bytes, chave) {
  const zip = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, await importa(chave, 'decrypt'), bytes.slice(12));
  return new TextDecoder().decode(await passa(zip, new DecompressionStream('gzip')));
}

export async function impressao(bytes) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...h.slice(0, 5)].map(x => x.toString(16).padStart(2, '0')).join('');
}
