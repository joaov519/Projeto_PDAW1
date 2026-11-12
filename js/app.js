
const STORAGE_KEYS = {
  CATALOGO: "gjjm_catalogo",
  COTACAO: "gjjm_cotacao",
  CARRINHO: "gjjm_carrinho",   
  PEDIDOS: "gjjm_pedidos"      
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

// ---------- Funções auxiliares ----------
const buscarProduto = (id) => listaProdutos.filter((p) => p.id === id)[0];   
const formatarBRL = (valor) => `BRL ${valor.toFixed(2)}`;                    
const formatarUSD = (valor) => `USD ${valor.toFixed(2)}`;                   

let listaProdutos = [];
let cotacaoDolar = 5.40;
let carrinho = carregar(STORAGE_KEYS.CARRINHO, []);

const galeria = document.querySelector(".galeria");
const contador = document.querySelector("#contador");

const track = document.querySelector('.banner-slides');
const slides = Array.from(track.children);
const botaoProximo = document.getElementById('btn-proximo');
const botaoAnterior = document.getElementById('btn-anterior');

let indiceAtual = 0;

function atualizarCarrossel() {
    const larguraSlide = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${indiceAtual * larguraSlide}px)`;
}
//Busca os produtos e a cotação do arquivo JSON
async function carregarProdutosDoJSON() {
  try {
    const resposta = await fetch("./dados/produtos.json");
    if (!resposta.ok) throw new Error("Erro ao carregar produtos.json");

    const dados = await resposta.json();
    listaProdutos = dados.produtos;

    // Puxa a cotação do dólar direto do JSON!
    if (dados.cotacaoDolar) {
      cotacaoDolar = Number(dados.cotacaoDolar);
    }

    // Depois de carregar o JSON, atualiza o contador e desenha os cards!
    atualizarContador();
    renderizarGaleria();
  } catch (erro) {
    console.error("Erro ao carregar os produtos:", erro);
    contador.textContent = "Não foi possível carregar os produtos.";
  }
}

//Atualiza a frase do contador de peças
function atualizarContador() {
  const qntPecas = listaProdutos.length;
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
  galeria.innerHTML = listaProdutos
    .map((peca) => {
      const valorBRL = `BRL ${peca.preco.toFixed(2)}`;
      const valorUSD = `USD ${(peca.preco / cotacaoDolar).toFixed(2)}`;

      return `
        <article class="card">
          <div class="corpo">
            <img src="${peca.imagem}" alt="${peca.nome}">
            <h2 class="titulo">${peca.nome}</h2>
          </div>
          <footer class="rodape-card">
            <div class="valores">
              <span class="valor">${valorBRL}</span>
              <span class="valor usd">${valorUSD}</span>
            </div>
              <button class="link btn-add" type="button" data-id="${peca.id}" aria-label="Adicionar ao carrinho">
              <svg class="icon-carrinho-topo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1.5"></circle>
                <circle cx="19" cy="21" r="1.5"></circle>
                <path d="M1.5 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.6a2 2 0 0 0 2-1.6L22.5 6H5.2"></path>
              </svg>
             </button>
            <a class="link" href="#">Comprar</a>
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
    item.id === id ? { ...item, qtd: item.qtd + delta } : item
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
      item.id === id ? { ...item, qtd: Math.min(item.qtd + 1, QTD_MAX) } : item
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

btnTop.addEventListener("click", function() {
  window.scrollTo({
    top: 0,
    behavior: "smooth" // Deixa a rolagem suave
  });
});


botaoProximo.addEventListener('click', () => {
    indiceAtual++;
    if (indiceAtual >= slides.length) {
        indiceAtual = 0;
    }
    atualizarCarrossel();
});

botaoAnterior.addEventListener('click', () => {
    indiceAtual--;
    if (indiceAtual < 0) {
        indiceAtual = slides.length - 1;
    }
    atualizarCarrossel();
});
// Inicia carregando os produtos quando a página abrir (usando o mesmo nome da função!)
window.onload = carregarProdutosDoJSON;
atualizarContadorCarrinho();