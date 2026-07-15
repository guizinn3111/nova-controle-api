const fs = require('fs');
const path = require('path');
const pool = require('../db/pool');
const { UPLOADS_DIR } = require('../middleware/upload');

function paraJSON(row) {
  return {
    id: row.id,
    tipo: row.tipo,
    obs: row.obs,
    foto: row.foto_arquivo ? `/uploads/${row.foto_arquivo}` : null,
    sistema: row.sistema,
    caixa: row.caixa,
    criadoEm: row.criado_em
  };
}

// GET /api/documentos?mes=2026-07&status=pendentes|completos
async function listar(req, res) {
  try {
    const { mes, status } = req.query;
    const condicoes = [];
    const valores = [];

    if (mes) {
      valores.push(mes);
      condicoes.push(`to_char(criado_em, 'YYYY-MM') = $${valores.length}`);
    }
    if (status === 'pendentes') {
      condicoes.push('NOT (sistema AND caixa)');
    } else if (status === 'completos') {
      condicoes.push('(sistema AND caixa)');
    }

    const where = condicoes.length ? `WHERE ${condicoes.join(' AND ')}` : '';
    const { rows } = await pool.query(
      `SELECT * FROM documentos ${where} ORDER BY criado_em DESC`,
      valores
    );
    res.json(rows.map(paraJSON));
  } catch (err) {
    console.error('Erro ao listar documentos:', err);
    res.status(500).json({ erro: 'Erro ao consultar documentos: ' + err.message });
  }
}

// GET /api/documentos/meses -> meses distintos com documentos, para popular o filtro
async function listarMeses(req, res) {
  try {
    const { rows } = await pool.query(
      `SELECT DISTINCT to_char(criado_em, 'YYYY-MM') AS mes
       FROM documentos ORDER BY mes DESC`
    );
    res.json(rows.map(r => r.mes));
  } catch (err) {
    console.error('Erro ao listar meses:', err);
    res.status(500).json({ erro: 'Erro ao consultar meses: ' + err.message });
  }
}

// POST /api/documentos  (multipart/form-data: foto, tipo, obs)
async function criar(req, res) {
  try {
    const { tipo, obs } = req.body;
    if (!tipo || !tipo.trim()) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(400).json({ erro: 'O campo "tipo" é obrigatório.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO documentos (tipo, obs, foto_arquivo)
       VALUES ($1, $2, $3) RETURNING *`,
      [tipo.trim(), (obs || '').trim() || null, req.file ? req.file.filename : null]
    );
    res.status(201).json(paraJSON(rows[0]));
  } catch (err) {
    console.error('Erro ao criar documento:', err);
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(500).json({ erro: 'Erro ao salvar documento: ' + err.message });
  }
}

// PATCH /api/documentos/:id   body: { campo: "sistema" | "caixa", valor: boolean }
async function atualizarChecklist(req, res) {
  try {
    const { id } = req.params;
    const { campo, valor } = req.body;

    if (!['sistema', 'caixa'].includes(campo) || typeof valor !== 'boolean') {
      return res.status(400).json({ erro: 'Envie { campo: "sistema"|"caixa", valor: boolean }.' });
    }

    const { rows } = await pool.query(
      `UPDATE documentos SET ${campo} = $1 WHERE id = $2 RETURNING *`,
      [valor, id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Documento não encontrado.' });
    }
    res.json(paraJSON(rows[0]));
  } catch (err) {
    console.error('Erro ao atualizar checklist:', err);
    res.status(500).json({ erro: 'Erro ao atualizar documento: ' + err.message });
  }
}

// DELETE /api/documentos/:id
async function remover(req, res) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      'DELETE FROM documentos WHERE id = $1 RETURNING foto_arquivo',
      [id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ erro: 'Documento não encontrado.' });
    }

    const caminhoFoto = rows[0].foto_arquivo ? path.join(UPLOADS_DIR, rows[0].foto_arquivo) : null;
    if (caminhoFoto) {
      fs.unlink(caminhoFoto, (err) => {
        if (err) console.warn('Não foi possível apagar o arquivo de foto:', err.message);
      });
    }

    res.status(204).send();
  } catch (err) {
    console.error('Erro ao remover documento:', err);
    res.status(500).json({ erro: 'Erro ao remover documento: ' + err.message });
  }
}

module.exports = { listar, listarMeses, criar, atualizarChecklist, remover };