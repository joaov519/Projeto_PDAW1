const STORAGE_KEYS = {
    CATALOGO: "gjjm_catalogo",
    COTACAO: "gjjm_cotacao",
    CARRINHO: "gjjm_carrinho",
    PEDIDOS: "gjjm_pedidos",
    PRODUTO_ATUAL: "gjjm_produto_selecionado",
};

const MAX_IMAGENS = 5;

let listaProdutos = [];
let cotacaoDolar = 5.4;

const opcoesContent = document.querySelector("#opcoes-content");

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
    return salvar(STORAGE_KEYS.CATALOGO, {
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
        return;
    }

    try {
        const resposta = await fetch("./dados/produtos.json");
        if (!resposta.ok) throw new Error("Falha ao carregar produtos.json");
        const dados = await resposta.json();
        listaProdutos = Array.isArray(dados.produtos) ? dados.produtos : [];
        cotacaoDolar = Number(dados.cotacaoDolar) || 5.4;
        salvarCatalogoNoStorage();
    } catch (erro) {
        console.error("Erro ao carregar catálogo:", erro);
        listaProdutos = [];
    }
}

function obterIdDaUrl() {
    const params = new URLSearchParams(window.location.search);
    const idParam = params.get("id");
    if (!idParam || idParam.trim() === "") return null;

    const idNumero = Number(idParam);
    if (!Number.isInteger(idNumero) || idNumero <= 0) return null;

    return idNumero;
}

function renderizarErro(mensagem) {
    opcoesContent.innerHTML = `
        <section class="card-form-admin">
            <h2 class="modal-titulo">Peça não encontrada</h2>
            <p class="checkout-subtitulo">${mensagem}</p>
            <div class="acoes-pos-tabela">
                <a href="./admin.html" class="btn-primario">← Voltar para a Gestão</a>
            </div>
        </section>
    `;
}

function atualizarBotaoAddImagem() {
    const listaImagensEl = document.querySelector("#lista-imagens");
    const btnAddImg = document.querySelector("#btn-add-img");
    if (!listaImagensEl || !btnAddImg) return;

    const total = listaImagensEl.querySelectorAll(".linha-caminho-img").length;
    btnAddImg.disabled = total >= MAX_IMAGENS;
}

function criarLinhaImagem(valorInicial = "", permiteRemover = false) {
    const linha = document.createElement("div");
    linha.className = "linha-caminho-img";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "caminho-img";
    input.placeholder = "./img/camisetas/exemplo.webp";
    input.value = valorInicial;

    linha.append(input);

    if (permiteRemover) {
        const btnRemover = document.createElement("button");
        btnRemover.type = "button";
        btnRemover.className = "btn-secundario";
        btnRemover.textContent = "Remover";
        btnRemover.addEventListener("click", () => {
            linha.remove();
            atualizarBotaoAddImagem();
        });
        linha.append(btnRemover);
    }

    return linha;
}

