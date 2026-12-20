const db = require('../db');

function listarPorVaga(vagaId) {
  return db
    .prepare(`
      SELECT c.id, c.vaga_id, c.candidato_id, c.data, c.status,
             cand.nome AS candidato_nome, cand.email AS candidato_email, cand.area AS candidato_area, cand.resumo
      FROM candidaturas c
      INNER JOIN candidatos cand ON cand.id = c.candidato_id
      WHERE c.vaga_id = ?
      ORDER BY c.id DESC
    `)
    .all(vagaId);
}

function listarPorCandidato(candidatoId) {
  return db
    .prepare(`
      SELECT c.id, c.vaga_id, c.candidato_id, c.data, c.status,
             v.titulo AS vaga_titulo, v.modalidade, v.salario, e.nome AS empresa
      FROM candidaturas c
      INNER JOIN vagas v ON v.id = c.vaga_id
      INNER JOIN empresas e ON e.id = v.empresa_id
      WHERE c.candidato_id = ?
      ORDER BY c.id DESC
    `)
    .all(candidatoId);
}

function listarPorEmpresa(empresaId) {
  return db
    .prepare(`
      SELECT c.id, c.vaga_id, c.candidato_id, c.data, c.status,
             v.titulo AS vaga_titulo, cand.nome AS candidato_nome, cand.email AS candidato_email, cand.resumo
      FROM candidaturas c
      INNER JOIN vagas v ON v.id = c.vaga_id
      INNER JOIN candidatos cand ON cand.id = c.candidato_id
      WHERE v.empresa_id = ?
      ORDER BY c.id DESC
    `)
    .all(empresaId);
}

function listarTodas() {
  return db
    .prepare(`
      SELECT c.id, c.vaga_id, c.candidato_id, c.data, c.status,
             v.titulo AS vaga_titulo, e.nome AS empresa, cand.nome AS candidato_nome
      FROM candidaturas c
      INNER JOIN vagas v ON v.id = c.vaga_id
      INNER JOIN empresas e ON e.id = v.empresa_id
      INNER JOIN candidatos cand ON cand.id = c.candidato_id
      ORDER BY c.id DESC
    `)
    .all();
}

function buscarPorId(id) {
  return db
    .prepare(`
      SELECT c.*, v.empresa_id
      FROM candidaturas c
      INNER JOIN vagas v ON v.id = c.vaga_id
      WHERE c.id = ?
    `)
    .get(id);
}

function criar({ candidato_id, vaga_id }) {
  const hoje = new Date().toISOString().split('T')[0];
  const info = db
    .prepare('INSERT INTO candidaturas (candidato_id, vaga_id, data, status) VALUES (?, ?, ?, ?)')
    .run(candidato_id, vaga_id, hoje, 'enviada');
  return buscarPorId(info.lastInsertRowid);
}

function atualizarStatus(id, status) {
  const info = db.prepare('UPDATE candidaturas SET status = ? WHERE id = ?').run(status, id);
  return info.changes > 0 ? buscarPorId(id) : null;
}

function deletar(id) {
  const info = db.prepare('DELETE FROM candidaturas WHERE id = ?').run(id);
  return info.changes > 0;
}

module.exports = {
  listarPorVaga,
  listarPorCandidato,
  listarPorEmpresa,
  listarTodas,
  buscarPorId,
  criar,
  atualizarStatus,
  deletar,
};
