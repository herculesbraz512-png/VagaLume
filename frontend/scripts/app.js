const API = 'http://localhost:3000';
let usuarioAtual = null;

async function requisitar(caminho, opcoes = {}) {
  const resposta = await fetch(API + caminho, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(opcoes.headers || {}) },
    ...opcoes,
  });

  if (resposta.status === 204) return null;

  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error(dados.erro || `Erro HTTP ${resposta.status}`);
  }
  return dados;
}

function exibirMensagem(texto, tipo = 'erro') {
  const box = document.getElementById('mensagem-alerta');
  box.textContent = texto;
  box.className = `alerta ${tipo === 'sucesso' ? 'sucesso' : ''}`;
  setTimeout(() => box.classList.add('oculto'), 5000);
}

function atualizarInterfaceUsuario(usuario) {
  usuarioAtual = usuario;
  const painelUsuario = document.getElementById('painel-usuario');
  const secaoAuth = document.getElementById('secao-auth');
  const secaoFormVaga = document.getElementById('secao-form-vaga');
  const secaoCandidaturas = document.getElementById('secao-candidaturas');
  const selectEmpresa = document.getElementById('vaga-empresa');

  if (usuario) {
    document.getElementById('info-usuario').textContent = `${usuario.nomeExibicao} (${usuario.papel})`;
    painelUsuario.classList.remove('oculto');
    secaoAuth.classList.add('oculto');
    secaoCandidaturas.classList.remove('oculto');

    if (usuario.papel === 'empresa' || usuario.papel === 'admin') {
      secaoFormVaga.classList.remove('oculto');
      selectEmpresa.style.display = usuario.papel === 'admin' ? 'block' : 'none';
      document.getElementById('titulo-candidaturas').textContent = 'Candidaturas Recebidas';
    } else {
      secaoFormVaga.classList.add('oculto');
      document.getElementById('titulo-candidaturas').textContent = 'Minhas candidaturas';
    }
    carregarCandidaturas();
  } else {
    painelUsuario.classList.add('oculto');
    secaoAuth.classList.remove('oculto');
    secaoFormVaga.classList.add('oculto');
    secaoCandidaturas.classList.add('oculto');
  }
  carregarVagas();
}

async function verificarSessao() {
  try {
    const usuario = await requisitar('/auth/me');
    atualizarInterfaceUsuario(usuario);
  } catch {
    atualizarInterfaceUsuario(null);
  }
}

async function carregarEmpresas() {
  try {
    const empresas = await requisitar('/empresas');
    const selectForm = document.getElementById('vaga-empresa');
    selectForm.innerHTML = '';
    empresas.forEach((emp) => {
      const opt = document.createElement('option');
      opt.value = emp.id;
      opt.textContent = emp.nome;
      selectForm.appendChild(opt);
    });
  } catch (err) {
    exibirMensagem(err.message);
  }
}

