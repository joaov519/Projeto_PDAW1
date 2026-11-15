const STORAGE_KEYS = {
    CATALOGO: "gjjm_catalogo",
    COTACAO: "gjjm_cotacao",
    CARRINHO: "gjjm_carrinho",
    PEDIDOS: "gjjm_pedidos",
};

const TAMANHOS = ["P", "M", "G"];
const QTD_MAX = 10;

function carregar(chave, padrao) {
    try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao;
    } catch {
        return padrao;
    }
}

function salvar(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch {
        return false;
    }
}

function salvarCatalogoNoStorage() {
    salvar(STORAGE_KEYS.CATALOGO, {
        versaoEstoque: 1,
        cotacaoDolar: cotacaoDolar,
        produtos: listaProdutos,
    });
}

// ---------- Funções auxiliares ----------
const buscarProduto = (id) => listaProdutos.filter((p) => p.id === id)[0];
const formatarBRL = (valor) => `BRL ${valor.toFixed(2)}`;
const formatarUSD = (valor) => `USD ${valor.toFixed(2)}`;

let listaProdutos = [];
let cotacaoDolar = 5.4;
let carrinho = carregar(STORAGE_KEYS.CARRINHO, []);

const galeria = document.querySelector(".galeria");
const contador = document.querySelector("#contador");

let categoriaSelecionada = "Todos";
let termoPesquisa = "";
let ordenacaoSelecionada = "padrao";
const botoesFiltro = document.querySelectorAll(".filtro");
const formBuscaEl = document.getElementById("form-busca");
const inputBuscaEl = document.getElementById("input-busca");
const selectOrdenacaoEl = document.getElementById("select-ordenacao");

const track = document.querySelector(".banner-slides");
const slides = Array.from(track.children);
const botaoProximo = document.getElementById("btn-proximo");
const botaoAnterior = document.getElementById("btn-anterior");

let indiceAtual = 0;

