# Couto e Andrade: Imunologia Ilustrada

Site da Monitoria de Imunologia, Medicina, Universidade Federal do Tocantins (UFT).
Vinícius Santos de Andrade e Mauro Junior Couto Costa.

As aulas em `aulas/` estão criptografadas. Só abrem no site, para alunos aprovados.

## Aprovar alunos

O pedido chega ao e-mail dos monitores com o botão "Aprovar ou recusar". Também dá para abrir o site com a conta dos monitores e ir em **Painel**, onde é possível aprovar vários de uma vez, bloquear e remover.

## Adicionar uma aula

1. No site, com a conta dos monitores, abra **Painel**, **Aulas**, **Adicionar aula**.
2. Escolha o HTML original do programa. O site retira as falas de professor e a edição de textos, e criptografa o arquivo.
3. Preencha módulo (N1.1 ou N1.2), número, título, resumo e imagem, e salve.
4. Baixe o arquivo `.bin` gerado e envie para a pasta `aulas` deste repositório.
5. Espere um ou dois minutos e toque em **Publicar aula**.

Nunca envie o HTML original para este repositório: ele é público.

## Trocar uma aula

Em **Painel**, **Aulas**, toque em **Editar**, escolha o novo HTML e siga os mesmos passos. O arquivo tem o mesmo nome e substitui o anterior.

## Onde fica cada coisa

- `js/config.js`: módulos, quantidade de espaços "Em breve" e ligação com o Firebase
- `configuracao/firestore.rules`: quem pode ler e gravar cada dado
- `configuracao/avisos-por-email/`: envio dos e-mails de pedido e de liberação (Google Apps Script)
