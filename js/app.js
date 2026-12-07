const STORAGE_KEYS = {
    CATALOGO: "gjjm_catalogo",
    COTACAO: "gjjm_cotacao",
    CARRINHO: "gjjm_carrinho",
    PEDIDOS: "gjjm_pedidos",
    PRODUTO_ATUAL: "gjjm_produto_selecionado",
};

const TAMANHOS = ["P", "M", "G"];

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
const obterEstoqueTamanho = (peca, tamanho) => peca.estoque[tamanho] ?? 0;
const obterPrimeiroTamanhoComEstoque = (peca) =>
    peca.tamanhos.filter((tam) => obterEstoqueTamanho(peca, tam) > 0)[0];
const mesmoItem = (item, id, tamanho) =>
    item.id === id && item.tamanho === tamanho;

let listaProdutos = [];
let cotacaoDolar = 5.4;
let carrinho = carregar(STORAGE_KEYS.CARRINHO, [])
    .filter((item) => item && item.id && item.tamanho)
    .map((item) => ({
        id: Number(item.id),
        tamanho: item.tamanho,
        qtd: Number(item.qtd ?? item.quantidade) || 1,
    }));
let historicoPedidos = carregar(STORAGE_KEYS.PEDIDOS, []);

const galeria = document.querySelector(".galeria");
const contador = document.querySelector("#contador");

let categoriaSelecionada = "Todos";
let termoPesquisa = "";
let ordenacaoSelecionada = "padrao";
const botoesFiltro = document.querySelectorAll(".filtro");
const formBuscaEl = document.getElementById("form-busca");
const inputBuscaEl = document.getElementById("input-busca");
const selectOrdenacaoEl = document.getElementById("select-ordenacao");

let pecaModalRapido = null;
const overlayEl = document.getElementById("overlay");
const modalProdutoEl = document.getElementById("modal-produto");
const btnFecharModalProdutoEl = document.getElementById("btn-fechar-modal-produto");
const modalImgPrincipalEl = document.getElementById("modal-img-principal");
const modalCategoriaEl = document.getElementById("modal-categoria");
const modalTituloEl = document.getElementById("modal-titulo");
const modalValorBrlEl = document.getElementById("modal-valor-brl");
const modalValorUsdEl = document.getElementById("modal-valor-usd");
const modalSelectTamanhoEl = document.getElementById("modal-select-tamanho");
const modalInfoEstoqueEl = document.getElementById("modal-info-estoque");
const erroTamanhoModalEl = document.getElementById("erro-tamanho-modal");
const btnAdicionarModalEl = document.getElementById("btn-adicionar-modal");

const carrinhoLateralEl = document.getElementById("carrinho-lateral");
const btnAbrirCarrinhoEl = document.getElementById("btn-abrir-carrinho");
const btnFecharCarrinhoEl = document.getElementById("btn-fechar-carrinho");
const carrinhoListaEl = document.getElementById("carrinho-lista");
const carrinhoVazioEl = document.getElementById("carrinho-vazio");
const carrinhoTotalBrlEl = document.getElementById("carrinho-total-brl");
const carrinhoTotalUsdEl = document.getElementById("carrinho-total-usd");
const btnLimparCarrinhoEl = document.getElementById("btn-limpar-carrinho");
const btnIrCheckoutEl = document.getElementById("btn-ir-checkout");

const contadorPedidosEl = document.getElementById("contador-pedidos");
const btnAbrirPedidosEl = document.getElementById("btn-abrir-pedidos");
const modalPedidosEl = document.getElementById("modal-pedidos");
const btnFecharPedidosEl = document.getElementById("btn-fechar-pedidos");
const listaHistoricoPedidosEl = document.getElementById("lista-historico-pedidos");
const btnLimparHistoricoEl = document.getElementById("btn-limpar-historico");

const modalCheckoutEl = document.getElementById("modal-checkout");
const btnFecharCheckoutEl = document.getElementById("btn-fechar-checkout");
const formCheckoutEl = document.getElementById("form-checkout");
const checkoutConteudoFormEl = document.getElementById("checkout-conteudo-form");
const checkoutSucessoEl = document.getElementById("checkout-sucesso");
const textoSucessoPedidoEl = document.getElementById("texto-sucesso-pedido");
const btnVoltarLojaEl = document.getElementById("btn-voltar-loja");
const checkoutResumoBrlEl = document.getElementById("checkout-resumo-brl");
const checkoutResumoUsdEl = document.getElementById("checkout-resumo-usd");
const inputCepEl = document.getElementById("cliente-cep");

