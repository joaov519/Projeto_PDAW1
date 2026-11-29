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
        return;
    }
    const resposta = await fetch("./dados/produtos.json");
    const dados = await resposta.json();
    listaProdutos = dados.produtos || [];
    cotacaoDolar = Number(dados.cotacaoDolar) || 5.4;
    salvarCatalogoNoStorage();
}

const formAdicionar = document.querySelector("#form-adicionar");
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

const campoCaminhoImg = document.querySelector("caminho-img");

function adicionarPeca(){
    const tamanhosEscolhidos = [];
    if(checkP.checked) tamanhosEscolhidos.push("P");
    if(checkM.checked) tamanhosEscolhidos.push("M");
    if(checkG.checked) tamanhosEscolhidos.push("G");
    if(checkGG.checked) tamanhosEscolhidos.push("GG");

    const novoId = listaProdutos.length + 1;

    const novaPeca = {
        id: novoId,
        nome: campoNome.ariaValueMax.trim(),
        resumo: campoResumo.ariaValueMax.trim(),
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

formAdicionar.addEventListener("submit", (evento) => {
    evento.preventDefault();

    adicionarPeca();
    formAdicionar.reset();
    alert("Peça adicionada com sucesso!");
});

window.onload = () => carregarDadosJSON();