function atualizarCarrossel() {
    const larguraSlide = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${indiceAtual * larguraSlide}px)`;
}

// Busca os produtos do localStorage (se já houver cache) ou do arquivo JSON
async function carregarDadosJSON(forcarReset = false) {
    if (!forcarReset) {
        const dadosCache = carregar(STORAGE_KEYS.CATALOGO, null);
        if (
            dadosCache &&
            dadosCache.versaoEstoque === 1 &&
            Array.isArray(dadosCache.produtos) &&
            dadosCache.produtos.length > 0 &&
            dadosCache.produtos[0].estoque
        ) {
            cotacaoDolar = Number(dadosCache.cotacaoDolar) || 5.4;
            listaProdutos = dadosCache.produtos;
            atualizarContador();
            renderizarGaleria();
            return;
        }
    }
    try {
        const resposta = await fetch("./dados/produtos.json");
        if (!resposta.ok) throw new Error("Erro ao carregar produtos.json");
        const dados = await resposta.json();
        listaProdutos = dados.produtos || [];
        if (dados.cotacaoDolar) {
            cotacaoDolar = Number(dados.cotacaoDolar);
        }
        salvarCatalogoNoStorage();
        atualizarContador();
        renderizarGaleria();
    } catch (erro) {
        console.error("Erro ao carregar os produtos:", erro);
        contador.textContent = "Não foi possível carregar os produtos.";
    }
}

function obterProdutosFiltrados() {
    let filtrados = listaProdutos.filter((peca) => {
        const correspondeCategoria =
            categoriaSelecionada === "Todos" ||
            peca.categoria.toLowerCase() === categoriaSelecionada.toLowerCase();

        const correspondeBusca =
            peca.nome.toLowerCase().includes(termoPesquisa.toLowerCase()) ||
            peca.resumo.toLowerCase().includes(termoPesquisa.toLowerCase()) ||
            peca.categoria.toLowerCase().includes(termoPesquisa.toLowerCase());

        return correspondeCategoria && correspondeBusca;
    });

    if (ordenacaoSelecionada === "menor-preco") {
        filtrados.sort((a, b) => a.preco - b.preco);
    } else if (ordenacaoSelecionada === "maior-preco") {
        filtrados.sort((a, b) => b.preco - a.preco);
    } else if (ordenacaoSelecionada === "nome-az") {
        filtrados.sort((a, b) => a.nome.localeCompare(b.nome));
    }

    return filtrados;
}

//Atualiza a frase do contador de peças
function atualizarContador(qntPecas = listaProdutos.length) {
    let mensagem;
    if (qntPecas === 0) {
        mensagem = "Nenhuma peça disponível na loja ainda";
    } else if (qntPecas === 1) {
        mensagem = "1 peça disponível na loja";
    } else {
        mensagem = `${qntPecas} peças disponíveis na loja`;
    }
    contador.textContent = mensagem;
}

//Gera os cards dinamicamente na galeria já com os preços em BRL e USD
function renderizarGaleria() {
    const lista = obterProdutosFiltrados();
    atualizarContador(lista.length);
    if (lista.length === 0) {
        galeria.innerHTML = `
            <div class="estado-vazio">
                <h3>Nenhuma peça encontrada para este filtro.</h3>
                <p style="margin: 8px 0 16px; color: var(--cinza);">Tente buscar por outro termo ou volte para "Todos".</p>
                <button class="btn-primario" type="button" id="btn-resetar-busca">Mostrar Todas as Peças</button>
            </div>
        `;
        document.getElementById("btn-resetar-busca").addEventListener("click", () => {
            categoriaSelecionada = "Todos";
            termoPesquisa = "";
            ordenacaoSelecionada = "padrao";
            inputBuscaEl.value = "";
            selectOrdenacaoEl.value = "padrao";
            botoesFiltro.forEach((b) =>
                b.classList.toggle("ativo", b.dataset.categoria === "Todos")
            );
            renderizarGaleria();
        });
        return;
    }
    galeria.innerHTML = lista
        .map((peca) => {
            const valorBRL = `BRL ${peca.preco.toFixed(2)}`;
            const valorUSD = `USD ${(peca.preco / cotacaoDolar).toFixed(2)}`;

            return `
            <article class="card">
          <div class="corpo">
            <div class="card-img-box">
              <img src="${peca.imagem}" alt="${peca.nome}" loading="lazy">
            </div>
            <h2 class="titulo">${peca.nome}</h2>
          </div>
          <footer class="rodape-card">
            <div class="valores">
              <span class="valor">${valorBRL}</span>
              <span class="valor usd">${valorUSD}</span>
            </div>
              <button class="link btn-add" type="button" data-id="${peca.id}" aria-label="Adicionar ao carrinho">
              <svg class="icon-carrinho-card" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1.5"></circle>
                <circle cx="19" cy="21" r="1.5"></circle>
                <path d="M1.5 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.6a2 2 0 0 0 2-1.6L22.5 6H5.2"></path>
              </svg>
             </button>
            <a class="btn-comprar-card" href="#">Comprar</a>
          </footer>
        </article>
      `;
        })
        .join("");
    galeria.querySelectorAll(".btn-add").forEach((botao) => {
        botao.addEventListener("click", () => {
            adicionarAoCarrinho(Number(botao.dataset.id));
        });
    });
}
function totalItens() {
    let total = 0;
    carrinho.forEach((item) => {
        total = total + item.qtd;
    });
    return total;
}

function atualizarContadorCarrinho() {
    document.querySelector("#contador-carrinho").textContent = totalItens();
}

function alterarQuantidade(id, delta) {
    carrinho = carrinho.map((item) =>
        item.id === id ? { ...item, qtd: item.qtd + delta } : item,
    );

    salvar(STORAGE_KEYS.CARRINHO, carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

function removerDoCarrinho(id) {
    carrinho = carrinho.filter((item) => item.id !== id);

    salvar(STORAGE_KEYS.CARRINHO, carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

function totalCarrinho() {
    let total = 0;
    carrinho.forEach((item) => {
        total = total + buscarProduto(item.id).preco * item.qtd;
    });
    return total;
}

function renderizarCarrinho() {
    const lista = document.querySelector("#lista-carrinho");

    const linhas = carrinho.map((item) => {
        const peca = buscarProduto(item.id);
        const li = document.createElement("li");

        const texto = document.createElement("span");
        texto.textContent = `${item.qtd}x ${peca.nome} - ${formatarBRL(peca.preco * item.qtd)}`;

        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "-";
        menos.disabled = item.qtd <= 1;
        menos.addEventListener("click", () => alterarQuantidade(item.id, -1));

        const mais = document.createElement("button");
        mais.type = "button";
        mais.textContent = "+";
        mais.disabled = item.qtd >= QTD_MAX;
        mais.addEventListener("click", () => alterarQuantidade(item.id, 1));

        const remover = document.createElement("button");
        remover.type = "button";
        remover.textContent = "Remover";
        remover.addEventListener("click", () => removerDoCarrinho(item.id));

        li.append(texto, menos, mais, remover);
        return li;
    });

    lista.replaceChildren(...linhas);
    document.querySelector("#carrinho-vazio").hidden = carrinho.length > 0;

    const total = totalCarrinho();
    document.querySelector("#total-carrinho").textContent =
        `${formatarBRL(total)} / ${formatarUSD(total / cotacaoDolar)}`;
}

let idTimerAviso = null;

function mostrarAviso(texto) {
    const toast = document.querySelector("#toast");
    toast.textContent = texto;
    toast.hidden = false;

    clearTimeout(idTimerAviso);
    idTimerAviso = setTimeout(() => {
        toast.hidden = true;
    }, 3000);
}

function adicionarAoCarrinho(id) {
    const jaExiste = carrinho.filter((item) => item.id === id).length > 0;

    if (jaExiste) {
        carrinho = carrinho.map((item) =>
            item.id === id
                ? { ...item, qtd: Math.min(item.qtd + 1, QTD_MAX) }
                : item,
        );
    } else {
        carrinho = [...carrinho, { id: id, qtd: 1 }];
    }

    salvar(STORAGE_KEYS.CARRINHO, carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
    mostrarAviso(`${buscarProduto(id).nome} adicionado ao carrinho.`);
}

document.querySelector("#btn-abrir-carrinho").addEventListener("click", () => {
    renderizarCarrinho();
    document.querySelector("#painel-carrinho").hidden = false;
});

document.querySelector("#btn-fechar-carrinho").addEventListener("click", () => {
    document.querySelector("#painel-carrinho").hidden = true;
});

const btnTop = document.querySelector("#back-to-top");

btnTop.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth", // Deixa a rolagem suave
    });
});

botaoProximo.addEventListener("click", () => {
    indiceAtual++;
    if (indiceAtual >= slides.length) {
        indiceAtual = 0;
    }
    atualizarCarrossel();
});

botaoAnterior.addEventListener("click", () => {
    indiceAtual--;
    if (indiceAtual < 0) {
        indiceAtual = slides.length - 1;
    }
    atualizarCarrossel();
});

// Botões de Filtro de Categoria
botoesFiltro.forEach((botao) => {
    botao.addEventListener("click", () => {
        botoesFiltro.forEach((b) => b.classList.remove("ativo"));
        botao.classList.add("ativo");
        categoriaSelecionada = botao.dataset.categoria;
        renderizarGaleria();
    });
});

// Busca por texto em tempo real
inputBuscaEl.addEventListener("input", (e) => {
    termoPesquisa = e.target.value;
    renderizarGaleria();
});

formBuscaEl.addEventListener("submit", (e) => {
    e.preventDefault();
    termoPesquisa = inputBuscaEl.value;
    renderizarGaleria();
});

// Ordenação
selectOrdenacaoEl.addEventListener("change", (e) => {
    ordenacaoSelecionada = e.target.value;
    renderizarGaleria();
});

// Inicia carregando os produtos e verificando se veio ?categoria= na URL
window.onload = async () => {
    const paramsUrl = new URLSearchParams(window.location.search);
    const catUrl = paramsUrl.get("categoria");
    if (catUrl) {
        categoriaSelecionada = catUrl;
        botoesFiltro.forEach((b) => {
            b.classList.toggle(
                "ativo",
                b.dataset.categoria.toLowerCase() === catUrl.toLowerCase(),
            );
        });
    }
    await carregarDadosJSON();
};

atualizarContadorCarrinho();
