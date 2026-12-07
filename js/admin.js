const STORAGE_KEYS = {
    CATALOGO: "gjjm_catalogo",
    COTACAO: "gjjm_cotacao",
    CARRINHO: "gjjm_carrinho",
    PEDIDOS: "gjjm_pedidos",
    PRODUTO_ATUAL: "gjjm_produto_selecionado",
};

let listaProdutos = [];
let cotacaoDolar = 5.4;

function carregar(chave, padrao) {
    try {
        return JSON.parse(localStorage.getItem(chave)) ?? padrao;
    } catch {
        return padrao;
    }
}

function salvar(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
}

function salvarCatalogoNoStorage() {
    salvar(STORAGE_KEYS.CATALOGO, {
        versaoEstoque: 1,
        cotacaoDolar: cotacaoDolar,
        produtos: listaProdutos,
    });
}

async function carregarDadosJSON() {
    const dadosCache = carregar(STORAGE_KEYS.CATALOGO, null);
    if (dadosCache && Array.isArray(dadosCache.produtos)) {
        cotacaoDolar = Number(dadosCache.cotacaoDolar) || 5.4;
        listaProdutos = dadosCache.produtos;
        renderizarTabela();
        return;
    }
    const resposta = await fetch("./dados/produtos.json");
    const dados = await resposta.json();
    listaProdutos = dados.produtos || [];
    cotacaoDolar = Number(dados.cotacaoDolar) || 5.4;
    salvarCatalogoNoStorage();
    renderizarTabela();
}

const tbody = document.querySelector("#tbody-produtos");

function renderizarTabela() {
    if (listaProdutos.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 24px; color: var(--cinza);">
                    Nenhuma peça cadastrada no catálogo.
                </td>
            </tr>
        `;
        return;
    }
    tbody.innerHTML = listaProdutos
        .map((peca) => {
            const est = peca.estoque || {};
            return `
                <tr>
                    <td>#${peca.id}</td>
                    <td><img src="${peca.imagem}" alt="${peca.nome}" width="50"></td>
                    <td>${peca.nome}</td>
                    <td>${peca.categoria}</td>
                    <td>BRL ${Number(peca.preco).toFixed(2)}</td>
                    <td>P:${est.P ?? 0} | M:${est.M ?? 0} | G:${est.G ?? 0} | GG:${est.GG ?? 0}</td>
                    <td>
                        <a href="./edit.html?id=${peca.id}" class="btn-alterar">Alterar</a>
                        <button type="button" class="btn-excluir" data-id="${peca.id}">Excluir</button>
                    </td>
                </tr>
            `;
        })
        .join("");

    // Liga o evento de clique nos botões Excluir recém-criados
    tbody.querySelectorAll(".btn-excluir").forEach((botao) => {
        botao.addEventListener("click", () => {
            excluirPeca(Number(botao.dataset.id));
        });
    });
}

function excluirPeca(id) {
    if (!confirm("Deseja realmente excluir esta peça?")) return;

    listaProdutos = listaProdutos.filter((peca) => peca.id !== id);
    salvarCatalogoNoStorage();

    // Opcional: remove a peça do carrinho também se ela estiver lá
    const carrinho = carregar(STORAGE_KEYS.CARRINHO, []);
    salvar(
        STORAGE_KEYS.CARRINHO,
        carrinho.filter((item) => item.id !== id),
    );
    const produtoAtual = carregar(STORAGE_KEYS.PRODUTO_ATUAL, null);
    if (produtoAtual && Number(produtoAtual.id) === id) {
        localStorage.removeItem(STORAGE_KEYS.PRODUTO_ATUAL);
    }

    renderizarTabela();
}

window.onload = () => carregarDadosJSON();