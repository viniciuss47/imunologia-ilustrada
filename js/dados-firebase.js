// Contas, aprovações e progresso no Firebase.
import { initializeApp, getAuth, GoogleAuthProvider, signInWithPopup, reauthenticateWithPopup, onAuthStateChanged, signOut, deleteUser,
  getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where, orderBy, serverTimestamp } from './firebase.js?v=24e44c50';
import { firebase, ADMIN } from './config.js?v=24e44c50';

const app = initializeApp(firebase), auth = getAuth(app), db = getFirestore(app);
auth.languageCode = 'pt-BR';
const google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });
const eu = () => auth.currentUser;
const lista = s => s.docs.map(d => ({ id: d.id, ...d.data() }));

async function situacao(u) {
  if (!u) return { fase: 'fora' };
  const base = { uid: u.uid, email: u.email, nomeGoogle: u.displayName || '' };
  if (u.email === ADMIN && u.emailVerified) return { ...base, fase: 'aprovado', admin: true, nome: 'monitores', turma: '' };
  const d = await getDoc(doc(db, 'usuarios', u.uid));
  if (!d.exists()) return { ...base, fase: 'semPedido' };
  const p = d.data();
  return { ...base, nome: p.nome, turma: p.turma, fase: p.status };
}

export const iniciar = cb => onAuthStateChanged(auth, async u => { try { cb(await situacao(u)); } catch (e) { cb({ fase: 'erro', erro: e }); } });
export const atualizar = () => situacao(eu());
export const entrar = () => signInWithPopup(auth, google);
export const sair = () => signOut(auth);

export const pedir = ({ nome, turma }) => setDoc(doc(db, 'usuarios', eu().uid), {
  nome, turma, email: eu().email, status: 'pendente', avisadoAdmin: false, avisadoAluno: false, pedidoEm: serverTimestamp() });

export const aulas = async () => lista(await getDocs(query(collection(db, 'aulas'), orderBy('ordem'))));
export const chave = async () => { const d = await getDoc(doc(db, 'chaves', 'aulas')); return d.exists() ? d.data().valor : null; };

export const lerProgresso = async () => { const d = await getDoc(doc(db, 'progresso', eu().uid)); return d.exists() ? d.data() : {}; };
export const salvarProgresso = p => setDoc(doc(db, 'progresso', eu().uid), { ...p, salvoEm: serverTimestamp() });

export async function excluirConta() {
  await reauthenticateWithPopup(eu(), google);
  await deleteDoc(doc(db, 'progresso', eu().uid));
  await deleteDoc(doc(db, 'usuarios', eu().uid));
  await deleteUser(eu());
}

// Painel dos monitores
export const pessoas = async () => lista(await getDocs(collection(db, 'usuarios'))).map(p => ({ ...p, pedidoEm: p.pedidoEm?.toMillis?.() || 0 }));
export const contarPedidos = async () => (await getDocs(query(collection(db, 'usuarios'), where('status', '==', 'pendente')))).size;
export const mudarStatus = (id, status) => updateDoc(doc(db, 'usuarios', id), { status, avisadoAluno: status !== 'aprovado', decididoEm: serverTimestamp() });
export async function remover(id) { await deleteDoc(doc(db, 'progresso', id)); await deleteDoc(doc(db, 'usuarios', id)); }
export const salvarAula = ({ id, ...a }) => setDoc(doc(db, 'aulas', id), a);
export const apagarAula = id => deleteDoc(doc(db, 'aulas', id));
export const guardarChave = valor => setDoc(doc(db, 'chaves', 'aulas'), { valor });