function renderizarFormularioEdicao(peca) {
    opcoesContent.innerHTML = `
        <section class="card-form-admin">
            <h2 class="modal-titulo">Alterar Peça #${peca.id}</h2>
            <form id="form-editar" novalidate>
                <div class="campo-grupo">
                    <label for="nome">Nome:</label>
                    <input type="text" name="nome" id="nome" required />
                </div>

                <div class="campo-grupo">
                    <label for="resumo">Resumo:</label>
                    <input type="text" name="resumo" id="resumo" required />
                </div>

                <div class="campo-duplo">
                    <div class="campo-grupo">
                        <label for="categoria">Categoria:</label>
                        <select name="categoria" id="categoria">
                            <option value="Camisetas">Camisetas</option>
                            <option value="Casacos">Casacos</option>
                            <option value="Calças">Calças</option>
                            <option value="Bermudas">Bermudas</option>
                        </select>
                    </div>

                    <div class="campo-grupo">
                        <label for="valorBRL">Valor BRL:</label>
                        <input type="number" step="0.01" min="0" name="valorBRL" id="valorBRL" required />
                    </div>
                </div>

                <div class="campo-grupo">
                    <label>Tamanhos:</label>
                    <div class="info-tamanho">
                        <label class="chip-tamanho">
                            <input type="checkbox" name="tamanhoP" id="tamanhoP" value="P" /> P
                        </label>
                        <label class="chip-tamanho">
                            <input type="checkbox" name="tamanhoM" id="tamanhoM" value="M" /> M
                        </label>
                        <label class="chip-tamanho">
                            <input type="checkbox" name="tamanhoG" id="tamanhoG" value="G" /> G
                        </label>
                        <label class="chip-tamanho">
                            <input type="checkbox" name="tamanhoGG" id="tamanhoGG" value="GG" /> GG
                        </label>
                    </div>
                </div>

                <div class="campo-grupo">
                    <label>Quantidade no estoque:</label>
                    <div class="info-qnt-estoque">
                        <div class="item-estoque">
                            <label for="qnt-P">P</label>
                            <input type="number" name="qnt-P" id="qnt-P" min="0" step="1" />
                        </div>
                        <div class="item-estoque">
                            <label for="qnt-M">M</label>
                            <input type="number" name="qnt-M" id="qnt-M" min="0" step="1" />
                        </div>
                        <div class="item-estoque">
                            <label for="qnt-G">G</label>
                            <input type="number" name="qnt-G" id="qnt-G" min="0" step="1" />
                        </div>
                        <div class="item-estoque">
                            <label for="qnt-GG">GG</label>
                            <input type="number" name="qnt-GG" id="qnt-GG" min="0" step="1" />
                        </div>
                    </div>
                </div>

                <div class="campo-grupo" id="area-imagens">
                    <label>Caminhos das imagens (até ${MAX_IMAGENS}):</label>
                    <div id="lista-imagens"></div>
                    <button type="button" id="btn-add-img" class="btn-secundario">+ Adicionar imagem</button>
                </div>

                <p id="msg-erro-form" class="msg-erro" hidden></p>

                <button type="submit" class="btn-primario btn-bloco">Salvar Alterações</button>
            </form>
        </section>
    `;

    // Preenche os campos principais
    document.querySelector("#nome").value = peca.nome || "";
    document.querySelector("#resumo").value = peca.resumo || "";

    const selectCategoria = document.querySelector("#categoria");
    if (peca.categoria) {
        const existeOpcao = Array.from(selectCategoria.options).some(
            (opt) => opt.value === peca.categoria,
        );
        if (!existeOpcao) {
            const novaOpcao = document.createElement("option");
            novaOpcao.value = peca.categoria;
            novaOpcao.textContent = peca.categoria;
            selectCategoria.append(novaOpcao);
        }
        selectCategoria.value = peca.categoria;
    }

    document.querySelector("#valorBRL").value = peca.preco ?? 0;

    // Preenche os checkboxes de tamanhos
    const tamanhosPeca = Array.isArray(peca.tamanhos) ? peca.tamanhos : [];
    document.querySelector("#tamanhoP").checked = tamanhosPeca.includes("P");
    document.querySelector("#tamanhoM").checked = tamanhosPeca.includes("M");
    document.querySelector("#tamanhoG").checked = tamanhosPeca.includes("G");
    document.querySelector("#tamanhoGG").checked = tamanhosPeca.includes("GG");

    // Preenche as quantidades em estoque
    const est = peca.estoque || {};
    document.querySelector("#qnt-P").value = est.P ?? 0;
    document.querySelector("#qnt-M").value = est.M ?? 0;
    document.querySelector("#qnt-G").value = est.G ?? 0;
    document.querySelector("#qnt-GG").value = est.GG ?? 0;

    // Preenche os campos de imagens com galeria ou fallback para imagem principal
    const listaImagensEl = document.querySelector("#lista-imagens");
    const imagensIniciais =
        Array.isArray(peca.galeria) && peca.galeria.length > 0
            ? peca.galeria.slice(0, MAX_IMAGENS)
            : peca.imagem
              ? [peca.imagem]
              : [""];

    imagensIniciais.forEach((url, indice) => {
        listaImagensEl.append(criarLinhaImagem(url, indice > 0));
    });

    const btnAddImg = document.querySelector("#btn-add-img");
    btnAddImg.addEventListener("click", () => {
        const totalAtual =
            listaImagensEl.querySelectorAll(".linha-caminho-img").length;
        if (totalAtual >= MAX_IMAGENS) {
            atualizarBotaoAddImagem();
            return;
        }
        listaImagensEl.append(criarLinhaImagem("", true));
        atualizarBotaoAddImagem();
    });

    atualizarBotaoAddImagem();

    const formEditar = document.querySelector("#form-editar");
    formEditar.addEventListener("submit", (evento) => {
        evento.preventDefault();
        alterarPeca(Number(peca.id));
    });
}

