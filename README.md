# PM Anchieta CHOQUE — Questionário

## O que este projeto faz
- 10 questões, uma por tela.
- O candidato não consegue voltar.
- A resposta é enviada ao servidor antes de liberar a próxima.
- O gabarito NÃO é enviado ao navegador.
- O candidato nunca recebe a nota/acertos.
- Os resultados ficam armazenados no servidor em `data/results.json`.
- Área administrativa em `/admin.html`, protegida por senha.
- Logo: coloque sua imagem oficial em `public/logo.png`.

## Rodar no computador
1. Instale Node.js 18+.
2. Abra o terminal nesta pasta.
3. Rode:
   npm install
4. Defina uma senha administrativa:
   Windows PowerShell: `$env:ADMIN_PASSWORD="SUA-SENHA-FORTE"`
   Linux/macOS: `export ADMIN_PASSWORD="SUA-SENHA-FORTE"`
5. Rode:
   npm start
6. Abra:
   http://localhost:3000
7. Para resultados:
   http://localhost:3000/admin.html

## Colocar na internet
Este projeto precisa de um serviço que execute Node.js (não é apenas um site estático), porque o servidor guarda as respostas e mantém o gabarito fora do navegador.

No provedor escolhido:
- Build/Install: `npm install`
- Start: `npm start`
- Environment variable: `ADMIN_PASSWORD` = uma senha forte.

IMPORTANTE: o arquivo `data/results.json` precisa estar em armazenamento persistente no provedor. Se o provedor apagar o disco ao reiniciar, os resultados serão perdidos. Para uso contínuo, troque esse armazenamento por PostgreSQL/Supabase ou um volume persistente.

## Segurança
A senha administrativa não deve ser colocada no HTML/JavaScript. Ela fica em variável de ambiente no servidor.
Esta versão é adequada para um processo seletivo de GTA RP, mas não deve ser tratada como sistema de alta segurança. Para produção mais robusta, use banco de dados, autenticação administrativa e HTTPS.

## Logo
Não foi incluída uma logo oficial para evitar inventar ou reproduzir incorretamente um brasão. Coloque a imagem que você usa no RP em:
`public/logo.png`
Ideal: PNG quadrado, fundo transparente, 512x512 ou maior.