const track = document.querySelector(".banner-slides");
const slides = Array.from(track.children);
const botaoProximo = document.getElementById("btn-proximo");
const botaoAnterior = document.getElementById("btn-anterior");

let indiceAtual = 0;

function atualizarCarrossel() {
    const larguraSlide = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${indiceAtual * larguraSlide}px)`;
}

function sincronizarCarrinhoComCatalogo() {
    const filtrado = carrinho.filter((item) => Boolean(buscarProduto(item.id)));
    if (filtrado.length !== carrinho.length) {
        carrinho = filtrado;
        salvar(STORAGE_KEYS.CARRINHO, carrinho);
    }
}

// Busca os produtos do localStorage (se já houver cache) ou do arquivo JSON
async function carregarDadosJSON(forcarReset = false) {
    if (!forcarReset) {
        const dadosCache = carregar(STORAGE_KEYS.CATALOGO, null);
        if (
            dadosCache &&
            dadosCache.versaoEstoque === 1 &&
            Array.isArray(dadosCache.produtos)
        ) {
            cotacaoDolar = Number(dadosCache.cotacaoDolar) || 5.4;
            listaProdutos = dadosCache.produtos;
            sincronizarCarrinhoComCatalogo(); 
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
        sincronizarCarrinhoComCatalogo(); 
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
            const segundaFoto =
                peca.galeria && peca.galeria.length > 1
                    ? peca.galeria[1]
                    : peca.imagem;

            const tamanhoInicial = obterPrimeiroTamanhoComEstoque(peca);
            const totalmenteEsgotado = !tamanhoInicial;

            return `
            <article class="card" data-id="${peca.id}">
              <div class="corpo">
                <a href="./produto.html?id=${peca.id}" class="card-img-box" data-ir-produto="${peca.id}">
                  <span class="badge-categoria-card">${peca.categoria}</span>
                  <img 
                    src="${peca.imagem}" 
                    data-img-frente="${peca.imagem}" 
                    data-img-verso="${segundaFoto}" 
                    alt="${peca.nome}" 
                    loading="lazy"
                  >
                </a>
                <h2 class="titulo">
                  <a href="./produto.html?id=${peca.id}" data-ir-produto="${peca.id}">${peca.nome}</a>
                </h2>
              </div>
              <footer class="rodape-card">
                <div class="valores">
                  <span class="valor">${valorBRL}</span>
                  <span class="valor usd">${valorUSD}</span>
                </div>
                <div class="acoes-card">
                  <button 
                    class="link btn-add" 
                    type="button" 
                    data-id="${peca.id}" 
                    ${totalmenteEsgotado ? "disabled style='opacity:0.4;cursor:not-allowed;'" : ""}
                    title="${totalmenteEsgotado ? "Produto esgotado" : `Adicionar ao carrinho (${tamanhoInicial})`}"
                    aria-label="Adicionar ao carrinho"
                  >
                    <svg class="icon-carrinho-card" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="9" cy="21" r="1.5"></circle>
                      <circle cx="19" cy="21" r="1.5"></circle>
                      <path d="M1.5 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.6a2 2 0 0 0 2-1.6L22.5 6H5.2"></path>
                    </svg>
                  </button>
                  <a class="btn-comprar-card" href="./produto.html?id=${peca.id}" data-ir-produto="${peca.id}">
                    ${totalmenteEsgotado ? "Esgotado" : "Comprar"}
                  </a>
                </div>
              </footer>
            </article>
            `;
        })
        .join("");
    galeria.querySelectorAll(".btn-add").forEach((botao) => {
        botao.addEventListener("click", () => {
            const peca = buscarProduto(Number(botao.dataset.id));
            if (peca) {
                abrirModalSelecaoTamanho(peca);
            }
        });
    });
}

function abrirModalSelecaoTamanho(peca) {
    pecaModalRapido = peca;
    erroTamanhoModalEl.hidden = true;

    modalImgPrincipalEl.src = peca.imagem;
    modalImgPrincipalEl.alt = peca.nome;
    modalCategoriaEl.textContent = peca.categoria;
    modalTituloEl.textContent = peca.nome;
    modalValorBrlEl.textContent = formatarBRL(peca.preco);
    modalValorUsdEl.textContent = formatarUSD(peca.preco / cotacaoDolar);

    const tamanhoInicial = obterPrimeiroTamanhoComEstoque(peca);

    if (!tamanhoInicial) {
        const opcaoEsgotado = document.createElement("option");
        opcaoEsgotado.value = "";
        opcaoEsgotado.disabled = true;
        opcaoEsgotado.selected = true;
        opcaoEsgotado.textContent = "Todos os tamanhos esgotados";

        modalSelectTamanhoEl.replaceChildren(opcaoEsgotado);
        modalSelectTamanhoEl.disabled = true;
        btnAdicionarModalEl.disabled = true;
        modalInfoEstoqueEl.hidden = false;
        modalInfoEstoqueEl.textContent = "Peça esgotada em todos os tamanhos.";
        modalInfoEstoqueEl.className = "info-estoque-tamanho esgotado";
    } else {
        const opcoes = peca.tamanhos.map((tam) => {
            const estoque = obterEstoqueTamanho(peca, tam);
            const opcao = document.createElement("option");
            opcao.value = tam;
            opcao.disabled = estoque <= 0;
            opcao.selected = tam === tamanhoInicial;

            let sufixo = "";
            if (estoque <= 0) {
                sufixo = " — Esgotado";
            } else if (estoque === 1) {
                sufixo = " — Última peça!";
            }
            opcao.textContent = `Tamanho ${tam}${sufixo}`;
            return opcao;
        });

        modalSelectTamanhoEl.replaceChildren(...opcoes);
        modalSelectTamanhoEl.disabled = false;
        btnAdicionarModalEl.disabled = false;
        atualizarAvisoEstoqueModal();
    }

    overlayEl.hidden = false;
    modalProdutoEl.hidden = false;
}

function atualizarAvisoEstoqueModal() {
    if (!pecaModalRapido || !modalSelectTamanhoEl.value) return;

    const estoque = obterEstoqueTamanho(
        pecaModalRapido,
        modalSelectTamanhoEl.value,
    );
    if (estoque === 1) {
        modalInfoEstoqueEl.hidden = false;
        modalInfoEstoqueEl.textContent = `Última peça disponível no tamanho ${modalSelectTamanhoEl.value}!`;
        modalInfoEstoqueEl.className = "info-estoque-tamanho baixo";
    } else {
        modalInfoEstoqueEl.hidden = true;
        modalInfoEstoqueEl.textContent = "";
    }
}

function fecharTodosModais() {
    carrinhoLateralEl.classList.remove("aberto");
    carrinhoLateralEl.setAttribute("aria-hidden", "true");
    modalProdutoEl.hidden = true;
    modalCheckoutEl.hidden = true;
    modalPedidosEl.hidden = true;
    overlayEl.hidden = true;
}

function abrirCarrinhoLateral() {
    renderizarCarrinho();
    overlayEl.hidden = false;
    carrinhoLateralEl.classList.add("aberto");
    carrinhoLateralEl.setAttribute("aria-hidden", "false");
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

function atualizarCarrinho() {
    salvar(STORAGE_KEYS.CARRINHO, carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

function darBaixaNoEstoque(itensComprados) {
    itensComprados.forEach((item) => {
        listaProdutos = listaProdutos.map((peca) => {
            if (peca.id !== item.id) return peca;
            const novoEstoque = {
                ...peca.estoque,
                [item.tamanho]: Math.max(
                    0,
                    obterEstoqueTamanho(peca, item.tamanho) - item.qtd,
                ),
            };
            return { ...peca, estoque: novoEstoque };
        });
    });
    salvarCatalogoNoStorage();
}

function adicionarPedido(novoPedido) {
    const novoHistorico = [novoPedido, ...historicoPedidos];
    if (!salvar(STORAGE_KEYS.PEDIDOS, novoHistorico)) return false;

    historicoPedidos = novoHistorico;
    renderizarHistoricoPedidos();
    return true;
}

function limparHistoricoPedidos() {
    historicoPedidos = [];
    salvar(STORAGE_KEYS.PEDIDOS, historicoPedidos);
    renderizarHistoricoPedidos();
    mostrarAviso("Histórico de pedidos removido.");
}

function renderizarHistoricoPedidos() {
    contadorPedidosEl.textContent = historicoPedidos.length;

    if (historicoPedidos.length === 0) {
        const vazio = document.createElement("p");
        vazio.className = "carrinho-vazio";
        vazio.textContent = "Nenhum pedido registrado ainda.";
        listaHistoricoPedidosEl.replaceChildren(vazio);
        return;
    }

    const cartoes = historicoPedidos.map((pedido) => {
        const cartao = document.createElement("article");
        cartao.className = "card-pedido-salvo";

        const cabecalho = document.createElement("header");
        const titulo = document.createElement("span");
        titulo.textContent = `Pedido #${pedido.id} — ${pedido.cliente}`;
        const data = document.createElement("span");
        data.textContent = pedido.data;
        cabecalho.append(titulo, data);

        const dados = document.createElement("p");
        dados.textContent = `Pagamento: ${pedido.pagamento} | CEP: ${pedido.cep}`;

        const itens = document.createElement("ul");
        const linhas = pedido.itens.map((item) => {
            const li = document.createElement("li");
            const qtdItem = item.qtd ?? item.quantidade ?? 1;
            li.textContent = `${qtdItem}x ${item.nome} (Tam: ${item.tamanho})`;
            return li;
        });
        itens.replaceChildren(...linhas);

        const total = document.createElement("p");
        total.textContent = `Total: ${pedido.totalBRL} (${pedido.totalUSD})`;

        cartao.append(cabecalho, dados, itens, total);
        return cartao;
    });

    listaHistoricoPedidosEl.replaceChildren(...cartoes);
}

