const express = require('express');
const { upload } = require('../middleware/upload');
const ctrl = require('../controllers/documentos.controller');

const router = express.Router();

/**
 * @openapi
 * /api/documentos:
 *   get:
 *     summary: Lista documentos de movimentação
 *     tags: [Documentos]
 *     parameters:
 *       - in: query
 *         name: mes
 *         schema: { type: string, example: "2026-07" }
 *         description: Filtra pelo mês (YYYY-MM)
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pendentes, completos] }
 *     responses:
 *       200:
 *         description: Lista de documentos
 */
router.get('/', ctrl.listar);

/**
 * @openapi
 * /api/documentos/meses:
 *   get:
 *     summary: Lista os meses (YYYY-MM) que possuem documentos cadastrados
 *     tags: [Documentos]
 *     responses:
 *       200:
 *         description: Array de strings YYYY-MM
 */
router.get('/meses', ctrl.listarMeses);

/**
 * @openapi
 * /api/documentos:
 *   post:
 *     summary: Cadastra um novo documento (foto + tipo + observação)
 *     tags: [Documentos]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               foto: { type: string, format: binary }
 *               tipo: { type: string }
 *               obs: { type: string }
 *     responses:
 *       201:
 *         description: Documento criado
 *       400:
 *         description: Dados inválidos
 */
router.post('/', upload.single('foto'), ctrl.criar);

/**
 * @openapi
 * /api/documentos/{id}:
 *   patch:
 *     summary: Marca/desmarca um item do checklist (sistema ou caixa)
 *     tags: [Documentos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               campo: { type: string, enum: [sistema, caixa] }
 *               valor: { type: boolean }
 *     responses:
 *       200:
 *         description: Documento atualizado
 *       404:
 *         description: Não encontrado
 */
router.patch('/:id', express.json(), ctrl.atualizarChecklist);

/**
 * @openapi
 * /api/documentos/{id}:
 *   delete:
 *     summary: Remove um documento (e sua foto) do controle
 *     tags: [Documentos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204:
 *         description: Removido com sucesso
 *       404:
 *         description: Não encontrado
 */
router.delete('/:id', ctrl.remover);

module.exports = router;