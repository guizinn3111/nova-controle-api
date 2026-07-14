const path = require('path');
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const documentosRoutes = require('./routes/documentos.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Frontend estático (public/index.html, css, js)
app.use(express.static(path.join(__dirname, '..', 'public')));

// Fotos enviadas
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// API
app.use('/api/documentos', documentosRoutes);

// Documentação interativa: http://localhost:3000/api-docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404 para rotas de API não encontradas
app.use('/api', (req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada.' });
});

// Tratador de erros (ex: multer - arquivo grande demais, tipo inválido)
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 400;
  res.status(status).json({ erro: err.message || 'Erro inesperado no servidor.' });
});

module.exports = app;