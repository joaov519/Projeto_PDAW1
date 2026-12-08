import { observarProdutos, excluirProduto, importarProdutosDoJSON } from "./banco.js";

let listaProdutos = [];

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
                    <td>#${peca.codigo}</td>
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
            excluirPeca(botao.dataset.id);
        });
    });
}

async function excluirPeca(id) {
    if (!confirm("Deseja realmente excluir esta peça?")) return;

    try {
        await excluirProduto(id);
    } catch (erro) {
        console.error("Erro ao excluir:", erro);
        alert("Não foi possível excluir a peça.");
    }
}

// Tempo real: a tabela se atualiza sozinha quando o banco muda
observarProdutos((lista) => {
    listaProdutos = lista;
    renderizarTabela();
});

// Botão de carga inicial: copia o dados/produtos.json para o Firestore (clicar uma vez só)
document.querySelector("#btn-importar-produtos").addEventListener("click", () => {
    if (!confirm("Copiar os produtos do produtos.json para o Firestore? Faça isso só uma vez.")) return;
    importarProdutosDoJSON()
        .then((total) => alert(`${total} produtos enviados para o Firestore.`))
        .catch((erro) => console.error("Erro ao importar produtos:", erro));
});
