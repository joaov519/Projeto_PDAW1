let listaProdutos = [];
let cotacaoDolar = 5.40;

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
            <a class="link" href="produto.html#shortAzul">
              <svg class="icon-carrinho-topo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="9" cy="21" r="1.5"></circle>
                <circle cx="19" cy="21" r="1.5"></circle>
                <path d="M1.5 2h3l2.7 12.4a2 2 0 0 0 2 1.6h9.6a2 2 0 0 0 2-1.6L22.5 6H5.2"></path>
              </svg>
            </a>
            <a class="link" href="#">Comprar</a>
          </footer>
        </article>
      `;
    })
    .join("");
}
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