class Funcionario {
  constructor(nome, idade, cargo, salario) {
    this.nome = nome;
    this.idade = idade;
    this.cargo = cargo;
    this.salario = salario;
  }
  get nome() { return this._nome; }
  set nome(valor) { this._nome = valor; }
  get idade() { return this._idade; }
  set idade(valor) { this._idade = valor; }
  get cargo() { return this._cargo; }
  set cargo(valor) { this._cargo = valor; }
  get salario() { return this._salario; }
  set salario(valor) { this._salario = valor; }
  toString() { return `${this.nome}, ${this.idade} anos, ${this.cargo}, ${moeda.format(this.salario)}`; }
}
const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
let funcionarios = [];
let indiceEdicao = null;
const formulario = document.getElementById('formulario');
const tabela = document.getElementById('funcionarios');
const salvar = document.getElementById('salvar');
function cancelar() {
  formulario.reset();
  indiceEdicao = null;
  salvar.textContent = 'Cadastrar';
}
function cadastrar() {
  if (!formulario.reportValidity()) return;
  const nome = formulario.elements.nome.value.trim();
  const cargo = formulario.elements.cargo.value.trim();
  const idade = Number(formulario.elements.idade.value);
  const salario = Number(formulario.elements.salario.value);
  if (!nome || !cargo) { alert('Preencha nome e cargo.'); return; }
  if (indiceEdicao === null) {
    funcionarios.push(new Funcionario(nome, idade, cargo, salario));
  } else {
    atualizar(indiceEdicao, nome, idade, cargo, salario);
  }
  cancelar();
  renderizar();
}
formulario.onsubmit = function (evento) { evento.preventDefault(); cadastrar(); };
salvar.onclick = function () { cadastrar(); };

// Antes: const buscar = function (indice) { return funcionarios[indice]; };
// Depois: a arrow function retorna a expressão diretamente.
const buscar = indice => funcionarios.find((funcionario, posicao) => posicao === indice);
const atualizar = (indice, nome, idade, cargo, salario) => {
  const funcionario = buscar(indice);
  funcionario.nome = nome;
  funcionario.idade = idade;
  funcionario.cargo = cargo;
  funcionario.salario = salario;
};
const editar = indice => {
  const funcionario = buscar(indice);
  indiceEdicao = indice;
  ['nome', 'idade', 'cargo', 'salario'].forEach(campo => {
    formulario.elements[campo].value = funcionario[campo];
  });
  salvar.textContent = 'Salvar alterações';
  formulario.elements.nome.focus();
};
const excluir = indice => {
  funcionarios = funcionarios.filter((funcionario, posicao) => posicao !== indice);
  cancelar();
  renderizar();
};
document.getElementById('cancelar').onclick = function () { cancelar(); };

function renderizar() {
  tabela.replaceChildren();
  funcionarios.forEach((funcionario, indice) => {
    const linha = document.createElement('tr');
    [funcionario.nome, funcionario.idade, funcionario.cargo, moeda.format(funcionario.salario)].forEach(valor => {
      const td = document.createElement('td');
      td.textContent = valor;
      linha.appendChild(td);
    });
    const acoes = document.createElement('td');
    acoes.className = 'text-nowrap';
    ['Editar', 'Excluir'].forEach(acao => {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = acao === 'Editar' ? 'btn btn-outline-success btn-sm me-2' : 'btn btn-outline-danger btn-sm';
      botao.textContent = acao;
      botao.onclick = function () {
        if (acao === 'Editar') editar(indice);
        else excluir(indice);
      };
      acoes.appendChild(botao);
    });
    linha.appendChild(acoes);
    tabela.appendChild(linha);
  });
  gerarRelatorios();
}

function gerarRelatorios() {
  const acima = funcionarios.filter(funcionario => funcionario.salario > 5000);
  const media = funcionarios.length
    ? moeda.format(funcionarios.reduce((soma, funcionario) => soma + funcionario.salario, 0) / funcionarios.length)
    : 'Sem dados';
  const cargos = [...new Set(funcionarios.map(funcionario => funcionario.cargo))]
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const nomes = funcionarios
    .map(funcionario => funcionario.nome.toLocaleUpperCase('pt-BR'))
    .sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const saida = document.getElementById('relatorios');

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

  adicionarIndicador('Salários acima de R$ 5.000', acima.length);
  adicionarIndicador('Média salarial', media);
  adicionarIndicador('Cargos diferentes', cargos.length);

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

  const detalheSalarios = criarDetalhe('Funcionários com salário acima de R$ 5.000 (' + acima.length + ')');
  const listaSalarios = document.createElement('ul');
  listaSalarios.className = 'list-group list-group-flush mt-2';

  if (acima.length) {
    acima.forEach(funcionario => {
      const item = document.createElement('li');
      item.className = 'list-group-item px-0 d-flex flex-wrap justify-content-between gap-2';

      const nome = document.createElement('span');
      nome.className = 'fw-medium';
      nome.textContent = funcionario.nome;

      const info = document.createElement('small');
      info.className = 'text-secondary';
      info.textContent = 'Cargo: ' + funcionario.cargo + ' | Salário: ' + moeda.format(funcionario.salario);

      item.append(nome, info);
      listaSalarios.appendChild(item);
    });
  } else {
    const item = document.createElement('li');
    item.className = 'list-group-item px-0 text-secondary';
    item.textContent = 'Nenhum funcionário acima de R$ 5.000.';
    listaSalarios.appendChild(item);
  }

  detalheSalarios.appendChild(listaSalarios);
  listas.appendChild(detalheSalarios);

  const detalheCargos = criarDetalhe('Cargos sem repetição (' + cargos.length + ')');
  const listaCargos = document.createElement('ul');
  listaCargos.className = 'list-group list-group-flush mt-2';

  if (cargos.length) {
    cargos.forEach(cargo => {
      const item = document.createElement('li');
      item.className = 'list-group-item px-0';
      item.textContent = cargo;
      listaCargos.appendChild(item);
    });
  } else {
    const item = document.createElement('li');
    item.className = 'list-group-item px-0 text-secondary';
    item.textContent = 'Nenhum cargo cadastrado.';
    listaCargos.appendChild(item);
  }

  detalheCargos.appendChild(listaCargos);
  listas.appendChild(detalheCargos);

  const detalheNomes = criarDetalhe('Nomes em maiúsculo (' + nomes.length + ')');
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
    item.textContent = 'Nenhum funcionário cadastrado.';
    listaNomes.appendChild(item);
  }

  detalheNomes.appendChild(listaNomes);
  listas.appendChild(detalheNomes);
}
renderizar();
