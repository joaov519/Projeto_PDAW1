const STORAGE_KEY_CATALOGO = "gjjm_catalogo";
const COTACAO_PADRAO = 5.4;
const TAMANHOS_DISPONIVEIS = ["P", "M", "G", "GG"];
const MAX_IMAGENS = 5;

let cotacaoAtual = COTACAO_PADRAO;
let listaProdutos = [];

const containerOpcoesEl = document.getElementById("opcoes-content");

let timerAviso = null;

function mostrarAviso(texto) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = texto;
    toast.hidden = false;

    clearTimeout(timerAviso);
    timerAviso = setTimeout(() => {
        toast.hidden = true;
    }, 3000);
}

function salvarCatalogo(produtos) {
    try {
        localStorage.setItem(
            STORAGE_KEY_CATALOGO,
            JSON.stringify({
                versaoEstoque: 1,
                cotacaoDolar: cotacaoAtual,
                produtos,
            }),
        );
        return true;
    } catch {
        return false;
    }
}

async function carregarCatalogo() {
    try {
        const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY_CATALOGO));
        if (salvo && Array.isArray(salvo.produtos)) {
            cotacaoAtual = Number(salvo.cotacaoDolar) || COTACAO_PADRAO;
            listaProdutos = salvo.produtos;
            return;
        }
    } catch {
        // segue para o fallback do JSON
    }

    try {
        const resposta = await fetch("./dados/produtos.json");
        if (!resposta.ok) throw new Error("Falha ao carregar produtos.json");
        const dados = await resposta.json();
        cotacaoAtual = Number(dados.cotacaoDolar) || COTACAO_PADRAO;
        listaProdutos = Array.isArray(dados.produtos) ? dados.produtos : [];
        salvarCatalogo(listaProdutos);
    } catch (erro) {
        console.error("Erro ao carregar catálogo inicial:", erro);
        listaProdutos = [];
    }
}

function criarLinhaImagem(valorInicial = "", permiteRemover = false) {
    const linha = document.createElement("div");
    linha.className = "campo-imagem-item";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "input-imagem-peca";
    input.placeholder = "./img/camisetas/exemplo.webp";
    input.value = valorInicial;

    linha.append(input);

    if (permiteRemover) {
        const btnRemover = document.createElement("button");
        btnRemover.type = "button";
        btnRemover.className = "btn-remover-imagem";
        btnRemover.textContent = "Remover";
        btnRemover.addEventListener("click", () => {
            linha.remove();
            atualizarEstadoBotaoAdicionarImagem();
        });
        linha.append(btnRemover);
    }

    return linha;
}

function atualizarEstadoBotaoAdicionarImagem() {
    const listaImagensEl = document.getElementById("lista-campos-imagem");
    const btnAddImg = document.getElementById("btn-adicionar-imagem");
    if (!listaImagensEl || !btnAddImg) return;

    const totalCampos = listaImagensEl.querySelectorAll(".campo-imagem-item").length;
    btnAddImg.disabled = totalCampos >= MAX_IMAGENS;
}

function renderizarFormulario() {
    containerOpcoesEl.innerHTML = `
        <section class="painel-cadastro-peca">
            <h2>Adicionar Nova Peça</h2>
            <form id="form-adicionar-peca" class="form-admin-peca" novalidate>
                <div class="campo-form">
                    <label for="nome">Nome da Peça *</label>
                    <input type="text" id="nome" name="nome" required placeholder="Ex.: Camiseta Boxy Swag" />
                </div>

                <div class="campo-form">
                    <label for="resumo">Resumo / Descrição *</label>
                    <textarea id="resumo" name="resumo" rows="3" required placeholder="Descrição curta da peça, tecido e modelagem"></textarea>
                </div>

                <div class="linha-dupla-form">
                    <div class="campo-form">
                        <label for="categoria">Categoria *</label>
                        <select id="categoria" name="categoria" required>
                            <option value="Camisetas">Camisetas</option>
                            <option value="Casacos">Casacos</option>
                            <option value="Calças">Calças</option>
                            <option value="Bermudas">Bermudas</option>
                        </select>
                    </div>

                    <div class="campo-form">
                        <label for="valorBRL">Valor BRL *</label>
                        <input type="number" id="valorBRL" name="valorBRL" step="0.01" min="0" required placeholder="0.00" />
                    </div>
                </div>

                <div class="campo-form">
                    <span class="label-bloco">Tamanhos disponíveis</span>
                    <div class="chips-tamanhos" id="chips-tamanhos">
                        ${TAMANHOS_DISPONIVEIS.map(
                            (tam) => `<button type="button" class="chip-tamanho ativo" data-tamanho="${tam}">${tam}</button>`,
                        ).join("")}
                    </div>
                </div>

                <div class="campo-form">
                    <span class="label-bloco">Quantidade no estoque por tamanho</span>
                    <div class="grade-estoque-tamanhos">
                        <div class="campo-estoque">
                            <label for="qnt-P">Tam P</label>
                            <input type="number" id="qnt-P" min="0" step="1" value="0" />
                        </div>
                        <div class="campo-estoque">
                            <label for="qnt-M">Tam M</label>
                            <input type="number" id="qnt-M" min="0" step="1" value="0" />
                        </div>
                        <div class="campo-estoque">
                            <label for="qnt-G">Tam G</label>
                            <input type="number" id="qnt-G" min="0" step="1" value="0" />
                        </div>
                        <div class="campo-estoque">
                            <label for="qnt-GG">Tam GG</label>
                            <input type="number" id="qnt-GG" min="0" step="1" value="0" />
                        </div>
                    </div>
                </div>

                <div class="campo-form">
                    <label>Caminhos das imagens (até ${MAX_IMAGENS})</label>
                    <div id="lista-campos-imagem" class="lista-campos-imagem"></div>
                    <button type="button" id="btn-adicionar-imagem" class="btn-secundario">+ Adicionar imagem</button>
                </div>

                <p id="msg-erro-form" class="msg-erro" hidden></p>

                <div class="acoes-form-admin">
                    <button type="submit" id="btn-salvar-peca" class="btn-primario">Salvar Peça</button>
                    <a href="./admin.html" class="btn-secundario">Cancelar</a>
                </div>
            </form>
        </section>
    `;

    const listaImagensEl = document.getElementById("lista-campos-imagem");
    listaImagensEl.append(criarLinhaImagem("", false));

    const btnAddImg = document.getElementById("btn-adicionar-imagem");
    btnAddImg.addEventListener("click", () => {
        const totalAtual = listaImagensEl.querySelectorAll(".campo-imagem-item").length;
        if (totalAtual >= MAX_IMAGENS) {
            atualizarEstadoBotaoAdicionarImagem();
            return;
        }
        listaImagensEl.append(criarLinhaImagem("", true));
        atualizarEstadoBotaoAdicionarImagem();
    });

    document.querySelectorAll(".chip-tamanho").forEach((chip) => {
        chip.addEventListener("click", () => {
            chip.classList.toggle("ativo");
        });
    });

    const formEl = document.getElementById("form-adicionar-peca");
    formEl.addEventListener("submit", (evento) => {
        evento.preventDefault();
        adicionarPeca();
    });

    atualizarEstadoBotaoAdicionarImagem();
}

