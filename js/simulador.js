(() => {
  const raiz = document.getElementById("maratona-sim");
  if (!raiz || raiz.dataset.iniciado) return;
  raiz.dataset.iniciado = "true";

  const conteudo = raiz.querySelector("#sim-conteudo");
  const mensagem = raiz.querySelector("#sim-mensagem");
  const abas = [...raiz.querySelectorAll("[data-aba]")];

  const estado = {
    aba: "prefixo",
    valores: [3, 1, 4, 1, 5, 9, 2],
    inicio: 2,
    fim: 5,
    grafo: [[1, 2], [0, 3], [0, 4, 5], [1, 6], [2, 6], [2], [3, 4]],
    pilha: [],
    visitados: [],
    atual: null,
    vetor: [7, 3, 9],
    destaque: -1
  };

  function mostrarMensagem(texto) { mensagem.textContent = texto; }

  function desenharPrefixo() {
    const a = estado.valores;
    const p = [0];
    a.forEach((valor, i) => p.push(p[i] + valor));
    const l = estado.inicio, r = estado.fim;
    const soma = p[r] - p[l - 1];

    conteudo.innerHTML = `
      <div class="sim-linha">
        <div class="sim-campo"><label for="prefixo-l">Índice inicial (1 a ${a.length})</label><input id="prefixo-l" type="number" min="1" max="${a.length}" value="${l}"></div>
        <div class="sim-campo"><label for="prefixo-r">Índice final (1 a ${a.length})</label><input id="prefixo-r" type="number" min="1" max="${a.length}" value="${r}"></div>
      </div>
      <div class="sim-legenda">Vetor original</div>
      <div class="sim-celulas">${a.map((v, i) => `<div class="sim-celula ${i + 1 >= l && i + 1 <= r ? "selecionada" : ""}">${v}<small>índice ${i + 1}</small></div>`).join("")}</div>
      <div class="sim-legenda">Vetor de prefixos</div>
      <div class="sim-celulas">${p.map((v, i) => `<div class="sim-celula ${i === l - 1 || i === r ? "destaque" : ""}">${v}<small>P[${i}]</small></div>`).join("")}</div>
      <div class="sim-resultado">
          <div class="sim-conta">P[${r}] − P[${l - 1}] = ${p[r]} − ${p[l - 1]} = ${soma}</div>
        <small>RESULTADO DA SOMA</small>
        <strong>${soma}</strong>
      </div>
      <p class="sim-nota">O vetor de prefixos calcula a soma acumulada.</p>
    `;

    const atualizarIntervalo = () => {
      let novoL = Number(conteudo.querySelector("#prefixo-l").value);
      let novoR = Number(conteudo.querySelector("#prefixo-r").value);
      if (!Number.isInteger(novoL) || !Number.isInteger(novoR) || novoL < 1 || novoR < 1 || novoL > a.length || novoR > a.length) {
        mostrarMensagem(`Escolha índices inteiros entre 1 e ${a.length}.`);
        return;
      }
      if (novoL > novoR) [novoL, novoR] = [novoR, novoL];
      estado.inicio = novoL;
      estado.fim = novoR;
      desenharPrefixo();
      const prefixos = [0];
      a.forEach((valor, i) => prefixos.push(prefixos[i] + valor));
      const resultado = prefixos[novoR] - prefixos[novoL - 1];
      mostrarMensagem(`A soma do intervalo [${novoL}, ${novoR}] é ${resultado}. Basta subtrair P[${novoL - 1}] de P[${novoR}].`);
    };
    conteudo.querySelector("#prefixo-l").onchange = atualizarIntervalo;
    conteudo.querySelector("#prefixo-r").onchange = atualizarIntervalo;
    mostrarMensagem(`Altere os índices inicial e final para consultar a soma de outro intervalo.`);
  }

  function iniciarDfs(inicio = 0) {
    estado.pilha = [inicio];
    estado.visitados = [];
    estado.atual = null;
    desenharDfs();
    mostrarMensagem(`DFS iniciada no vértice ${inicio}. Clique em “Próximo passo” para continuar.`);
  }

  function passoDfs() {
    if (estado.pilha.length === 0) {
      estado.atual = null;
      desenharDfs();
      mostrarMensagem(`DFS finalizada! Ordem de visita: ${estado.visitados.join(" → ")}.`);
      return;
    }
    const u = estado.pilha.pop();
    estado.atual = u;

    if (estado.visitados.includes(u)) {
      desenharDfs();
      mostrarMensagem(`O vértice ${u} já foi visitado. Ele é ignorado.`);
      return;
    }

    estado.visitados.push(u);
    const novos = estado.grafo[u].filter(v => !estado.visitados.includes(v) && !estado.pilha.includes(v));
    for (let i = novos.length - 1; i >= 0; i--) estado.pilha.push(novos[i]);

    desenharDfs();
    mostrarMensagem(`Visitou ${u}. Vizinhos não visitados adicionados à pilha: ${novos.length ? novos.join(", ") : "nenhum"}. A DFS explora um caminho antes de voltar (backtracking).`);
  }

  function desenharDfs() {
    const pos = [[42, 42], [132, 25], [132, 100], [232, 20], [232, 100], [330, 70], [232, 180]];
    let arestas = "";
    estado.grafo.forEach((vizinhos, u) => vizinhos.forEach(v => {
      if (u < v) arestas += `<line class="sim-aresta" x1="${pos[u][0]}" y1="${pos[u][1]}" x2="${pos[v][0]}" y2="${pos[v][1]}"/>`;
    }));
    let nos = pos.map(([x, y], i) => {
      const classe = i === estado.atual ? "atual" : estado.visitados.includes(i) ? "visitado" : "";
      return `<circle class="sim-no ${classe}" cx="${x}" cy="${y}" r="17"/><text class="sim-no-texto" x="${x}" y="${y}">${i}</text>`;
    }).join("");

    conteudo.innerHTML = `
      <svg class="sim-svg" viewBox="0 0 370 205" role="img" aria-label="Grafo com sete vértices">${arestas}${nos}</svg>
      <div class="sim-legenda">Pilha (topo à direita)</div>
      <div class="sim-pilha">[ ${estado.pilha.join(", ") || "vazia"} ]</div>
      <div class="sim-legenda">Ordem de visita</div>
      <div class="sim-pilha">${estado.visitados.join(" → ") || "Ainda não há vértices visitados"}</div>
      <div class="sim-botoes">
        <button type="button" id="dfs-passo">Próximo passo</button>
        <button type="button" class="secundario" id="dfs-reset">Reiniciar</button>
      </div>
      <p class="sim-nota">O grafo é não direcionado. A DFS usa uma pilha e visita primeiro o menor vizinho disponível.</p>
    `;
    conteudo.querySelector("#dfs-passo").onclick = passoDfs;
    conteudo.querySelector("#dfs-reset").onclick = () => iniciarDfs(0);
  }

  function desenharVector() {
    const v = estado.vetor;
    const celulas = v.length
      ? v.map((valor, i) => `<div class="sim-celula ${i === estado.destaque ? "destaque" : ""}">${valor}</div>`).join("")
      : '<span class="sim-nota">Vector vazio</span>';

    conteudo.innerHTML = `
      <div class="sim-legenda">Elementos do vector (${v.length})</div>
      <div class="sim-celulas">${celulas}</div>
      <div class="sim-campo">
        <label for="vector-valor">Valor para inserir</label>
        <input id="vector-valor" type="number" value="5">
      </div>
      <div class="sim-botoes">
        <button type="button" id="vector-push">push_back</button>
        <button type="button" id="vector-pop">pop_back</button>
        <button type="button" id="vector-sort">sort</button>
        <button type="button" class="secundario" id="vector-reset">Resetar</button>
      </div>
    `;

    const valor = () => Number(conteudo.querySelector("#vector-valor").value);
    const redesenhar = texto => { desenharVector(); mostrarMensagem(texto); };

    conteudo.querySelector("#vector-push").onclick = () => {
      const x = valor();
      if (!Number.isFinite(x)) return mostrarMensagem("Digite um valor numérico.");
      if (v.length >= 20) return mostrarMensagem("Limite do simulador: 20 elementos.");
      v.push(x);
      estado.destaque = v.length - 1;
      redesenhar(`push_back(${x}): adicionou ${x} ao final do vector.`);
    };

    conteudo.querySelector("#vector-pop").onclick = () => {
      if (!v.length) return mostrarMensagem("Não é possível executar pop_back em um vector vazio.");
      const removido = v.pop();
      estado.destaque = -1;
      redesenhar(`pop_back(): removeu o último elemento (${removido}).`);
    };

    conteudo.querySelector("#vector-sort").onclick = () => {
      v.sort((a, b) => a - b);
      estado.destaque = -1;
      redesenhar("sort(v.begin(), v.end()): ordenou os elementos em ordem crescente.");
    };

    conteudo.querySelector("#vector-reset").onclick = () => {
      estado.vetor = [7, 3, 9];
      estado.destaque = -1;
      desenharVector();
      mostrarMensagem("Vector restaurado para [7, 3, 9].");
    };
  }

  function selecionarAba(nome) {
    estado.aba = nome;
    abas.forEach(botao => botao.setAttribute("aria-selected", String(botao.dataset.aba === nome)));
    if (nome === "prefixo") desenharPrefixo();
    if (nome === "dfs") iniciarDfs(0);
    if (nome === "vector") {
      desenharVector();
      mostrarMensagem("Experimente inserir no final, remover do final e ordenar os elementos.");
    }
  }

  abas.forEach(botao => botao.addEventListener("click", () => selecionarAba(botao.dataset.aba)));
  selecionarAba("prefixo");
})();