// Funções do Firestore usadas pelas páginas (padrão da aula: addDoc, updateDoc, deleteDoc, onSnapshot).
import { db } from "./firebase.js";
import {
    collection, doc, onSnapshot, addDoc, updateDoc, deleteDoc,
    query, orderBy, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js";

const produtosRef = collection(db, "produtos");
const pedidosRef = collection(db, "pedidos");

// READ em tempo real. Cada produto vem com id = id do documento no Firestore.
export function observarProdutos(aoMudar) {
    const consulta = query(produtosRef, orderBy("codigo"));
    onSnapshot(consulta, (snapshot) => {
        const lista = [];
        snapshot.forEach((documento) => {
            lista.push({ ...documento.data(), id: documento.id });
        });
        aoMudar(lista);
    });
}

// CREATE / UPDATE / DELETE de produtos
export const criarProduto = (dados) => addDoc(produtosRef, dados);

export const alterarProduto = (id, dados) => updateDoc(doc(db, "produtos", id), dados);

export const excluirProduto = (id) => deleteDoc(doc(db, "produtos", id));

export const atualizarEstoque = (id, estoque) =>
    updateDoc(doc(db, "produtos", id), { estoque });

// Pedidos
export function observarPedidos(aoMudar) {
    const consulta = query(pedidosRef, orderBy("criadaEm", "desc"));
    onSnapshot(consulta, (snapshot) => {
        const lista = [];
        snapshot.forEach((documento) => {
            lista.push({ ...documento.data(), docId: documento.id });
        });
        aoMudar(lista);
    });
}

export const salvarPedido = (pedido) =>
    addDoc(pedidosRef, { ...pedido, criadaEm: serverTimestamp() });

export const excluirPedido = (docId) => deleteDoc(doc(db, "pedidos", docId));

// Carga inicial: copia o dados/produtos.json para o Firestore (usada uma vez, pelo admin.html)
export function importarProdutosDoJSON() {
    return fetch("./dados/produtos.json")
        .then((resposta) => resposta.json())
        .then((dados) => {
            dados.produtos.forEach((p) => {
                addDoc(produtosRef, { ...p, codigo: p.id });
            });
            return dados.produtos.length;
        });
}
