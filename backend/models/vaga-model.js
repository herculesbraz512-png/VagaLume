const db = require('../db');

function listar({ area, modalidade, salarioMin, status } = {}) {
  let sql = `
    SELECT v.id, v.empresa_id, v.titulo, v.area, v.modalidade, v.salario, v.status,
           e.nome AS empresa, e.cidade
    FROM vagas v
    INNER JOIN empresas e ON e.id = v.empresa_id
    WHERE 1 = 1
  `;
  const params = [];

  if (area) {
    sql += ' AND v.area LIKE ?';
    params.push(`%${area}%`);
  }
  if (modalidade) {
    sql += ' AND v.modalidade = ?';
    params.push(modalidade);
  }
  if (salarioMin !== undefined && salarioMin !== '' && !isNaN(Number(salarioMin))) {
    sql += ' AND v.salario >= ?';
    params.push(Number(salarioMin));
  }
  if (status) {
    sql += ' AND v.status = ?';
    params.push(status);
  }

  sql += ' ORDER BY v.id DESC';
  return db.prepare(sql).all(...params);
}

function buscarPorId(id) {
  return db
    .prepare(`
      SELECT v.id, v.empresa_id, v.titulo, v.area, v.modalidade, v.salario, v.status,
             e.nome AS empresa, e.cidade
      FROM vagas v
      INNER JOIN empresas e ON e.id = v.empresa_id
      WHERE v.id = ?
    `)
    .get(id);
}

function criar({ empresa_id, titulo, area, modalidade, salario, status = 'aberta' }) {
  const info = db
    .prepare('INSERT INTO vagas (empresa_id, titulo, area, modalidade, salario, status) VALUES (?, ?, ?, ?, ?, ?)')
    .run(empresa_id, titulo, area, modalidade, salario, status);
  return buscarPorId(info.lastInsertRowid);
}

function atualizar(id, { titulo, area, modalidade, salario, status }) {
  const info = db
    .prepare('UPDATE vagas SET titulo = ?, area = ?, modalidade = ?, salario = ?, status = ? WHERE id = ?')
    .run(titulo, area, modalidade, salario, status, id);
  return info.changes > 0 ? buscarPorId(id) : null;
}

function deletar(id) {
  const info = db.prepare('DELETE FROM vagas WHERE id = ?').run(id);
  return info.changes > 0;
}

module.exports = { listar, buscarPorId, criar, atualizar, deletar };
