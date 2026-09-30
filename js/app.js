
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