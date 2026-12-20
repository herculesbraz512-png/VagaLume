function exigirLogin(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({ erro: 'Faça login para continuar' });
  }
  next();
}

function exigirPapel(...papeisPermitidos) {
  return (req, res, next) => {
    if (!req.session.usuario || !papeisPermitidos.includes(req.session.usuario.papel)) {
      return res.status(403).json({ erro: 'Acesso negado: perfil sem permissão para esta ação' });
    }
    next();
  };
}

module.exports = { exigirLogin, exigirPapel };
