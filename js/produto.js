const STORAGE_KEYS = {
    CATALOGO: "gjjm_catalogo",
    COTACAO: "gjjm_cotacao",
    CARRINHO: "gjjm_carrinho",
    PEDIDOS: "gjjm_pedidos",
    PRODUTO_ATUAL: "gjjm_produto_selecionado",
};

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

let pecaAtual = null;
let tamanhoSelecionado = null;
let quantidadeSelecionada = 1;

const buscarProduto = (id) => listaProdutos.filter((p) => p.id === id)[0];
const formatarBRL = (valor) => `BRL ${valor.toFixed(2)}`;
const formatarUSD = (valor) => `USD ${valor.toFixed(2)}`;

const breadcrumbCatEl = document.querySelector("#breadcrumb-categoria");
const breadcrumbNomeEl = document.querySelector("#breadcrumb-nome");
const fotoPrincipalEl = document.querySelector("#produto-foto-principal");
const miniaturasEl = document.querySelector("#produto-miniaturas");
const categoriaEl = document.querySelector("#produto-categoria");
const tituloEl = document.querySelector("#produto-titulo");
const codigoEl = document.querySelector("#produto-codigo");
const valorBrlEl = document.querySelector("#produto-valor-brl");
const valorUsdEl = document.querySelector("#produto-valor-usd");
const parcelamentoEl = document.querySelector("#produto-parcelamento");
const resumoEl = document.querySelector("#produto-resumo");
const selectTamanhoEl = document.querySelector("#select-tamanho-produto");
const infoEstoqueEl = document.querySelector("#info-estoque-pagina");
const erroTamanhoEl = document.querySelector("#erro-tamanho-pagina");
const qtdValorEl = document.querySelector("#qtd-produto-valor");
const btnDiminuirQtdEl = document.querySelector("#btn-diminuir-qtd");
const btnAumentarQtdEl = document.querySelector("#btn-aumentar-qtd");
const btnAdicionarPaginaEl = document.querySelector("#btn-adicionar-pagina");
const btnComprarAgoraEl = document.querySelector("#btn-comprar-agora");
const galeriaRelacionadosEl = document.querySelector("#galeria-relacionados");

const overlayEl = document.querySelector("#overlay");
const carrinhoLateralEl = document.querySelector("#carrinho-lateral");
const btnAbrirCarrinhoEl = document.querySelector("#btn-abrir-carrinho");
const btnFecharCarrinhoEl = document.querySelector("#btn-fechar-carrinho");
const carrinhoListaEl = document.querySelector("#carrinho-lista");
const contadorCarrinhoEl = document.querySelector("#contador-carrinho");
const carrinhoTotalBrlEl = document.querySelector("#carrinho-total-brl");
const carrinhoTotalUsdEl = document.querySelector("#carrinho-total-usd");
const btnIrCheckoutEl = document.querySelector("#btn-ir-checkout");
const btnLimparCarrinhoEl = document.querySelector("#btn-limpar-carrinho");

const btnAbrirPedidosEl = document.querySelector("#btn-abrir-pedidos");
const contadorPedidosEl = document.querySelector("#contador-pedidos");
const modalPedidosEl = document.querySelector("#modal-pedidos");
const btnFecharPedidosEl = document.querySelector("#btn-fechar-pedidos");
const listaHistoricoPedidosEl = document.querySelector("#lista-historico-pedidos");
const btnLimparHistoricoEl = document.querySelector("#btn-limpar-historico");

const modalCheckoutEl = document.querySelector("#modal-checkout");
const btnFecharCheckoutEl = document.querySelector("#btn-fechar-checkout");
const formCheckoutEl = document.querySelector("#form-checkout");
const checkoutConteudoFormEl = document.querySelector("#checkout-conteudo-form");
const checkoutSucessoEl = document.querySelector("#checkout-sucesso");
const textoSucessoPedidoEl = document.querySelector("#texto-sucesso-pedido");
const checkoutResumoBrlEl = document.querySelector("#checkout-resumo-brl");
const checkoutResumoUsdEl = document.querySelector("#checkout-resumo-usd");
const btnVoltarLojaEl = document.querySelector("#btn-voltar-loja");
const inputCepEl = document.querySelector("#cliente-cep");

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

function obterEstoqueTamanho(peca, tamanho) {
    if (!peca || !peca.estoque) return 0;
    return Number(peca.estoque[tamanho]) || 0;
}

