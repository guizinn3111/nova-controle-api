const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Controle de Movimentação — Nova Varonil',
      version: '1.0.0',
      description: 'API para registrar documentos físicos de movimentação e conferir o checklist de fim de mês (sistema / caixa).'
    },
    servers: [{ url: '/' }]
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);