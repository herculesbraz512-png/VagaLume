const db = require('../db');

function buscarPorEmail(email) {
  return db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email);
}

function buscarPerfilCompleto(usuario) {
  if (usuario.papel === 'empresa') {
    const empresa = db.prepare('SELECT * FROM empresas WHERE usuario_id = ?').get(usuario.id);
    return { ...usuario, empresaId: empresa ? empresa.id : null, nomeExibicao: empresa ? empresa.nome : usuario.email };
  }
  if (usuario.papel === 'candidato') {
    const candidato = db.prepare('SELECT * FROM candidatos WHERE usuario_id = ?').get(usuario.id);
    return { ...usuario, candidatoId: candidato ? candidato.id : null, nomeExibicao: candidato ? candidato.nome : usuario.email };
  }
  return { ...usuario, nomeExibicao: 'Administrador' };
}

function criarComPerfil({ email, senhaHash, papel, nome, area, cidade, resumo }) {
  const criarTransacao = db.transaction(() => {
    const info = db
      .prepare('INSERT INTO usuarios (email, senha_hash, papel) VALUES (?, ?, ?)')
      .run(email, senhaHash, papel);
    const usuarioId = info.lastInsertRowid;

    if (papel === 'empresa') {
      db.prepare('INSERT INTO empresas (usuario_id, nome, area, cidade) VALUES (?, ?, ?, ?)')
        .run(usuarioId, nome, area || 'Geral', cidade || 'Maracanaú - CE');
    } else {
      db.prepare('INSERT INTO candidatos (usuario_id, nome, email, area, resumo) VALUES (?, ?, ?, ?, ?)')
        .run(usuarioId, nome, email, area || 'Geral', resumo || 'Candidato cadastrado via portal VagaLume.');
    }

    return buscarPerfilCompleto({ id: usuarioId, email, papel });
  });

  return criarTransacao();
}

module.exports = { buscarPorEmail, buscarPerfilCompleto, criarComPerfil };