async function carregarVagas() {
  try {
    const termoPesquisa = document.getElementById('pesquisa')?.value.trim().toLowerCase() || '';
    const area = document.getElementById('filtro-area')?.value.trim() || '';
    const modalidade = document.getElementById('filtro-modalidade')?.value || '';
    const salarioMin = document.getElementById('filtro-salario')?.value || '';

    const params = new URLSearchParams();
    if (area) params.append('area', area);
    if (modalidade) params.append('modalidade', modalidade);
    if (salarioMin) params.append('salarioMin', salarioMin);

    const vagas = await requisitar(`/vagas?${params.toString()}`);
    const vagasFiltradas = termoPesquisa
      ? vagas.filter((v) =>
          `${v.titulo} ${v.empresa} ${v.cidade || ''} ${v.area}`.toLowerCase().includes(termoPesquisa)
        )
      : vagas;

    const contador = document.getElementById('contador-vagas');
    if (contador) {
      contador.textContent = `${vagasFiltradas.length} vaga(s) encontrada(s)`;
    }

    const lista = document.getElementById('lista-vagas');
    lista.innerHTML = '';

    vagasFiltradas.forEach((vaga) => {
      const li = document.createElement('li');
      li.className = 'vaga';

      const topo = document.createElement('div');
      topo.className = 'topo-vaga';

      const icone = document.createElement('span');
      icone.className = 'empresa-icone';
      icone.textContent = (vaga.empresa || 'V').charAt(0).toUpperCase();

      const badge = document.createElement('span');
      badge.className = `tag ${vaga.status}`;
      badge.textContent = vaga.status.toUpperCase();

      topo.append(icone, badge);

      const titulo = document.createElement('h3');
      titulo.textContent = vaga.titulo;

      const empresa = document.createElement('p');
      empresa.className = 'empresa';
      empresa.textContent = vaga.empresa;

      const detalhes = document.createElement('p');
      detalhes.textContent = `${vaga.cidade || 'Ceará'} · ${vaga.modalidade} · R$ ${Number(vaga.salario).toFixed(2)}`;

      const areaTexto = document.createElement('p');
      areaTexto.textContent = `Área: ${vaga.area}`;

      li.append(topo, titulo, empresa, detalhes, areaTexto);

      if (usuarioAtual) {
        const divAcoes = document.createElement('div');
        divAcoes.className = 'acoes';

        if (usuarioAtual.papel === 'candidato') {
          const btnCand = document.createElement('button');
          btnCand.type = 'button';
          btnCand.textContent = 'Candidatar-se';
          btnCand.className = 'botao primario';
          btnCand.onclick = () => enviarCandidatura(vaga.id);
          divAcoes.appendChild(btnCand);
        }

        if (usuarioAtual.papel === 'admin' || (usuarioAtual.papel === 'empresa' && usuarioAtual.empresaId === vaga.empresa_id)) {
          const btnEditar = document.createElement('button');
          btnEditar.type = 'button';
          btnEditar.textContent = 'Editar';
          btnEditar.className = 'botao secundario';
          btnEditar.onclick = () => preencherEdicao(vaga);
          divAcoes.appendChild(btnEditar);
        }

        if (usuarioAtual.papel === 'admin') {
          const btnExcluir = document.createElement('button');
          btnExcluir.type = 'button';
          btnExcluir.textContent = 'Excluir';
          btnExcluir.className = 'botao excluir';
          btnExcluir.onclick = () => excluirVaga(vaga.id);
          divAcoes.appendChild(btnExcluir);
        }

        li.appendChild(divAcoes);
      }

      lista.appendChild(li);
    });
  } catch (err) {
    exibirMensagem(err.message);
  }
}

async function carregarCandidaturas() {
  if (!usuarioAtual) return;
  try {
    const lista = document.getElementById('lista-candidaturas');
    const itens = await requisitar('/candidaturas');
    lista.innerHTML = '';

    if (itens.length === 0) {
      const vazio = document.createElement('li');
      vazio.className = 'vaga';
      vazio.textContent = 'Nenhuma candidatura registrada no momento.';
      lista.appendChild(vazio);
      return;
    }

    itens.forEach((cand) => {
      const li = document.createElement('li');
      li.className = 'vaga';

      const titulo = document.createElement('h3');
      titulo.textContent = usuarioAtual.papel === 'candidato'
        ? `${cand.vaga_titulo} (${cand.empresa})`
        : `${cand.candidato_nome} -> ${cand.vaga_titulo}`;

      const sub = document.createElement('p');
      sub.textContent = `Data: ${cand.data} | Status: ${cand.status.toUpperCase()}`;
      li.append(titulo, sub);

      const divAcoes = document.createElement('div');
      divAcoes.className = 'acoes';

      if (usuarioAtual.papel === 'candidato') {
        const btnCancelar = document.createElement('button');
        btnCancelar.type = 'button';
        btnCancelar.textContent = 'Cancelar';
        btnCancelar.className = 'botao excluir';
        btnCancelar.onclick = () => cancelarCandidatura(cand.id);
        divAcoes.appendChild(btnCancelar);
      } else {
        ['em_analise', 'aprovada', 'recusada'].forEach((st) => {
          const btnStatus = document.createElement('button');
          btnStatus.type = 'button';
          btnStatus.textContent = st;
          btnStatus.className = st === 'recusada' ? 'botao excluir' : 'botao secundario';
          btnStatus.onclick = () => mudarStatusCandidatura(cand.id, st);
          divAcoes.appendChild(btnStatus);
        });
      }

      li.appendChild(divAcoes);
      lista.appendChild(li);
    });
  } catch (err) {
    exibirMensagem(err.message);
  }
}