function abrirModalPedidos() {
    renderizarHistoricoPedidos();
    overlayEl.hidden = false;
    modalPedidosEl.hidden = false;
}

function abrirModalCheckout() {
    if (carrinho.length === 0) return;

    const total = totalCarrinho();
    checkoutResumoBrlEl.textContent = formatarBRL(total);
    checkoutResumoUsdEl.textContent = `(${formatarUSD(total / cotacaoDolar)})`;

    formCheckoutEl
        .querySelectorAll(".campo-grupo")
        .forEach((grupo) => grupo.classList.remove("invalido"));

    carrinhoLateralEl.classList.remove("aberto");
    carrinhoLateralEl.setAttribute("aria-hidden", "true");
    checkoutConteudoFormEl.hidden = false;
    checkoutSucessoEl.hidden = true;
    modalCheckoutEl.hidden = false;
    overlayEl.hidden = false;
}

function validarCheckout() {
    let valido = true;

    const nomeEl = document.getElementById("cliente-nome");
    const emailEl = document.getElementById("cliente-email");
    const enderecoEl = document.getElementById("cliente-endereco");
    const pagamentoEl = document.getElementById("cliente-pagamento");

    const marcarCampo = (campo, invalido) => {
        campo.closest(".campo-grupo").classList.toggle("invalido", invalido);
        if (invalido) valido = false;
    };

    marcarCampo(nomeEl, nomeEl.value.trim().split(/\s+/).length < 2);
    marcarCampo(
        emailEl,
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim()),
    );
    marcarCampo(inputCepEl, inputCepEl.value.replace(/\D/g, "").length !== 8);
    marcarCampo(enderecoEl, enderecoEl.value.trim().length < 6);
    marcarCampo(pagamentoEl, pagamentoEl.value === "");

    return valido;
}