function lerDadosDoFormulario() {
    const nome = document.querySelector("#nome").value.trim();
    const resumo = document.querySelector("#resumo").value.trim();
    const categoria = document.querySelector("#categoria").value;
    const valorRaw = document.querySelector("#valorBRL").value;
    const preco = Number(valorRaw);

    const tamanhos = [];
    if (document.querySelector("#tamanhoP").checked) tamanhos.push("P");
    if (document.querySelector("#tamanhoM").checked) tamanhos.push("M");
    if (document.querySelector("#tamanhoG").checked) tamanhos.push("G");
    if (document.querySelector("#tamanhoGG").checked) tamanhos.push("GG");

    const estoque = {
        P: Math.max(0, parseInt(document.querySelector("#qnt-P").value, 10) || 0),
        M: Math.max(0, parseInt(document.querySelector("#qnt-M").value, 10) || 0),
        G: Math.max(0, parseInt(document.querySelector("#qnt-G").value, 10) || 0),
        GG: Math.max(0, parseInt(document.querySelector("#qnt-GG").value, 10) || 0),
    };

    const galeria = Array.from(document.querySelectorAll(".caminho-img"))
        .map((input) => input.value.trim())
        .filter((caminho) => caminho.length > 0)
        .slice(0, MAX_IMAGENS);

    return {
        nome,
        resumo,
        categoria,
        valorRaw,
        preco,
        tamanhos,
        estoque,
        imagem: galeria[0] || "./img/logo/logo sem fundo.png",
        galeria: galeria.length > 0 ? galeria : ["./img/logo/logo sem fundo.png"],
    };
}

function alterarPeca(id) {
    const dados = lerDadosDoFormulario();
    const erroEl = document.querySelector("#msg-erro-form");

    if (!dados.nome) {
        erroEl.textContent = "Informe o nome da peça.";
        erroEl.hidden = false;
        return;
    }

    if (!dados.resumo) {
        erroEl.textContent = "Informe o resumo da peça.";
        erroEl.hidden = false;
        return;
    }

    if (dados.valorRaw === "" || Number.isNaN(dados.preco) || dados.preco < 0) {
        erroEl.textContent = "Informe um valor em BRL válido (maior ou igual a 0).";
        erroEl.hidden = false;
        return;
    }
    
    if (dados.tamanhos.length === 0) {
        erroEl.textContent = "Selecione pelo menos um tamanho disponível.";
        erroEl.hidden = false;
        return;
    }

    erroEl.hidden = true;

    listaProdutos = listaProdutos.map((peca) => {
        if (Number(peca.id) !== id) return peca;
        return {
            ...peca,
            nome: dados.nome,
            resumo: dados.resumo,
            categoria: dados.categoria,
            preco: dados.preco,
            tamanhos: dados.tamanhos,
            estoque: dados.estoque,
            imagem: dados.imagem,
            galeria: dados.galeria,
        };
    });

    if (!salvarCatalogoNoStorage()) {
        erroEl.textContent = "Não foi possível salvar as alterações no armazenamento local.";
        erroEl.hidden = false;
        return;
    }

    mostrarAviso(`Peça "${dados.nome}" alterada com sucesso!`);
    setTimeout(() => {
        window.location.href = "./admin.html";
    }, 500);
}

window.addEventListener("DOMContentLoaded", async () => {
    await carregarDadosJSON();

    const idPeca = obterIdDaUrl();
    if (!idPeca) {
        renderizarErro("Nenhum ID válido foi informado na URL.");
        return;
    }

    const pecaEncontrada = listaProdutos.find(
        (peca) => Number(peca.id) === idPeca,
    );

    if (!pecaEncontrada) {
        renderizarErro(`Nenhuma peça encontrada com o ID #${idPeca}.`);
        return;
    }

    document.title = `Editar Peça #${pecaEncontrada.id} — SwagStore`;
    renderizarFormularioEdicao(pecaEncontrada);
});
