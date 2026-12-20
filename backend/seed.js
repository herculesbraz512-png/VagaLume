const bcrypt = require('bcrypt');
const db = require('./db');

db.exec(`
  DELETE FROM candidaturas;
  DELETE FROM vagas;
  DELETE FROM empresas;
  DELETE FROM candidatos;
  DELETE FROM usuarios;
`);

const insUsuario = db.prepare('INSERT INTO usuarios (email, senha_hash, papel) VALUES (?, ?, ?)');
const adminId = insUsuario.run('admin@vagalume.com', bcrypt.hashSync('admin123', 10), 'admin').lastInsertRowid;
const empUser1 = insUsuario.run('empresa@vagalume.com', bcrypt.hashSync('empresa123', 10), 'empresa').lastInsertRowid;
const empUser2 = insUsuario.run('rh@inovaweb.com', bcrypt.hashSync('empresa123', 10), 'empresa').lastInsertRowid;
const candUser1 = insUsuario.run('candidato@vagalume.com', bcrypt.hashSync('candidato123', 10), 'candidato').lastInsertRowid;
const candUser2 = insUsuario.run('maria@email.com', bcrypt.hashSync('candidato123', 10), 'candidato').lastInsertRowid;

const insEmpresa = db.prepare('INSERT INTO empresas (usuario_id, nome, area, cidade) VALUES (?, ?, ?, ?)');
const emp1 = insEmpresa.run(empUser1, 'Tech Ceará Solutions', 'Tecnologia', 'Fortaleza - CE').lastInsertRowid;
const emp2 = insEmpresa.run(empUser2, 'Inova Web Brasil', 'Desenvolvimento Web', 'Maracanaú - CE').lastInsertRowid;

const insCandidato = db.prepare('INSERT INTO candidatos (usuario_id, nome, email, area, resumo) VALUES (?, ?, ?, ?, ?)');
const cand1 = insCandidato.run(candUser1, 'João Silva', 'candidato@vagalume.com', 'Tecnologia', 'Técnico em Informática para Internet com foco em Node.js e SQLite.').lastInsertRowid;
const cand2 = insCandidato.run(candUser2, 'Maria Oliveira', 'maria@email.com', 'Design e Front-end', 'Experiência em HTML, CSS, JavaScript e interfaces responsivas.').lastInsertRowid;

const insVaga = db.prepare(
  'INSERT INTO vagas (empresa_id, titulo, area, modalidade, salario, status) VALUES (?, ?, ?, ?, ?, ?)'
);
const vaga1 = insVaga.run(emp1, 'Desenvolvedor(a) Back-end Node.js', 'Tecnologia', 'remoto', 3500.00, 'aberta').lastInsertRowid;
const vaga2 = insVaga.run(emp2, 'Desenvolvedor(a) Front-end Júnior', 'Desenvolvimento Web', 'hibrido', 2800.00, 'aberta').lastInsertRowid;
const vaga3 = insVaga.run(emp1, 'Estágio em Suporte de Sistemas', 'Infraestrutura', 'presencial', 1400.00, 'encerrada').lastInsertRowid;

const insCandidatura = db.prepare(
  'INSERT INTO candidaturas (candidato_id, vaga_id, data, status) VALUES (?, ?, ?, ?)'
);
insCandidatura.run(cand1, vaga2, '2026-12-05', 'em_analise');
insCandidatura.run(cand2, vaga1, '2026-12-06', 'enviada');

console.log('Seed completo do VagaLume executado com sucesso!');
