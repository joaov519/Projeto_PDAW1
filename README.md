# E-commerce de roupas (SwagStore)

Loja de roupas com front-end em HTML, CSS e JavaScript, usando o Firebase (Firestore e Hosting) para guardar produtos, estoque e pedidos.

Site publicado: https://projetopdaw1.web.app

![Tela inicial](docs/img/tela-inicial.png)

## Integrantes

| Nome | Usuário GitHub | Responsabilidade |
|------|----------------|------------------|
| Joao  | @joaov519       |    |
| Jose | @j-elias      |       |
| Murilo | @muriloleanz      |       |
| Guilherme | @guibrunosf_source  |       |

## Tecnologias

- HTML5
- CSS3
- JavaScript (ES Modules)
- Firebase 13.3.0: Cloud Firestore (banco de dados em tempo real) e Firebase Hosting (publicação)

## Como executar

Online: acesse https://projetopdaw1.web.app

Local:

1. Clone o repositório: `git clone https://github.com/joaov519/Projeto_PDAW1.git`
2. Abra a pasta no VS Code
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**

O site precisa ser aberto por um servidor (Live Server ou Hosting), não direto do arquivo, porque o JavaScript usa módulos (`type="module"`).

## Estrutura de pastas

```text
projeto/
├── index.html        catálogo e carrinho
├── produto.html      página de detalhe do produto
├── admin.html        tabela de produtos (alterar e excluir)
├── add.html          cadastro de produto
├── edit.html         edição de produto
├── css/
├── js/
│   ├── firebase.js   conexão com o Firebase
│   ├── banco.js      todas as operações no Firestore
│   ├── app.js        catálogo, carrinho e checkout
│   ├── produto.js    página de produto
│   ├── admin.js      tabela do admin
│   ├── add.js        cadastro de produto
│   └── edit.js       edição de produto
├── dados/            produtos.json (carga inicial)
├── img/
├── icons/
├── firebase.json     configuração do Hosting e das regras
├── .firebaserc       projeto do Firebase (projetopdaw1)
└── firestore.rules   regras de segurança do Firestore
```

## Modelo de dados (Firestore)

Projeto Firebase: `projetopdaw1`. O banco tem duas coleções.

### Coleção `produtos`

Um documento por peça. O id do documento é gerado pelo Firestore. O campo `codigo` é o número da peça, usado para ordenar e exibir a referência.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `codigo` | number | Número da peça (REF) |
| `nome` | string | Nome do produto (1 a 120 caracteres) |
| `resumo` | string | Descrição curta |
| `categoria` | string | Ex.: Bermudas, Calças, Camisetas, Casacos |
| `preco` | number | Preço em reais (maior ou igual a 0) |
| `tamanhos` | array de string | Tamanhos disponíveis, ex.: `["P","M","G"]` |
| `estoque` | map (string → number) | Quantidade por tamanho, ex.: `{ "P": 1, "M": 10 }` |
| `imagem` | string | Imagem principal |
| `galeria` | array de string | Imagens do produto |

### Coleção `pedidos`

Um documento por compra finalizada.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | number | Número do pedido mostrado ao cliente |
| `cliente` | string | Nome completo |
| `cep` | string | CEP de entrega |
| `pagamento` | string | Forma de pagamento |
| `data` | string | Data e hora da compra |
| `totalBRL` | string | Total em reais, formatado |
| `totalUSD` | string | Total em dólar, formatado |
| `itens` | array de map | Itens comprados: `id`, `nome`, `tamanho`, `qtd` (quantidade) e `preco` |
| `criadaEm` | timestamp | Data do servidor, usada para ordenar do mais novo para o mais antigo |

### O que continua no localStorage

Só o carrinho do visitante (chave `gjjm_carrinho`), porque é um dado de cada navegador. Produtos, estoque e pedidos ficam no Firestore.

### Regras de segurança

As regras estão em `firestore.rules` e foram publicadas (sem modo de teste):

- `produtos`: leitura liberada; criar e alterar exigem `nome` (texto de 1 a 120 caracteres), `preco` (número maior ou igual a 0), `estoque` (map) e `tamanhos` (lista); excluir liberado.
- `pedidos`: leitura liberada; criar exige `cliente` (texto não vazio) e `itens` (lista de 1 a 50 itens); não pode ser alterado depois de criado; excluir liberado.

O site não tem login, por isso leitura e exclusão são liberadas. As validações de campo protegem o formato dos dados.

## Publicação

```bash
firebase deploy --only hosting
```

O `firebase.json` também aponta para as regras (`firestore.rules`). Para publicá-las: `firebase deploy --only firestore:rules`.

## Andamento

- [x] Catálogo, filtro, ordenação e carrinho
- [x] Página de produto e produtos relacionados
- [x] Checkout com validação e histórico de pedidos
- [x] Cadastro, edição e exclusão de produtos (admin)
- [x] Firestore no lugar do localStorage para produtos, estoque e pedidos, com atualização em tempo real
- [x] Regras de segurança com validação de campos
- [x] Site publicado no Firebase Hosting
