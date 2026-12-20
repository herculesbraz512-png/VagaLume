const bcrypt = require('bcrypt');
const UsuarioModel = require('../models/usuario-model');

async function cadastrar(req, res) {
  try {
    const { email, senha, papel, nome, area, cidade, resumo } = req.body;

    if (typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ erro: 'E-mail inválido' });
    }
    if (typeof senha !== 'string' || senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' });
    }
    if (typeof nome !== 'string' || nome.trim().length < 2) {
      return res.status(400).json({ erro: 'Informe o nome completo ou nome da empresa' });
    }

    const papelSeguro = papel === 'empresa' ? 'empresa' : 'candidato';
    const emailLimpo = email.trim();

    if (UsuarioModel.buscarPorEmail(emailLimpo)) {
      return res.status(409).json({ erro: 'E-mail já cadastrado' });
    }

    const senhaHash = await bcrypt.hash(senha, 10);
    const usuarioCriado = UsuarioModel.criarComPerfil({
      email: emailLimpo,
      senhaHash,
      papel: papelSeguro,
      nome: nome.trim(),
      area: area ? area.trim() : 'Tecnologia',
      cidade: cidade ? cidade.trim() : 'Maracanaú - CE',
      resumo: resumo ? resumo.trim() : '',
    });

    res.status(201).location(`/users/${usuarioCriado.id}`).json(usuarioCriado);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'E-mail ou nome de empresa já cadastrado' });
    }
    res.status(500).json({ erro: 'Erro interno ao cadastrar usuário' });
  }
}

async function login(req, res) {
  try {
    const { email, senha } = req.body;

    if (typeof email !== 'string' || typeof senha !== 'string') {
      return res.status(400).json({ erro: 'Informe e-mail e senha' });
    }

    const usuario = UsuarioModel.buscarPorEmail(email.trim());
    if (!usuario) {
      return res.status(401).json({ erro: 'Credenciais inválidas' });
    }

    const senhaConfere = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaConfere) {
      return res.status(401).json({ erro: 'Credenciais inválidas' });
    }

    const sessaoUsuario = UsuarioModel.buscarPerfilCompleto({
      id: usuario.id,
      email: usuario.email,
      papel: usuario.papel,
    });

    req.session.usuario = sessaoUsuario;
    res.json(sessaoUsuario);
  } catch (err) {
    res.status(500).json({ erro: 'Erro interno ao realizar login' });
  }
}

function quemSouEu(req, res) {
  res.json(req.session.usuario);
}

function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ erro: 'Erro ao encerrar sessão' });
    }
    res.clearCookie('connect.sid');
    res.status(204).send();
  });
}

module.exports = { cadastrar, login, quemSouEu, logout };