function lerDadosDoFormulario() {
    const nome = document.getElementById("nome").value.trim();
    const resumo = document.getElementById("resumo").value.trim();
    const categoria = document.getElementById("categoria").value;
    const valorRaw = document.getElementById("valorBRL").value;
    const preco = Number(valorRaw);

    const tamanhosSelecionados = Array.from(
        document.querySelectorAll(".chip-tamanho.ativo"),
    ).map((chip) => chip.dataset.tamanho);

    const estoque = {
        P: Math.max(0, parseInt(document.getElementById("qnt-P").value, 10) || 0),
        M: Math.max(0, parseInt(document.getElementById("qnt-M").value, 10) || 0),
        G: Math.max(0, parseInt(document.getElementById("qnt-G").value, 10) || 0),
        GG: Math.max(0, parseInt(document.getElementById("qnt-GG").value, 10) || 0),
    };

    const imagens = Array.from(
        document.querySelectorAll(".input-imagem-peca"),
    )
        .map((input) => input.value.trim())
        .filter((caminho) => caminho.length > 0)
        .slice(0, MAX_IMAGENS);

    return {
        nome,
        resumo,
        categoria,
        preco,
        valorRaw,
        tamanhos: tamanhosSelecionados,
        estoque,
        imagens,
    };
}

function proximoId() {
    if (!Array.isArray(listaProdutos) || listaProdutos.length === 0) {
        return 1;
    }
    const maiorId = Math.max(
        ...listaProdutos.map((peca) => Number(peca.id) || 0),
    );
    return maiorId + 1;
}

function adicionarPeca() {
    const dados = lerDadosDoFormulario();
    const erroEl = document.getElementById("msg-erro-form");

    if (!dados.nome) {
        erroEl.textContent = "Informe o nome da peça.";
        erroEl.hidden = false;
        return;
    }

    if (!dados.resumo) {
        erroEl.textContent = "Informe o resumo ou descrição da peça.";
        erroEl.hidden = false;
        return;
    }

    if (dados.valorRaw === "" || Number.isNaN(dados.preco) || dados.preco < 0) {
        erroEl.textContent = "Informe um valor em BRL válido (maior ou igual a 0).";
        erroEl.hidden = false;
        return;
    }

    erroEl.hidden = true;

    const imagemPrincipal =
        dados.imagens[0] || "./img/logo/logo sem fundo.png";

    const novaPeca = {
        id: proximoId(),
        nome: dados.nome,
        resumo: dados.resumo,
        categoria: dados.categoria,
        preco: dados.preco,
        tamanhos: dados.tamanhos,
        estoque: dados.estoque,
        imagem: imagemPrincipal,
        galeria: dados.imagens.length > 0 ? dados.imagens : [imagemPrincipal],
    };

    listaProdutos = [...listaProdutos, novaPeca];

    if (!salvarCatalogo(listaProdutos)) {
        erroEl.textContent = "Não foi possível salvar a peça no armazenamento local.";
        erroEl.hidden = false;
        return;
    }

    mostrarAviso(`Peça "${novaPeca.nome}" cadastrada com sucesso!`);
    setTimeout(() => {
        window.location.href = "./admin.html";
    }, 500);
}

window.addEventListener("DOMContentLoaded", async () => {
    await carregarCatalogo();
    renderizarFormulario();
});