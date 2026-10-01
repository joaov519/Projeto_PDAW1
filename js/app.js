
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

const digitado = window.prompt("Qual a cotação do dólar hoje? (ex.: 5,40)");

if (digitado !== null) {                              // null = clicou em Cancelar
  const valor = Number(digitado.replace(",", "."));   // aceita vírgula ou ponto
  if (valor > 0) {
    cotacaoDolar = valor;
  } else {
    window.alert(`Valor inválido. Usando a cotação padrão: ${cotacaoDolar.toFixed(2)}`);
  }
}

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
atualizarPrecos();

document.getElementById("btnAplicarCotacao").addEventListener("click", function () {
  const valor = Number(document.getElementById("campoCotacao").value);
  if (valor > 0) {
    cotacaoDolar = valor;
    atualizarPrecos();
  }
});