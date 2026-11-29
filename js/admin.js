const STORAGE_KEYS = {
    CATALOGO: "gjjm_catalogo",
    COTACAO: "gjjm_cotacao",
    CARRINHO: "gjjm_carrinho",
    PEDIDOS: "gjjm_pedidos",
    PRODUTO_ATUAL: "gjjm_produto_selecionado",
};

let listaProdutos = [];
let cotacaoDolar = 5.4;

let opcaoSelecionada = "Adicionar";
const botoesOpcao = document.querySelectorAll(".opcao");
const opcoesContent = document.querySelector("#opcoes-content");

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

function salvarCatalogoNoStorage(){
    salvar(STORAGE_KEYS.CATALOGO, {
        versaoEstoque: 1,
        cotacaoDolar: cotacaoDolar,
        produtos: listaProdutos,
    });
}

async function carregarDadosJSON() {
    const dadosCache = carregar(STORAGE_KEYS.CATALOGO, null);
    if(dadosCache && Array.isArray(dadosCache.produtos)){
        cotacaoDolar = Number(dadosCache.cotacaoDolar) || 5.4;
        listaProdutos = dadosCache.produtos;
        renderizarOpcoes();
        return;
    }
    const resposta = await fetch("./dados/produtos.json");
    const dados = await resposta.json();
    listaProdutos = dados.produtos || [];
    cotacaoDolar = Number(dados.cotacaoDolar) || 5.4;
    salvarCatalogoNoStorage();
    renderizarOpcoes();
}

function renderizarOpcoes(){
    if(opcaoSelecionada === "Adicionar"){
        opcoesContent.innerHTML = `
        <form id="form-adicionar">
                <p>
                    <label for="nome">Nome:</label><input type="text" name="nome" id="nome">
                </p>
                <p>
                    <label for="resumo">Resumo:</label><input type="text" name="resumo" id="resumo">
                </p>
                <p>
                    <label for="preço">Valor BRL:</label><input type="number" step="0.01" name="valorBRL" id="valorBRL">
                </p>
                <p>
                    <label for="categoria">Categoria:</label>
                    <select name="categoria" id="categoria">
                        <option value="Camisetas">Camisetas</option>
                        <option value="Casacos">Casacos</option>
                        <option value="Calças">Calças</option>
                        <option value="Bermudas">Bermudas</option>
                    </select>
                </p>
                <p>
                    <label for="tamanhos">Tamanhos: </label>
                    <p class="info-tamanho">
                        <input type="checkbox" name="tamanhoP" id="tamanhoP">
                        <label for="P">P</label>
                        <input type="checkbox" name="tamanhoM" id="tamanhoM">
                        <label for="M">M</label>
                        <input type="checkbox" name="tamanhoG" id="tamanhoG">
                        <label for="G">G</label>
                        <input type="checkbox" name="tamanhoGG" id="tamanhoGG">
                        <label for="GG">GG</label>
                    </p>
                </p>
                <p>
                    <label for="quantidadeEstoque">Quantidade no estoque</label>
                    <p class="info-qnt-estoque">
                        <label for="qnt-P">P</label>
                        <input type="number" name="qnt-P" id="qnt-P" min="0">
                        <label for="qnt-M">M</label>
                        <input type="number" name="qnt-M" id="qnt-M" min="0">
                        <label for="qnt-G">G</label>
                        <input type="number" name="qnt-G" id="qnt-G" min="0">
                        <label for="qnt-GG">GG</label>
                        <input type="number" name="qnt-GG" id="qnt-GG" min="0">
                    </p>
                </p>
                <p>
                    <label for="informar caminho da img">Caminho da img:</label>
                    <input type="text" name="caminho-img" id="caminho-img">
                </p>
                <button type="submit">Adicionar</button>
            </form> 
        `;

        const formAdicionar = document.querySelector("#form-adicionar");
        formAdicionar.addEventListener("submit", (evento) => {
            evento.preventDefault();
            adicionarPeca();
            formAdicionar.reset();
            alert("Peça adicionada com sucesso!");
        });
    } else if(opcaoSelecionada === "Atualizar"){
        opcoesContent.innerHTML = `<p>Tela de Atualizar</p>`;
    } else if(opcaoSelecionada === "Deletar"){
        opcoesContent.innerHTML = `<p>Tela de Deletar</p>`;
    }
}

function adicionarPeca(){
    const campoNome = document.querySelector("#nome");
    const campoResumo = document.querySelector("#resumo");
    const campoCategoria = document.querySelector("#categoria");
    const campoValorBRL = document.querySelector("#valorBRL");

    const checkP = document.querySelector("#tamanhoP");
    const checkM = document.querySelector("#tamanhoM");
    const checkG = document.querySelector("#tamanhoG");
    const checkGG = document.querySelector("#tamanhoGG");

    const inputQntP = document.querySelector("#qnt-P");
    const inputQntM = document.querySelector("#qnt-M");
    const inputQntG = document.querySelector("#qnt-G");
    const inputQntGG = document.querySelector("#qnt-GG");

    const campoCaminhoImg = document.querySelector("#caminho-img");

    const tamanhosEscolhidos = [];

    if(checkP.checked) tamanhosEscolhidos.push("P");
    if(checkM.checked) tamanhosEscolhidos.push("M");
    if(checkG.checked) tamanhosEscolhidos.push("G");
    if(checkGG.checked) tamanhosEscolhidos.push("GG");

    const novoId = listaProdutos.length + 1;

    const novaPeca = {
        id: novoId,
        nome: campoNome.value.trim(),
        resumo: campoResumo.value.trim(),
        categoria: campoCategoria.value,
        preco: Number(campoValorBRL.value),
        tamanhos: tamanhosEscolhidos,
        estoque: {
            P: Number(inputQntP.value) || 0,
            M: Number(inputQntM.value) || 0,
            G: Number(inputQntG.value) || 0,
            GG: Number(inputQntGG.value) || 0,
        },
        imagem: campoCaminhoImg.value.trim(),
        galeria: [campoCaminhoImg.value.trim()],
    };

    listaProdutos = [...listaProdutos, novaPeca];
    salvarCatalogoNoStorage();
}

botoesOpcao.forEach((botao) => {
    botao.addEventListener("click", () => {
        opcaoSelecionada = botao.dataset.opcao;
        botoesOpcao.forEach((b) => b.classList.toggle("ativo", b ===botao));
        renderizarOpcoes();
    });
});

window.onload = () => carregarDadosJSON();