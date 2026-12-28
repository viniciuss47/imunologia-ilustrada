// Configuração do site. A chave web do Firebase identifica o projeto e pode ficar pública:
// quem protege os dados são as regras em configuracao/firestore.rules.
export const firebase = {
  apiKey: 'AIzaSyBKUJMjDDVDwdv9NwFG2V59MFFG1MZ-PXo',
  authDomain: 'imunologia-ilustrada.firebaseapp.com',
  projectId: 'imunologia-ilustrada',
  appId: '1:426292953280:web:1582516c6df57959f56d25',
};

export const ADMIN = 'viniciusmaurex@gmail.com';

// Módulos na ordem em que aparecem. "vagas" é o total de espaços; os que sobram viram "Em breve".
// "sempre" é o mínimo de espaços "Em breve" mostrados mesmo quando as vagas acabam.
export const MODULOS = [
  { id: 'n1-1', nome: 'N1.1', vagas: 7, sempre: 0 },
  { id: 'n1-2', nome: 'N1.2', vagas: 3, sempre: 1 },
];

export const REPOSITORIO = 'viniciuss47/imunologia-ilustrada';
