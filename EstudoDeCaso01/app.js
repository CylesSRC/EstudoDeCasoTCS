class Aluno {
  constructor(nome, idade, curso, notaFinal) {
    this.nome = nome;
    this.idade = idade;
    this.curso = curso;
    this.notaFinal = notaFinal;
  }
  isAprovado() { return this.notaFinal >= 7; }
  toString() { return `${this.nome}, ${this.idade} anos, ${this.curso}, nota ${this.notaFinal}`; }
}
const alunos = [];
let indiceEdicao = null;
const formulario = document.getElementById('formulario');
const tabela = document.getElementById('alunos');
function cancelar() {
  indiceEdicao = null;
  formulario.reset();
  document.getElementById('salvar').textContent = 'Cadastrar';
}
function salvar() {
  if (!formulario.reportValidity()) return;
  const nome = formulario.elements.nome.value.trim();
  if (!nome) { alert('Informe um nome.'); return; }
  const idade = Number(formulario.elements.idade.value);
  const curso = formulario.elements.curso.value;
  const notaFinal = Number(formulario.elements.notaFinal.value);
  const aluno = new Aluno(nome, idade, curso, notaFinal);
  const editando = indiceEdicao !== null;
  if (editando) alunos[indiceEdicao] = aluno;
  else alunos.push(aluno);
  cancelar();
  renderizar();
  console.log(editando ? 'Aluno atualizado.' : 'Aluno cadastrado.');
}
function editar(indice) {
  const aluno = alunos[indice];
  indiceEdicao = indice;
  for (const campo of ['nome', 'idade', 'curso', 'notaFinal']) {
    formulario.elements[campo].value = aluno[campo];
  }
  document.getElementById('salvar').textContent = 'Salvar alterações';
  formulario.elements.nome.focus();
  console.log('Aluno selecionado para edição.');
}
function excluir(indice) {
  alunos.splice(indice, 1);
  cancelar();
  renderizar();
  console.log('Aluno excluído.');
}
function renderizar() {
  tabela.replaceChildren();
  alunos.forEach((aluno, indice) => {
    const linha = document.createElement('tr');
    for (const valor of [aluno.nome, aluno.idade, aluno.curso, aluno.notaFinal]) {
      const celula = document.createElement('td');
      celula.textContent = valor;
      linha.appendChild(celula);
    }
    const acoes = document.createElement('td');
    acoes.className = 'text-nowrap';
    for (const acao of ['Editar', 'Excluir']) {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = acao === 'Editar' ? 'btn btn-outline-primary btn-sm me-2' : 'btn btn-outline-danger btn-sm';
      botao.textContent = acao;
      botao.addEventListener('click', function () {
        if (acao === 'Editar') editar(indice);
        else excluir(indice);
      });
      acoes.appendChild(botao);
    }
    linha.appendChild(acoes);
    tabela.appendChild(linha);
  });
  gerarRelatorios();
}
document.getElementById('salvar').addEventListener('click', function () { salvar(); });
document.getElementById('cancelar').addEventListener('click', function () { cancelar(); });
formulario.addEventListener('submit', function (evento) { evento.preventDefault(); salvar(); });
renderizar();