function alterarQuantidade(id, tamanho, delta) {
    const item = carrinho.filter((i) => mesmoItem(i, id, tamanho))[0];
    if (!item) return;

    if (delta > 0) {
        const estoque = obterEstoqueTamanho(buscarProduto(id), tamanho);
        if (item.qtd + delta > estoque) {
            mostrarAviso(
                `Estoque máximo atingido: ${estoque} un. no tamanho ${tamanho}.`,
            );
            return;
        }
    }

    carrinho = carrinho
        .map((i) =>
            mesmoItem(i, id, tamanho) ? { ...i, qtd: i.qtd + delta } : i,
        )
        .filter((i) => i.qtd > 0);

    atualizarCarrinho();
}

function removerDoCarrinho(id, tamanho) {
    carrinho = carrinho.filter((item) => !mesmoItem(item, id, tamanho));
    atualizarCarrinho();
}

function esvaziarCarrinho() {
    carrinho = [];
    atualizarCarrinho();
    mostrarAviso("Carrinho esvaziado.");
}

function totalCarrinho() {
    let total = 0;
    carrinho.forEach((item) => {
        const peca = buscarProduto(item.id);
        if (peca) total = total + peca.preco * item.qtd;
    });
    return total;
}

function renderizarCarrinho() {
    const linhas = carrinho
    .filter((item) => Boolean(buscarProduto(item.id)))
    .map((item) => {
        const peca = buscarProduto(item.id);

        const linha = document.createElement("div");
        linha.className = "item-carrinho";

        const imagem = document.createElement("img");
        imagem.src = peca.imagem;
        imagem.alt = peca.nome;

        const info = document.createElement("div");
        info.className = "item-carrinho-info";

        const nome = document.createElement("h4");
        nome.textContent = peca.nome;

        const detalhes = document.createElement("p");
        detalhes.className = "item-carrinho-meta";
        detalhes.textContent = `Tam: ${item.tamanho} | ${formatarBRL(peca.preco)} (${formatarUSD(peca.preco / cotacaoDolar)})`;

        const controles = document.createElement("div");
        controles.className = "item-carrinho-controles";

        const controleQtd = document.createElement("div");
        controleQtd.className = "controle-qtd";

        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "-";
        menos.addEventListener("click", () =>
            alterarQuantidade(item.id, item.tamanho, -1),
        );

        const quantidade = document.createElement("span");
        quantidade.textContent = item.qtd;

        const mais = document.createElement("button");
        mais.type = "button";
        mais.textContent = "+";
        mais.addEventListener("click", () =>
            alterarQuantidade(item.id, item.tamanho, 1),
        );

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "btn-remover-item";
        remover.textContent = "Remover";
        remover.addEventListener("click", () =>
            removerDoCarrinho(item.id, item.tamanho),
        );

        controleQtd.append(menos, quantidade, mais);
        controles.append(controleQtd, remover);
        info.append(nome, detalhes, controles);
        linha.append(imagem, info);
        return linha;
    });

    carrinhoListaEl.replaceChildren(...linhas);
    carrinhoVazioEl.hidden = carrinho.length > 0;
    btnIrCheckoutEl.disabled = carrinho.length === 0;
    btnLimparCarrinhoEl.disabled = carrinho.length === 0;

    const total = totalCarrinho();
    carrinhoTotalBrlEl.textContent = formatarBRL(total);
    carrinhoTotalUsdEl.textContent = formatarUSD(total / cotacaoDolar);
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

function adicionarAoCarrinho(id, tamanho) {
    const peca = buscarProduto(id);
    const estoque = obterEstoqueTamanho(peca, tamanho);
    const existente = carrinho.filter((item) => mesmoItem(item, id, tamanho))[0];
    const qtdNoCarrinho = existente ? existente.qtd : 0;

    if (qtdNoCarrinho + 1 > estoque) {
        mostrarAviso(
            `Limite de estoque atingido: só existem ${estoque} un. no tamanho ${tamanho}.`,
        );
        return false;
    }

    if (existente) {
        carrinho = carrinho.map((item) =>
            mesmoItem(item, id, tamanho) ? { ...item, qtd: item.qtd + 1 } : item,
        );
    } else {
        carrinho = [...carrinho, { id: id, tamanho: tamanho, qtd: 1 }];
    }

    atualizarCarrinho();
    mostrarAviso(`${peca.nome} (Tam: ${tamanho}) adicionado ao carrinho.`);
    return true;
}

modalSelectTamanhoEl.addEventListener("change", () => {
    erroTamanhoModalEl.hidden = true;
    atualizarAvisoEstoqueModal();
});

btnAdicionarModalEl.addEventListener("click", () => {
    const tamanhoEscolhido = modalSelectTamanhoEl.value;
    if (!pecaModalRapido || !tamanhoEscolhido) {
        erroTamanhoModalEl.hidden = false;
        return;
    }
    if (adicionarAoCarrinho(pecaModalRapido.id, tamanhoEscolhido)) {
        fecharTodosModais();
        abrirCarrinhoLateral();
    }
});

btnFecharModalProdutoEl.addEventListener("click", fecharTodosModais);
btnAbrirCarrinhoEl.addEventListener("click", abrirCarrinhoLateral);
btnFecharCarrinhoEl.addEventListener("click", fecharTodosModais);
overlayEl.addEventListener("click", fecharTodosModais);
btnLimparCarrinhoEl.addEventListener("click", esvaziarCarrinho);

btnAbrirPedidosEl.addEventListener("click", abrirModalPedidos);
btnFecharCheckoutEl.addEventListener("click", fecharTodosModais);
btnFecharPedidosEl.addEventListener("click", fecharTodosModais);
btnVoltarLojaEl.addEventListener("click", fecharTodosModais);
btnLimparHistoricoEl.addEventListener("click", limparHistoricoPedidos);
btnIrCheckoutEl.addEventListener("click", abrirModalCheckout);

inputCepEl.addEventListener("input", (e) => {
    let valor = e.target.value.replace(/\D/g, "").slice(0, 8);
    if (valor.length > 5) valor = `${valor.slice(0, 5)}-${valor.slice(5)}`;
    e.target.value = valor;
});

formCheckoutEl.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!validarCheckout()) return;

    const nome = document.getElementById("cliente-nome").value.trim();
    const cep = inputCepEl.value.trim();
    const formaPagamento = document.getElementById("cliente-pagamento").value;
    const total = totalCarrinho();

    const novoPedido = {
        id: (historicoPedidos[0]?.id ?? 1000) + 1,
        cliente: nome,
        cep: cep,
        pagamento: formaPagamento,
        data: new Date().toLocaleString("pt-BR"),
        totalBRL: formatarBRL(total),
        totalUSD: formatarUSD(total / cotacaoDolar),
        itens: carrinho.map((item) => ({
            id: item.id,
            nome: buscarProduto(item.id).nome,
            tamanho: item.tamanho,
            qtd: item.qtd,
            preco: buscarProduto(item.id).preco,
        })),
    };

    if (!adicionarPedido(novoPedido)) {
        mostrarAviso("Não foi possível salvar o pedido no navegador.");
        return;
    }

    darBaixaNoEstoque(carrinho);

    carrinho = [];
    atualizarCarrinho();
    renderizarGaleria();
    formCheckoutEl.reset();

    checkoutConteudoFormEl.hidden = true;
    checkoutSucessoEl.hidden = false;
    textoSucessoPedidoEl.textContent = `Obrigado, ${nome}! Seu pedido #${novoPedido.id} de ${novoPedido.totalBRL} (${novoPedido.totalUSD}) via ${formaPagamento} foi confirmado e o estoque foi atualizado.`;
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
        categoriaSelecionada = botao.dataset.categoria;
        botoesFiltro.forEach((b) => b.classList.toggle("ativo", b === botao));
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

// Troca de imagem Frente/Verso ao passar o mouse no card
galeria.addEventListener(
    "mouseover",
    (e) => {
        const img = e.target.closest("img[data-img-verso]");
        if (img && img.dataset.imgVerso) {
            img.src = img.dataset.imgVerso;
        }
    },
    true,
);

galeria.addEventListener(
    "mouseout",
    (e) => {
        const img = e.target.closest("img[data-img-frente]");
        if (img && img.dataset.imgFrente) {
            img.src = img.dataset.imgFrente;
        }
    },
    true,
);

galeria.addEventListener("click", (e) => {
    const linkProduto = e.target.closest("[data-ir-produto]");
    if (linkProduto) {
        const idPeca = Number(linkProduto.dataset.irProduto);
        const peca = buscarProduto(idPeca);
        if (peca) {
            salvar(STORAGE_KEYS.PRODUTO_ATUAL, peca);
        }
    }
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
    atualizarContadorCarrinho();
    renderizarHistoricoPedidos();
};