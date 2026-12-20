const db = require('../db');

function listarTodos() {
  return db.prepare('SELECT id, nome, email, area, resumo FROM candidatos ORDER BY nome').all();
}

function buscarPorId(id) {
  return db.prepare('SELECT id, nome, email, area, resumo, usuario_id FROM candidatos WHERE id = ?').get(id);
}

module.exports = { listarTodos, buscarPorId };
