const db = require('../db');

function listarTodas() {
  return db.prepare('SELECT id, nome, area, cidade FROM empresas ORDER BY nome').all();
}

function buscarPorId(id) {
  return db.prepare('SELECT id, nome, area, cidade, usuario_id FROM empresas WHERE id = ?').get(id);
}

function criar({ nome, area, cidade, usuario_id = null }) {
  const info = db
    .prepare('INSERT INTO empresas (usuario_id, nome, area, cidade) VALUES (?, ?, ?, ?)')
    .run(usuario_id, nome, area, cidade);
  return buscarPorId(info.lastInsertRowid);
}

module.exports = { listarTodas, buscarPorId, criar };
