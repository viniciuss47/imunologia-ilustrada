// Avisos por e-mail da Imunologia Ilustrada. Roda na conta dos monitores, a cada 5 minutos.
// Execute "instalar" uma vez para ligar.
const PROJETO = 'imunologia-ilustrada';
const SITE = 'https://viniciuss47.github.io/imunologia-ilustrada/';

const NOME = 'Couto e Andrade: Imunologia Ilustrada';
const BASE = 'https://firestore.googleapis.com/v1/projects/' + PROJETO + '/databases/(default)/documents';

function instalar() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('verificar').timeBased().everyMinutes(5).create();
  verificar();
}

function verificar() {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(1000)) return;
  try { avisarMonitores(); avisarAlunos(); } finally { trava.releaseLock(); }
}

function avisarMonitores() {
  const novos = buscar('pendente', 'avisadoAdmin');
  if (!novos.length || MailApp.getRemainingDailyQuota() < 1) return;
  const linhas = novos.map(p => '<tr><td style="padding:14px 0;border-bottom:1px solid #e3cdd5"><b>' + limpa(p.nome) + '</b>, ' + limpa(p.turma) + '<br>' + limpa(p.email) +
    (/@([\w-]+\.)*uft\.edu\.br$/i.test(p.email) ? '' : '<br><b style="color:#a3360f">E-mail fora da UFT</b>') +
    '<br><a href="' + SITE + '#painel-pedido-' + p.id + '" style="display:inline-block;margin-top:10px;background:#7d2342;color:#fff;padding:10px 18px;border-radius:99px;text-decoration:none">Aprovar ou recusar</a></td></tr>').join('');
  const assunto = novos.length === 1 ? 'Pedido de acesso: ' + novos[0].nome + ', ' + novos[0].turma : novos.length + ' pedidos de acesso';
  enviar(Session.getEffectiveUser().getEmail(), assunto, 'Há pedidos de acesso esperando em ' + SITE + '#painel', '<table style="width:100%;max-width:520px;border-collapse:collapse">' + linhas + '</table>');
  novos.forEach(p => marcar(p.id, 'avisadoAdmin'));
}

function avisarAlunos() {
  buscar('aprovado', 'avisadoAluno').forEach(p => {
    if (MailApp.getRemainingDailyQuota() < 3) return; // o restante sai no dia seguinte
    enviar(p.email, 'Seu acesso foi liberado', 'Olá, ' + p.nome + '! Seu acesso às aulas foi liberado. Entre com esta mesma conta em ' + SITE,
      '<p>Olá, ' + limpa(p.nome) + '!</p><p>Seu acesso às aulas foi liberado. Entre com esta mesma conta do Google.</p><p><a href="' + SITE + '" style="display:inline-block;background:#7d2342;color:#fff;padding:12px 22px;border-radius:99px;text-decoration:none">Abrir as aulas</a></p>');
    marcar(p.id, 'avisadoAluno');
  });
}

function enviar(para, assunto, texto, html) {
  MailApp.sendEmail({ to: para, subject: assunto, body: texto, htmlBody: '<div style="font:16px/1.5 Arial,sans-serif;color:#2b1021">' + html + '</div>', name: NOME });
}

function limpa(s) { return String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); }

function chamar(url, metodo, corpo) {
  const r = UrlFetchApp.fetch(url, { method: metodo, contentType: 'application/json', payload: JSON.stringify(corpo), muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Goog-User-Project': PROJETO } });
  if (r.getResponseCode() >= 300) throw new Error('Firestore ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText());
}

function buscar(status, campo) {
  const igual = (f, v) => ({ fieldFilter: { field: { fieldPath: f }, op: 'EQUAL', value: v } });
  const r = chamar(BASE + ':runQuery', 'post', { structuredQuery: { from: [{ collectionId: 'usuarios' }], limit: 60,
    where: { compositeFilter: { op: 'AND', filters: [igual('status', { stringValue: status }), igual(campo, { booleanValue: false })] } } } });
  return r.filter(x => x.document).map(x => { const f = x.document.fields; return { id: x.document.name.split('/').pop(), nome: f.nome.stringValue, turma: f.turma.stringValue, email: f.email.stringValue }; });
}

function marcar(id, campo) {
  chamar(BASE + '/usuarios/' + encodeURIComponent(id) + '?updateMask.fieldPaths=' + campo + '&currentDocument.exists=true', 'patch', { fields: { [campo]: { booleanValue: true } } });
}
