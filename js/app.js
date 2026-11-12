const STORAGE_KEYS = {
  CATALOGO: "gjjm_catalogo",
  COTACAO: "gjjm_cotacao"
};
const cards = document.querySelectorAll('.card');
const qntPecas = cards.length;

let mensagem;
if (qntPecas == 0){
    mensagem = 'Nenhuma peça disponível na loja ainda';
}
else if(qntPecas == 1){
    mensagem = '1 peça disponível na loja';
}
else{
    mensagem = `${qntPecas} peças disponíveis na loja`;
}

document.querySelector('#contador').textContent = mensagem;

let cotacaoDolar = 5.40;


const valShortAzul = 199.90;
const valShortPreto = 189.90;
const valCalcaNylon = 219.90;
const valCalcaJogger = 119.90;



function atualizarPrecos() {
    document.getElementById("valShortAzul").textContent = `BRL ${valShortAzul.toFixed(2)}`;
    document.getElementById("usdShortAzul").textContent = `USD ${(valShortAzul / cotacaoDolar).toFixed(2)}`;
    
    document.getElementById("valShortPreto").textContent = `BRL ${valShortPreto.toFixed(2)}`;
    document.getElementById("usdShortPreto").textContent = `USD ${(valShortPreto / cotacaoDolar).toFixed(2)}`;
    
    document.getElementById("valCalcaNylon").textContent = `BRL ${valCalcaNylon.toFixed(2)}`;
    document.getElementById("usdCalcaNylon").textContent = `USD ${(valCalcaNylon / cotacaoDolar).toFixed(2)}`;
    
    document.getElementById("valCalcaJogger").textContent = `BRL ${valCalcaJogger.toFixed(2)}`;
    document.getElementById("usdCalcaJogger").textContent = `USD ${(valCalcaJogger / cotacaoDolar).toFixed(2)}`;

}

let getCotacao = function () {
  const valor = Number(document.getElementById("campoCotacao").value);
  if (valor > 0) {
    cotacaoDolar = valor;
    atualizarPrecos();
  }
};

document.getElementById("btnAplicarCotacao").addEventListener("click", getCotacao);
document.getElementById("campoCotacao").addEventListener("change", getCotacao);
window.onload = atualizarPrecos;

const track = document.querySelector('.banner-slides');
const slides = Array.from(track.children);
const botaoProximo = document.getElementById('btn-proximo');
const botaoAnterior = document.getElementById('btn-anterior');

let indiceAtual = 0;

function atualizarCarrossel() {
    const larguraSlide = slides[0].getBoundingClientRect().width;
    track.style.transform = `translateX(-${indiceAtual * larguraSlide}px)`;
}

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