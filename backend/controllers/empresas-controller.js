const EmpresaModel = require('../models/empresa-model');

function listarEmpresas(req, res) {
  res.json(EmpresaModel.listarTodas());
}

function buscarEmpresa(req, res) {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido' });

  const empresa = EmpresaModel.buscarPorId(id);
  if (!empresa) return res.status(404).json({ erro: 'Empresa não encontrada' });

  res.json(empresa);
}

function criarEmpresa(req, res) {
  const { nome, area, cidade } = req.body;
  if (!nome || !area || !cidade) {
    return res.status(400).json({ erro: 'Informe nome, área e cidade da empresa' });
  }

  try {
    const empresa = EmpresaModel.criar({
      nome: nome.trim(),
      area: area.trim(),
      cidade: cidade.trim(),
    });
    res.status(201).location(`/empresas/${empresa.id}`).json(empresa);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ erro: 'Empresa já cadastrada' });
    }
    res.status(500).json({ erro: 'Erro ao cadastrar empresa' });
  }
}

module.exports = { listarEmpresas, buscarEmpresa, criarEmpresa };
