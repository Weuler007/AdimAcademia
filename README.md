# GymForceproject

Sistema de academia com frontend em HTML, Sass e JavaScript, backend REST em Express e banco MySQL.

## Funcionalidades

- Cadastro e listagem de alunos.
- Cadastro e listagem de professores.
- Cadastro e listagem de modalidades separadas por professor.
- Matricula de alunos em modalidades.
- Confirmacao de email para alunos e professores.
- Interface futurista com Sass organizado em variaveis, base, layout e componentes.
- Paginas separadas para alunos, professores, modalidades e matriculas.

## Estrutura

```text
database/schema.sql          Script de criacao do banco MySQL
public/index.html            Painel inicial
public/alunos.html           Pagina de registro de alunos
public/professores.html      Pagina de registro de professores
public/modalidades.html      Pagina de registro de modalidades
public/matriculas.html       Pagina de matriculas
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

Paginas principais:

```text
http://localhost:3333/alunos.html
http://localhost:3333/professores.html
http://localhost:3333/modalidades.html
http://localhost:3333/matriculas.html
http://localhost:3333/admin.html
http://localhost:3333/cadastro-sucesso.html
http://localhost:3333/professor-sucesso.html
http://localhost:3333/matricula-enviada.html
```

Ao cadastrar aluno pela tela publica, o sistema redireciona para `cadastro-sucesso.html`.
O backend tambem bloqueia cadastro de aluno/professor com email ja usado por outro membro.

## Fluxo de matricula

1. O aluno e cadastrado em `alunos.html`.
2. Em `matriculas.html`, o usuario escolhe aluno, modalidade e plano.
3. O usuario informa valor pago, forma de pagamento e referencia/comprovante.
4. A matricula fica com status `pending_release`.
5. No `admin.html`, a equipe confere o valor informado.
6. Ao clicar em `Liberar pagamento`, o sistema muda o status para `active` e cria uma entrada em `accounting_entries`.
7. A area de contabilidade no admin lista os valores liberados.

## Tela administrativa

A tela `admin.html` permite criar, editar e excluir registros. Ela envia a senha pelo cabecalho `X-Admin-Password`.

Configure no `.env`:

```text
ADMIN_PASSWORD=uma_senha_forte
```

Defina obrigatoriamente `ADMIN_PASSWORD` no `.env`; nao existe senha padrao e as rotas administrativas retornam erro se ela nao estiver configurada.

## Email

Para envio real de confirmacao, configure `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS` e `MAIL_FROM` no `.env`.

Se o SMTP nao estiver configurado, o sistema ainda cadastra o aluno ou professor e imprime o link de confirmacao no terminal. Isso facilita teste local.

## Rotas REST

```text
GET    /api/health
GET    /api/admin/check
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
DELETE /api/enrollments/:id

GET    /api/email/confirm?token=TOKEN
```

As rotas publicas de cadastro `POST` podem ser usadas pelas telas comuns. As rotas `PUT`, `PATCH` e `DELETE` exigem o cabecalho:

```text
X-Admin-Password: sua_senha
```

## Imagens e icones

A imagem principal usa Unsplash, que possui imagens gratuitas. Para icones, voce pode usar bibliotecas gratuitas como Lucide, Font Awesome Free ou Bootstrap Icons. O projeto atual evita dependencia de icones externos para continuar funcionando mesmo sem CDN.