async function enviarCandidatura(vagaId) {
  try {
    await requisitar('/candidaturas', {
      method: 'POST',
      body: JSON.stringify({ vaga_id: vagaId }),
    });
    exibirMensagem('Candidatura enviada com sucesso!', 'sucesso');
    carregarCandidaturas();
  } catch (err) {
    exibirMensagem(err.message);
  }
}

async function mudarStatusCandidatura(id, status) {
  try {
    await requisitar(`/candidaturas/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    exibirMensagem(`Status atualizado para ${status}!`, 'sucesso');
    carregarCandidaturas();
  } catch (err) {
    exibirMensagem(err.message);
  }
}

async function cancelarCandidatura(id) {
  try {
    await requisitar(`/candidaturas/${id}`, { method: 'DELETE' });
    exibirMensagem('Candidatura cancelada!', 'sucesso');
    carregarCandidaturas();
  } catch (err) {
    exibirMensagem(err.message);
  }
}

function preencherEdicao(vaga) {
  document.getElementById('vaga-id').value = vaga.id;
  document.getElementById('vaga-titulo').value = vaga.titulo;
  document.getElementById('vaga-area').value = vaga.area;
  document.getElementById('vaga-modalidade').value = vaga.modalidade;
  document.getElementById('vaga-salario').value = vaga.salario;
  document.getElementById('vaga-empresa').value = vaga.empresa_id;
  document.getElementById('vaga-status').value = vaga.status;
  document.getElementById('titulo-form-vaga').textContent = 'Editar vaga';
  document.getElementById('btn-cancelar-edicao').classList.remove('oculto');
}

function limparFormularioVaga() {
  document.getElementById('form-vaga').reset();
  document.getElementById('vaga-id').value = '';
  document.getElementById('titulo-form-vaga').textContent = 'Publicar uma vaga';
  document.getElementById('btn-cancelar-edicao').classList.add('oculto');
}

async function excluirVaga(id) {
  try {
    await requisitar(`/vagas/${id}`, { method: 'DELETE' });
    exibirMensagem('Vaga removida com sucesso!', 'sucesso');
    carregarVagas();
  } catch (err) {
    exibirMensagem(err.message);
  }
}

document.getElementById('form-login').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const usuario = await requisitar('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('login-email').value,
        senha: document.getElementById('login-senha').value,
      }),
    });
    e.target.reset();
    atualizarInterfaceUsuario(usuario);
  } catch (err) {
    exibirMensagem(err.message);
  }
});

document.getElementById('form-register').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await requisitar('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        papel: document.getElementById('reg-papel').value,
        nome: document.getElementById('reg-nome').value,
        email: document.getElementById('reg-email').value,
        senha: document.getElementById('reg-senha').value,
        area: document.getElementById('reg-area').value,
      }),
    });
    e.target.reset();
    exibirMensagem('Conta criada com sucesso! Faça login para continuar.', 'sucesso');
  } catch (err) {
    exibirMensagem(err.message);
  }
});

document.getElementById('btn-logout').addEventListener('click', async () => {
  try {
    await requisitar('/auth/logout', { method: 'POST' });
    atualizarInterfaceUsuario(null);
  } catch (err) {
    exibirMensagem(err.message);
  }
});

document.getElementById('form-vaga').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('vaga-id').value;
  const payload = {
    titulo: document.getElementById('vaga-titulo').value,
    area: document.getElementById('vaga-area').value,
    modalidade: document.getElementById('vaga-modalidade').value,
    salario: parseFloat(document.getElementById('vaga-salario').value),
    empresa_id: parseInt(document.getElementById('vaga-empresa').value),
    status: document.getElementById('vaga-status').value,
  };

  try {
    if (id) {
      await requisitar(`/vagas/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
      exibirMensagem('Vaga atualizada com sucesso!', 'sucesso');
    } else {
      await requisitar('/vagas', { method: 'POST', body: JSON.stringify(payload) });
      exibirMensagem('Vaga cadastrada com sucesso!', 'sucesso');
    }
    limparFormularioVaga();
    carregarVagas();
  } catch (err) {
    exibirMensagem(err.message);
  }
});

document.getElementById('btn-cancelar-edicao').addEventListener('click', limparFormularioVaga);
document.getElementById('btn-filtrar').addEventListener('click', carregarVagas);

carregarEmpresas();
verificarSessao();