function obterPrimeiroTamanhoComEstoque(peca) {
    if (!peca || !peca.tamanhos) return null;
    return peca.tamanhos.filter((t) => obterEstoqueTamanho(peca, t) > 0)[0] || null;
}

function darBaixaNoEstoque(itensComprados) {
    itensComprados.forEach((item) => {
        listaProdutos = listaProdutos.map((prod) => {
            if (prod.id !== item.id) return prod;
            const novoEstoque = {
                ...prod.estoque,
                [item.tamanho]: Math.max(
                    0,
                    (prod.estoque[item.tamanho] ?? 0) - item.qtd,
                ),
            };
            return { ...prod, estoque: novoEstoque };
        });
    });
    salvarCatalogoNoStorage();
}

async function carregarDadosJSON(forcarReset = false) {
    if (!forcarReset) {
        const dadosCache = carregar(STORAGE_KEYS.CATALOGO, null);
        if (dadosCache &&
            dadosCache.versaoEstoque === 1 &&
            Array.isArray(dadosCache.produtos)
        ) {
            cotacaoDolar = Number(dadosCache.cotacaoDolar) || 5.4;
            listaProdutos = dadosCache.produtos;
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
    } catch (erro) {
        console.error("Erro ao carregar produtos.json:", erro);
    }
}

function obterProdutoDaUrlOuStorage() {
    const params = new URLSearchParams(window.location.search);
    const idUrl = Number(params.get("id"));

    if (idUrl) {
        const encontrado = buscarProduto(idUrl);
        if (encontrado) {
            salvar(STORAGE_KEYS.PRODUTO_ATUAL, encontrado);
            return encontrado;
        }
    }

    const objSalvo = carregar(STORAGE_KEYS.PRODUTO_ATUAL, null);
    if (objSalvo) {
        const atualizado = buscarProduto(objSalvo.id);
        if (atualizado) return atualizado;
        localStorage.removeItem(STORAGE_KEYS.PRODUTO_ATUAL);
    }

    return listaProdutos[0] || null;
}

function atualizarTextoEstoqueTamanho() {
    if (!pecaAtual) return;

    if (!tamanhoSelecionado) {
        infoEstoqueEl.hidden = false;
        infoEstoqueEl.textContent = "Peça esgotada em todos os tamanhos.";
        infoEstoqueEl.className = "info-estoque-tamanho esgotado";
        btnAdicionarPaginaEl.disabled = true;
        btnComprarAgoraEl.disabled = true;
        btnAdicionarPaginaEl.style.opacity = "0.5";
        btnComprarAgoraEl.style.opacity = "0.5";
        return;
    }

    btnAdicionarPaginaEl.disabled = false;
    btnComprarAgoraEl.disabled = false;
    btnAdicionarPaginaEl.style.opacity = "1";
    btnComprarAgoraEl.style.opacity = "1";

    const qtdDisp = obterEstoqueTamanho(pecaAtual, tamanhoSelecionado);
    if (qtdDisp === 1) {
        infoEstoqueEl.hidden = false;
        infoEstoqueEl.textContent = `Última peça disponível no tamanho ${tamanhoSelecionado}!`;
        infoEstoqueEl.className = "info-estoque-tamanho baixo";
    } else {
        infoEstoqueEl.hidden = true;
        infoEstoqueEl.textContent = "";
    }

    if (quantidadeSelecionada > qtdDisp) {
        quantidadeSelecionada = Math.max(1, qtdDisp);
        qtdValorEl.textContent = quantidadeSelecionada;
    }
}

function renderizarPaginaProduto() {
    pecaAtual = obterProdutoDaUrlOuStorage();
    if (!pecaAtual) return;

    document.title = `${pecaAtual.nome} | SwagStore`;

    breadcrumbCatEl.textContent = pecaAtual.categoria;
    breadcrumbCatEl.href = `./index.html?categoria=${encodeURIComponent(pecaAtual.categoria)}`;
    breadcrumbNomeEl.textContent = pecaAtual.nome;

    categoriaEl.textContent = pecaAtual.categoria;
    tituloEl.textContent = pecaAtual.nome;
    codigoEl.textContent = `REF: #GJJM-${String(pecaAtual.id).padStart(3, "0")}`;
    resumoEl.textContent = pecaAtual.resumo;

    valorBrlEl.textContent = formatarBRL(pecaAtual.preco);
    valorUsdEl.textContent = formatarUSD(pecaAtual.preco / cotacaoDolar);
    const valorParcela = (pecaAtual.preco / 6).toFixed(2);
    parcelamentoEl.textContent = `ou em até 6x de BRL ${valorParcela} sem juros`;

    const fotos =
        pecaAtual.galeria && pecaAtual.galeria.length > 0
            ? pecaAtual.galeria
            : [pecaAtual.imagem];

    fotoPrincipalEl.src = fotos[0];
    fotoPrincipalEl.alt = pecaAtual.nome;

    miniaturasEl.innerHTML = fotos
        .map(
            (url, idx) => `
            <img 
                src="${url}" 
                alt="${pecaAtual.nome} - ângulo ${idx + 1}" 
                class="miniatura-img ${idx === 0 ? "ativa" : ""}" 
                data-foto-url="${url}"
            >
        `,
        )
        .join("");

    tamanhoSelecionado = obterPrimeiroTamanhoComEstoque(pecaAtual);
    quantidadeSelecionada = 1;
    qtdValorEl.textContent = "1";

    if (!tamanhoSelecionado) {
        selectTamanhoEl.disabled = true;
        selectTamanhoEl.innerHTML = `<option value="" disabled selected>Todos os tamanhos esgotados</option>`;
    } else {
        selectTamanhoEl.disabled = false;
        selectTamanhoEl.innerHTML = pecaAtual.tamanhos
            .map((tam) => {
                const est = obterEstoqueTamanho(pecaAtual, tam);
                const esgotado = est <= 0;
                const selecionado = tam === tamanhoSelecionado;
                const sufixoEstoque = esgotado
                    ? " — Esgotado"
                    : est === 1
                      ? " — Última peça!"
                      : "";

                return `<option value="${tam}" ${esgotado ? "disabled" : ""} ${
                    selecionado ? "selected" : ""
                }>Tamanho ${tam}${sufixoEstoque}</option>`;
            })
            .join("");
    }

    atualizarTextoEstoqueTamanho();
    renderizarRelacionados();
}

function renderizarRelacionados() {
    if (!pecaAtual) return;

    const relacionados = listaProdutos
        .filter((p) => p.categoria === pecaAtual.categoria && p.id !== pecaAtual.id)
        .slice(0, 4);

    galeriaRelacionadosEl.innerHTML = relacionados
        .map((peca) => {
            const segundaFoto =
                peca.galeria && peca.galeria.length > 1
                    ? peca.galeria[1]
                    : peca.imagem;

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
                            <span class="valor">${formatarBRL(peca.preco)}</span>
                            <span class="valor usd">${formatarUSD(peca.preco / cotacaoDolar)}</span>
                        </div>
                        <div class="acoes-card">
                            <a href="./produto.html?id=${peca.id}" class="btn-comprar-card" data-ir-produto="${peca.id}">
                                Ver Peça
                            </a>
                        </div>
                    </footer>
                </article>
            `;
        })
        .join("");
}

const mesmoItem = (item, id, tamanho) =>
    item.id === id && item.tamanho === tamanho;

function adicionarAoCarrinho(peca, tamanho, qtd = 1) {
    const estoqueMax = obterEstoqueTamanho(peca, tamanho);
    if (estoqueMax <= 0) {
        mostrarAviso(`O tamanho ${tamanho} está esgotado!`);
        return false;
    }

    const existente = carrinho.filter((item) =>
        mesmoItem(item, peca.id, tamanho),
    )[0];
    const jaNoCarrinho = existente ? existente.qtd : 0;

    if (jaNoCarrinho + qtd > estoqueMax) {
        mostrarAviso(
            `Limite de estoque! Só existem ${estoqueMax} un. no tamanho ${tamanho} (${jaNoCarrinho} já no carrinho).`,
        );
        return false;
    }

    if (existente) {
        carrinho = carrinho.map((item) =>
            mesmoItem(item, peca.id, tamanho)
                ? { ...item, qtd: item.qtd + qtd }
                : item,
        );
    } else {
        carrinho = [...carrinho, { id: peca.id, tamanho, qtd }];
    }

    atualizarCarrinho();
    mostrarAviso(`${qtd}x ${peca.nome} (Tam: ${tamanho}) adicionado ao carrinho!`);
    return true;
}

function alterarQuantidadeCarrinho(id, tamanho, delta) {
    const item = carrinho.filter((i) => mesmoItem(i, id, tamanho))[0];
    if (!item) return;

    if (delta > 0) {
        const peca = buscarProduto(item.id);
        const estoqueMax = obterEstoqueTamanho(peca, item.tamanho);
        if (item.qtd + delta > estoqueMax) {
            mostrarAviso(
                `Estoque máximo atingido (${estoqueMax} un. disponíveis no tamanho ${item.tamanho}).`,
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
    carrinho = carrinho.filter((i) => !mesmoItem(i, id, tamanho));
    atualizarCarrinho();
}

function esvaziarCarrinho() {
    carrinho = [];
    atualizarCarrinho();
    mostrarAviso("Carrinho esvaziado.");
}

function totalUnidadesCarrinho() {
    let total = 0;
    carrinho.forEach((item) => {
        if (buscarProduto(item.id)) total += item.qtd;
    });
    return total;
}

function totalValorCarrinho() {
    let total = 0;
    carrinho.forEach((item) => {
        const peca = buscarProduto(item.id);
        if (peca) total += peca.preco * item.qtd;
    });
    return total;
}

function atualizarInterfaceCarrinho() {
    const itensValidos = carrinho.filter((item) =>
        Boolean(buscarProduto(item.id)),
    );
    contadorCarrinhoEl.textContent = totalUnidadesCarrinho();

    const totalReais = totalValorCarrinho();
    carrinhoTotalBrlEl.textContent = formatarBRL(totalReais);
    carrinhoTotalUsdEl.textContent = formatarUSD(totalReais / cotacaoDolar);
    checkoutResumoBrlEl.textContent = formatarBRL(totalReais);
    checkoutResumoUsdEl.textContent = `(${formatarUSD(totalReais / cotacaoDolar)})`;

    if (itensValidos.length === 0) {
        carrinhoListaEl.innerHTML = `
            <div class="estado-vazio">
                <p>Seu carrinho está vazio.</p>
            </div>
        `;
        btnIrCheckoutEl.disabled = true;
        btnIrCheckoutEl.style.opacity = "0.5";
        return;
    }

    btnIrCheckoutEl.disabled = false;
    btnIrCheckoutEl.style.opacity = "1";

    carrinhoListaEl.innerHTML = itensValidos
        .map((item) => {
            const peca = buscarProduto(item.id);
            return `
            <div class="item-carrinho">
                <img src="${peca.imagem}" alt="${peca.nome}">
                <div class="item-carrinho-info">
                    <h4>${peca.nome}</h4>
                    <p class="item-carrinho-meta">
                        Tam: <strong>${item.tamanho}</strong> | ${formatarBRL(peca.preco)} (${formatarUSD(peca.preco / cotacaoDolar)})
                    </p>
                    <div class="item-carrinho-controles">
                        <div class="controle-qtd">
                            <button type="button" data-qtd-acao="diminuir" data-id="${item.id}" data-tamanho="${item.tamanho}">-</button>
                            <span>${item.qtd}</span>
                            <button type="button" data-qtd-acao="aumentar" data-id="${item.id}" data-tamanho="${item.tamanho}">+</button>
                        </div>
                        <button type="button" class="btn-remover-item" data-remover-id="${item.id}" data-remover-tamanho="${item.tamanho}">Remover</button>
                    </div>
                </div>
            </div>
        `;
        })
        .join("");
}

function atualizarCarrinho() {
    salvar(STORAGE_KEYS.CARRINHO, carrinho);
    atualizarInterfaceCarrinho();
}

function abrirCarrinhoLateral() {
    overlayEl.hidden = false;
    carrinhoLateralEl.classList.add("aberto");
    carrinhoLateralEl.setAttribute("aria-hidden", "false");
}

function fecharTodosModais() {
    carrinhoLateralEl.classList.remove("aberto");
    carrinhoLateralEl.setAttribute("aria-hidden", "true");
    modalCheckoutEl.hidden = true;
    modalPedidosEl.hidden = true;
    overlayEl.hidden = true;
}

function adicionarPedido(novoPedido) {
    historicoPedidos = [novoPedido, ...historicoPedidos];
    atualizarPedidos();
}

function limparHistoricoPedidos() {
    historicoPedidos = [];
    atualizarPedidos();
    mostrarAviso("Histórico de pedidos removido.");
}

function renderizarHistoricoPedidos() {
    contadorPedidosEl.textContent = historicoPedidos.length;

    if (historicoPedidos.length === 0) {
        listaHistoricoPedidosEl.innerHTML = `
            <div class="estado-vazio">
                <p>Nenhum pedido registrado no localStorage ainda.</p>
            </div>
        `;
        return;
    }

    listaHistoricoPedidosEl.innerHTML = historicoPedidos
        .map(
            (pedido) => `
            <article class="card-pedido-salvo">
                <header>
                    <span>Pedido #${pedido.id} — ${pedido.cliente}</span>
                    <span>${pedido.data}</span>
                </header>
                <p><strong>Pagamento:</strong> ${pedido.pagamento} | <strong>CEP:</strong> ${pedido.cep}</p>
                <ul>
                    ${pedido.itens
                        .map((i) => `<li>${i.qtd ?? i.quantidade ?? 1}x ${i.nome} (Tam: ${i.tamanho})</li>`)
                        .join("")}
                </ul>
                <p><strong>Total:</strong> ${pedido.totalBRL} (${pedido.totalUSD})</p>
            </article>
        `,
        )
        .join("");
}

function atualizarPedidos() {
    salvar(STORAGE_KEYS.PEDIDOS, historicoPedidos);
    renderizarHistoricoPedidos();
}

function validarCheckout() {
    let valido = true;
    const nomeEl = document.querySelector("#cliente-nome");
    const emailEl = document.querySelector("#cliente-email");
    const cepEl = document.querySelector("#cliente-cep");
    const enderecoEl = document.querySelector("#cliente-endereco");
    const pagamentoEl = document.querySelector("#cliente-pagamento");

    const marcarCampo = (input, invalido) => {
        input.closest(".campo-grupo").classList.toggle("invalido", invalido);
        if (invalido) valido = false;
    };

    marcarCampo(nomeEl, nomeEl.value.trim().split(/\s+/).length < 2);
    marcarCampo(
        emailEl,
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim()),
    );
    marcarCampo(cepEl, cepEl.value.replace(/\D/g, "").length !== 8);
    marcarCampo(enderecoEl, enderecoEl.value.trim().length < 6);
    marcarCampo(pagamentoEl, pagamentoEl.value === "");

    return valido;
}

miniaturasEl.addEventListener("click", (e) => {
    const thumb = e.target.closest(".miniatura-img");
    if (!thumb) return;
    fotoPrincipalEl.src = thumb.dataset.fotoUrl;
    miniaturasEl
        .querySelectorAll(".miniatura-img")
        .forEach((m) => m.classList.toggle("ativa", m === thumb));
});

selectTamanhoEl.addEventListener("change", (e) => {
    tamanhoSelecionado = e.target.value;
    erroTamanhoEl.hidden = true;
    atualizarTextoEstoqueTamanho();
});

btnDiminuirQtdEl.addEventListener("click", () => {
    if (quantidadeSelecionada > 1) {
        quantidadeSelecionada -= 1;
        qtdValorEl.textContent = quantidadeSelecionada;
    }
});

btnAumentarQtdEl.addEventListener("click", () => {
    if (!tamanhoSelecionado) return;
    const maxEstoque = obterEstoqueTamanho(pecaAtual, tamanhoSelecionado);
    if (quantidadeSelecionada < maxEstoque) {
        quantidadeSelecionada += 1;
        qtdValorEl.textContent = quantidadeSelecionada;
    } else {
        mostrarAviso(
            `Apenas ${maxEstoque} un. disponíveis em estoque no tamanho ${tamanhoSelecionado}!`,
        );
    }
});

btnAdicionarPaginaEl.addEventListener("click", () => {
    if (!tamanhoSelecionado) {
        erroTamanhoEl.hidden = false;
        return;
    }
    if (
        adicionarAoCarrinho(
            pecaAtual,
            tamanhoSelecionado,
            quantidadeSelecionada,
        )
    ) {
        abrirCarrinhoLateral();
    }
});

btnComprarAgoraEl.addEventListener("click", () => {
    if (!tamanhoSelecionado) {
        erroTamanhoEl.hidden = false;
        return;
    }
    if (
        adicionarAoCarrinho(
            pecaAtual,
            tamanhoSelecionado,
            quantidadeSelecionada,
        )
    ) {
        checkoutConteudoFormEl.hidden = false;
        checkoutSucessoEl.hidden = true;
        modalCheckoutEl.hidden = false;
        overlayEl.hidden = false;
    }
});

galeriaRelacionadosEl.addEventListener("click", (e) => {
    const link = e.target.closest("[data-ir-produto]");
    if (link) {
        const prod = buscarProduto(Number(link.dataset.irProduto));
        if (prod) salvar(STORAGE_KEYS.PRODUTO_ATUAL, prod);
    }
});

galeriaRelacionadosEl.addEventListener(
    "mouseover",
    (e) => {
        const img = e.target.closest("img[data-img-verso]");
        if (img && img.dataset.imgVerso) img.src = img.dataset.imgVerso;
    },
    true,
);

galeriaRelacionadosEl.addEventListener(
    "mouseout",
    (e) => {
        const img = e.target.closest("img[data-img-frente]");
        if (img && img.dataset.imgFrente) img.src = img.dataset.imgFrente;
    },
    true,
);

btnAbrirCarrinhoEl.addEventListener("click", abrirCarrinhoLateral);
btnAbrirPedidosEl.addEventListener("click", () => {
    renderizarHistoricoPedidos();
    overlayEl.hidden = false;
    modalPedidosEl.hidden = false;
});
btnFecharCarrinhoEl.addEventListener("click", fecharTodosModais);
btnFecharCheckoutEl.addEventListener("click", fecharTodosModais);
btnFecharPedidosEl.addEventListener("click", fecharTodosModais);
overlayEl.addEventListener("click", fecharTodosModais);
btnLimparHistoricoEl.addEventListener("click", limparHistoricoPedidos);

carrinhoListaEl.addEventListener("click", (e) => {
    const btnQtd = e.target.closest("[data-qtd-acao]");
    if (btnQtd) {
        const delta = btnQtd.dataset.qtdAcao === "aumentar" ? 1 : -1;
        alterarQuantidadeCarrinho(
            Number(btnQtd.dataset.id),
            btnQtd.dataset.tamanho,
            delta,
        );
        return;
    }
    const btnRemover = e.target.closest("[data-remover-id]");
    if (btnRemover) {
        removerDoCarrinho(
            Number(btnRemover.dataset.removerId),
            btnRemover.dataset.removerTamanho,
        );
    }
});

btnLimparCarrinhoEl.addEventListener("click", esvaziarCarrinho);

btnIrCheckoutEl.addEventListener("click", () => {
    if (carrinho.length === 0) return;
    carrinhoLateralEl.classList.remove("aberto");
    checkoutConteudoFormEl.hidden = false;
    checkoutSucessoEl.hidden = true;
    modalCheckoutEl.hidden = false;
    overlayEl.hidden = false;
});

inputCepEl.addEventListener("input", (e) => {
    let v = e.target.value.replace(/\D/g, "").slice(0, 8);
    if (v.length > 5) v = `${v.slice(0, 5)}-${v.slice(5)}`;
    e.target.value = v;
});

formCheckoutEl.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (!validarCheckout()) return;

    const nome = document.querySelector("#cliente-nome").value.trim();
    const cep = document.querySelector("#cliente-cep").value.trim();
    const formaPag = document.querySelector("#cliente-pagamento").value;
    const totalReais = totalValorCarrinho();

    darBaixaNoEstoque(carrinho);

    const novoPedido = {
        id: Math.floor(1000 + Math.random() * 9000),
        cliente: nome,
        cep,
        pagamento: formaPag,
        data: new Date().toLocaleString("pt-BR"),
        totalBRL: formatarBRL(totalReais),
        totalUSD: formatarUSD(totalReais / cotacaoDolar),
        itens: carrinho.filter((item) => Boolean(buscarProduto(item.id)))
            .map((item) => {
                const peca = buscarProduto(item.id);
                return {
                    id: item.id,
                    nome: peca.nome,
                    tamanho: item.tamanho,
                    qtd: item.qtd,
                    preco: peca.preco,
                };
            }),
    };

    adicionarPedido(novoPedido);

    carrinho = [];
    atualizarCarrinho();
    renderizarPaginaProduto();
    formCheckoutEl.reset();

    checkoutConteudoFormEl.hidden = true;
    checkoutSucessoEl.hidden = false;
    textoSucessoPedidoEl.textContent = `Obrigado, ${nome}! Seu pedido #${novoPedido.id} de ${novoPedido.totalBRL} (${novoPedido.totalUSD}) via ${formaPag} foi confirmado e o estoque foi atualizado.`;
});

btnVoltarLojaEl.addEventListener("click", fecharTodosModais);

window.onload = async () => {
    await carregarDadosJSON();
    renderizarPaginaProduto();
    atualizarInterfaceCarrinho();
    renderizarHistoricoPedidos();
};
