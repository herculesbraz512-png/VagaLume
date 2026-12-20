const CandidaturaModel = require('../models/candidatura-model');
const CandidatoModel = require('../models/candidato-model');
const VagaModel = require('../models/vaga-model');

const ORDEM_STATUS = {
  enviada: 1,
  em_analise: 2,
  aprovada: 3,
  recusada: 3,
};

function listarCandidatos(req, res) {
  res.json(CandidatoModel.listarTodos());
}

function listarPorCandidato(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });

  const user = req.session.usuario;
  if (user.papel !== 'admin' && user.candidatoId !== id) {
    return res.status(403).json({ erro: 'Você só pode visualizar as suas próprias candidaturas' });
  }

  res.json(CandidaturaModel.listarPorCandidato(id));
}

function listarMinhasCandidaturas(req, res) {
  const user = req.session.usuario;
  if (user.papel === 'candidato') {
    return res.json(CandidaturaModel.listarPorCandidato(user.candidatoId));
  }
  if (user.papel === 'empresa') {
    return res.json(CandidaturaModel.listarPorEmpresa(user.empresaId));
  }
  return res.json(CandidaturaModel.listarTodas());
}

function candidatarSe(req, res) {
  const vagaId = parseInt(req.body.vaga_id);
  if (isNaN(vagaId)) {
    return res.status(400).json({ erro: 'Informe o ID da vaga desejada' });
  }

  const vaga = VagaModel.buscarPorId(vagaId);
  if (!vaga) {
    return res.status(404).json({ erro: 'Vaga não encontrada' });
  }

  if (vaga.status === 'encerrada') {
    return res.status(409).json({ erro: 'Esta vaga já está encerrada e não aceita novas candidaturas' });
  }

  const candidatoId = req.session.usuario.candidatoId;
  if (!candidatoId) {
    return res.status(400).json({ erro: 'Perfil de candidato não encontrado' });
  }

  try {
    const criada = CandidaturaModel.criar({ candidato_id: candidatoId, vaga_id: vagaId });
    res.status(201).location(`/candidaturas/${criada.id}`).json(criada);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Você já se candidatou a esta vaga anteriormente' });
    }
    res.status(500).json({ erro: 'Erro ao registrar candidatura' });
  }
}

function atualizarStatus(req, res) {
  const id = parseInt(req.params.id);
  const { status } = req.body;

  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });
  if (!ORDEM_STATUS[status]) {
    return res.status(400).json({ erro: 'Status inválido. Use: em_analise, aprovada ou recusada' });
  }

  const candidatura = CandidaturaModel.buscarPorId(id);
  if (!candidatura) return res.status(404).json({ erro: 'Candidatura não encontrada' });

  const user = req.session.usuario;
  if (user.papel === 'empresa' && candidatura.empresa_id !== user.empresaId) {
    return res.status(403).json({ erro: 'Apenas a empresa dona da vaga pode avaliar esta candidatura' });
  }

  if (ORDEM_STATUS[status] <= ORDEM_STATUS[candidatura.status]) {
    return res.status(400).json({ erro: `Não é possível mudar o status de "${candidatura.status}" para "${status}"` });
  }

  const atualizada = CandidaturaModel.atualizarStatus(id, status);
  res.json(atualizada);
}

function cancelarCandidatura(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });

  const candidatura = CandidaturaModel.buscarPorId(id);
  if (!candidatura) return res.status(404).json({ erro: 'Candidatura não encontrada' });

  const user = req.session.usuario;
  if (user.papel !== 'admin' && candidatura.candidato_id !== user.candidatoId) {
    return res.status(403).json({ erro: 'Você só pode cancelar suas próprias candidaturas' });
  }

  CandidaturaModel.deletar(id);
  res.status(204).send();
}

module.exports = {
  listarCandidatos,
  listarPorCandidato,
  listarMinhasCandidaturas,
  candidatarSe,
  atualizarStatus,
  cancelarCandidatura,
};
