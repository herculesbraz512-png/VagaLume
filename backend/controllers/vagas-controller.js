const VagaModel = require('../models/vaga-model');
const CandidaturaModel = require('../models/candidatura-model');

const MODALIDADES_VALIDAS = ['presencial', 'hibrido', 'remoto'];
const STATUS_VALIDOS = ['aberta', 'encerrada'];

function listarVagas(req, res) {
  const vagas = VagaModel.listar(req.query);
  res.json(vagas);
}

function buscarVaga(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });

  const vaga = VagaModel.buscarPorId(id);
  if (!vaga) return res.status(404).json({ erro: 'Vaga não encontrada' });

  res.json(vaga);
}

function listarCandidaturasDaVaga(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });

  const vaga = VagaModel.buscarPorId(id);
  if (!vaga) return res.status(404).json({ erro: 'Vaga não encontrada' });

  const user = req.session.usuario;
  if (user.papel !== 'admin' && vaga.empresa_id !== user.empresaId) {
    return res.status(403).json({ erro: 'Você só pode visualizar candidaturas das suas próprias vagas' });
  }

  res.json(CandidaturaModel.listarPorVaga(id));
}

function criarVaga(req, res) {
  const { titulo, area, modalidade, salario, empresa_id } = req.body;
  const user = req.session.usuario;

  if (!titulo || !area || !MODALIDADES_VALIDAS.includes(modalidade) || typeof salario !== 'number' || salario < 0) {
    return res.status(400).json({ erro: 'Dados inválidos. Verifique título, área, modalidade e salário.' });
  }

  const empresaAlvo = user.papel === 'empresa' ? user.empresaId : parseInt(empresa_id);
  if (!empresaAlvo) {
    return res.status(400).json({ erro: 'Empresa vinculada não encontrada' });
  }

  try {
    const novaVaga = VagaModel.criar({
      empresa_id: empresaAlvo,
      titulo: titulo.trim(),
      area: area.trim(),
      modalidade,
      salario,
    });
    res.status(201).location(`/vagas/${novaVaga.id}`).json(novaVaga);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
      return res.status(400).json({ erro: 'Empresa informada não existe' });
    }
    res.status(500).json({ erro: 'Erro ao cadastrar vaga' });
  }
}

function atualizarVaga(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });

  const vagaExistente = VagaModel.buscarPorId(id);
  if (!vagaExistente) return res.status(404).json({ erro: 'Vaga não encontrada' });

  const user = req.session.usuario;
  if (user.papel === 'empresa' && vagaExistente.empresa_id !== user.empresaId) {
    return res.status(403).json({ erro: 'Você só pode editar vagas publicadas pela sua empresa' });
  }

  const { titulo, area, modalidade, salario, status } = req.body;
  const statusFinal = status || vagaExistente.status;

  if (!titulo || !area || !MODALIDADES_VALIDAS.includes(modalidade) || typeof salario !== 'number' || salario < 0 || !STATUS_VALIDOS.includes(statusFinal)) {
    return res.status(400).json({ erro: 'Dados inválidos para atualização da vaga' });
  }

  const atualizada = VagaModel.atualizar(id, {
    titulo: titulo.trim(),
    area: area.trim(),
    modalidade,
    salario,
    status: statusFinal,
  });

  res.json(atualizada);
}

function deletarVaga(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });

  const apagou = VagaModel.deletar(id);
  if (!apagou) return res.status(404).json({ erro: 'Vaga não encontrada' });

  res.status(204).send();
}

module.exports = {
  listarVagas,
  buscarVaga,
  listarCandidaturasDaVaga,
  criarVaga,
  atualizarVaga,
  deletarVaga,
};
