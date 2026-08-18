# Controle de Movimentação de Documentos

Sistema para registrar a movimentação de documentos com **comprovação por foto** e **checklist duplo de conferência**. Desenvolvido para a Nova Varonil.

## O problema

Documento que circula entre setores se perde, e quando some ninguém sabe em que ponto da cadeia ele parou. Registrar só o texto não resolve — sem prova visual, o registro vira palavra contra palavra.

## A solução

Cada movimentação registra:

- **Tipo do documento** e observação livre
- **Foto obrigatória** — a comprovação visual é o núcleo do registro, não um anexo opcional
- **Checklist duplo** — dois campos independentes (`sistema` e `caixa`) marcam onde o documento foi conferido, permitindo ver rapidamente o que foi lançado no sistema mas não conferido fisicamente, e vice-versa
- **Data e hora** com fuso horário (`TIMESTAMPTZ`)

O índice em `criado_em DESC` mantém rápida a consulta que a operação mais faz: ver as últimas movimentações.

## Stack

- Node.js + Express
- PostgreSQL (driver `pg`, SQL parametrizado)
- Multer para upload das fotos
- Swagger (`swagger-jsdoc` + `swagger-ui-express`) para documentação da API
- Front-end em HTML, CSS e JavaScript, servido pela própria API

## Estrutura

```
src/
├── server.js                    # ponto de entrada
├── app.js                       # Express, middlewares e rotas
├── swagger.js                   # configuração da documentação
├── controllers/documentos.controller.js
├── routes/documentos.routes.js
├── middleware/upload.js         # Multer
└── db/
    ├── pool.js                  # conexão
    ├── schema.sql               # estrutura das tabelas
    └── migrate.js               # aplica o schema
```

## Como rodar

```bash
npm install
cp .env.exemple .env    # preencha a conexão com o PostgreSQL
npm run migrate         # cria as tabelas
npm run dev
```

A documentação da API fica disponível em `/api-docs` depois que o servidor sobe.

## Requisitos

Node.js 18 ou superior.
