# GymForceproject

Sistema de academia com frontend em HTML, Sass e JavaScript, backend REST em Express e banco MySQL.

## Funcionalidades

- Cadastro e listagem de alunos.
- Cadastro e listagem de professores.
- Cadastro e listagem de modalidades separadas por professor.
- Matricula de alunos em modalidades.
- Confirmacao de email para alunos e professores.
- Interface futurista com Sass organizado em variaveis, base, layout e componentes.

## Estrutura

```text
database/schema.sql          Script de criacao do banco MySQL
public/index.html            Interface principal
public/js/api.js             Cliente REST reaproveitavel
public/js/app.js             Controle de tela, formularios e tabelas
public/scss/                 Sass modular
public/css/main.css          CSS compilado
src/config/                  Banco e email
src/routes/                  Rotas REST por recurso
src/middlewares/             Tratamento de erros
src/utils/                   Funcoes reaproveitaveis
server.js                    Entrada da aplicacao
```

## Como rodar

1. Instale as dependencias:

```bash
npm install
```

2. Crie o banco no MySQL:

```bash
mysql -u root -p < database/schema.sql
```

3. Copie o arquivo de ambiente:

```bash
cp .env.example .env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

4. Ajuste as variaveis de banco no `.env`.

5. Rode o projeto:

```bash
npm start
```

Acesse `http://localhost:3333`.

## Email

Para envio real de confirmacao, configure `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS` e `MAIL_FROM` no `.env`.

Se o SMTP nao estiver configurado, o sistema ainda cadastra o aluno ou professor e imprime o link de confirmacao no terminal. Isso facilita teste local.

## Rotas REST

```text
GET    /api/health
GET    /api/students
GET    /api/students/:id
POST   /api/students
PUT    /api/students/:id
DELETE /api/students/:id

GET    /api/teachers
POST   /api/teachers
PUT    /api/teachers/:id
DELETE /api/teachers/:id

GET    /api/modalities
POST   /api/modalities
PUT    /api/modalities/:id
DELETE /api/modalities/:id

GET    /api/enrollments
POST   /api/enrollments
PATCH  /api/enrollments/:id/status

GET    /api/email/confirm?token=TOKEN
```

## Imagens e icones

A imagem principal usa Unsplash, que possui imagens gratuitas. Para icones, voce pode usar bibliotecas gratuitas como Lucide, Font Awesome Free ou Bootstrap Icons. O projeto atual evita dependencia de icones externos para continuar funcionando mesmo sem CDN.