function gerarRelatorios() {
  const saida = document.getElementById('relatorios');
  const aprovados = alunos.filter(aluno => aluno.isAprovado());
  const nomes = alunos.map(aluno => aluno.nome).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const media = campo => alunos.length
    ? (alunos.reduce((soma, aluno) => soma + aluno[campo], 0) / alunos.length).toFixed(2)
    : 'Sem dados';
  const porCurso = alunos.reduce((totais, aluno) => {
    totais[aluno.curso] += 1;
    return totais;
  }, { JavaScript: 0, Python: 0, Java: 0 });

  saida.replaceChildren();

  const indicadores = document.createElement('div');
  indicadores.className = 'row g-3';
  saida.appendChild(indicadores);

  function adicionarIndicador(rotulo, valor) {
    const coluna = document.createElement('div');
    coluna.className = 'col-sm-4';

    const cartao = document.createElement('div');
    cartao.className = 'card h-100 border-0 bg-light';

    const corpo = document.createElement('div');
    corpo.className = 'card-body py-3';

    const titulo = document.createElement('p');
    titulo.className = 'small text-secondary mb-1';
    titulo.textContent = rotulo;

    const resultado = document.createElement('p');
    resultado.className = 'h5 mb-0';
    resultado.textContent = valor;

    corpo.append(titulo, resultado);
    cartao.appendChild(corpo);
    coluna.appendChild(cartao);
    indicadores.appendChild(coluna);
  }

  adicionarIndicador('Aprovados', aprovados.length);
  adicionarIndicador('Média das notas', media('notaFinal'));
  adicionarIndicador('Média das idades', media('idade'));

  const listas = document.createElement('div');
  listas.className = 'vstack gap-2';
  saida.appendChild(listas);

  function criarDetalhe(titulo) {
    const detalhe = document.createElement('details');
    detalhe.className = 'border rounded-3 px-3 py-2';

    const resumo = document.createElement('summary');
    resumo.className = 'fw-semibold';
    resumo.textContent = titulo;

    detalhe.appendChild(resumo);
    return detalhe;
  }

  const detalheAprovados = criarDetalhe('Alunos aprovados (' + aprovados.length + ')');
  const listaAprovados = document.createElement('ul');
  listaAprovados.className = 'list-group list-group-flush mt-2';

  if (aprovados.length) {
    aprovados.forEach(aluno => {
      const item = document.createElement('li');
      item.className = 'list-group-item px-0 d-flex flex-wrap justify-content-between gap-2';

      const nome = document.createElement('span');
      nome.className = 'fw-medium';
      nome.textContent = aluno.nome;

      const info = document.createElement('small');
      info.className = 'text-secondary';
      info.textContent = 'Curso: ' + aluno.curso + ' | Nota final: ' + aluno.notaFinal.toFixed(2);

      item.append(nome, info);
      listaAprovados.appendChild(item);
    });
  } else {
    const item = document.createElement('li');
    item.className = 'list-group-item px-0 text-secondary';
    item.textContent = 'Nenhum aluno aprovado.';
    listaAprovados.appendChild(item);
  }

  detalheAprovados.appendChild(listaAprovados);
  listas.appendChild(detalheAprovados);

  const detalheNomes = criarDetalhe('Nomes em ordem alfabética (' + nomes.length + ')');
  const listaNomes = document.createElement('ol');
  listaNomes.className = 'list-group list-group-numbered list-group-flush mt-2';

  if (nomes.length) {
    nomes.forEach(nome => {
      const item = document.createElement('li');
      item.className = 'list-group-item px-0';
      item.textContent = nome;
      listaNomes.appendChild(item);
    });
  } else {
    const item = document.createElement('li');
    item.className = 'list-group-item px-0 text-secondary';
    item.textContent = 'Nenhum aluno cadastrado.';
    listaNomes.appendChild(item);
  }

  detalheNomes.appendChild(listaNomes);
  listas.appendChild(detalheNomes);

  const detalheCursos = criarDetalhe('Alunos por curso');
  const listaCursos = document.createElement('ul');
  listaCursos.className = 'list-group list-group-flush mt-2';

  Object.entries(porCurso).forEach(([curso, quantidade]) => {
    const item = document.createElement('li');
    item.className = 'list-group-item px-0 d-flex justify-content-between align-items-center';

    const nomeCurso = document.createElement('span');
    nomeCurso.textContent = curso;

    const total = document.createElement('span');
    total.className = 'badge text-bg-secondary rounded-pill';
    total.textContent = quantidade;

    item.append(nomeCurso, total);
    listaCursos.appendChild(item);
  });

  detalheCursos.appendChild(listaCursos);
  listas.appendChild(detalheCursos);
}
