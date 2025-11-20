(function () {
    const listaCards = document.querySelector('#prods .cards');
    const countCart = document.getElementById('count-cart');
    const form = document.getElementById('form-produto');
    const modal = document.getElementById('register-modal');
    const fecharBtn = document.getElementById('fecharbtn-register');
    const uploadArea = document.getElementById('upload-area-register');
    const produtoInput = document.getElementById('produto-imagem-input');

    const previewImg = document.getElementById('preview-img');
    const precoInput = document.getElementById('produto-preco-input');

    // === Desabilitar botão de submit se houver campos vazios ===
    const nomeInput = document.getElementById('produto-nome-input');
    const quantidadeInput = document.getElementById('produto-quantidade-input');
    const submitBtn = form.querySelector('button[type="submit"]');

    function validarCampos() {
        const nomeValido = nomeInput.value.trim() !== "";
        const precoValido = precoInput.value.trim() !== "";
        const quantidadeValida = quantidadeInput.value.trim() !== "";
        const imagemValida = produtoInput.files.length > 0;

        const todosPreenchidos = nomeValido && precoValido && quantidadeValida && imagemValida;

        submitBtn.disabled = !todosPreenchidos;
        submitBtn.style.opacity = todosPreenchidos ? "1" : "0.6";
        submitBtn.style.cursor = todosPreenchidos ? "pointer" : "not-allowed";
    }

    [nomeInput, precoInput, quantidadeInput, produtoInput].forEach(el => {
        el.addEventListener("input", validarCampos);
        el.addEventListener("change", validarCampos);
    });

    validarCampos();

    // === Máscara de preço ===
    function aplicarMascaraPreco(input) {
        input.addEventListener("input", (e) => {
            let value = e.target.value.replace(/\D/g, "");
            if (value === "") {
                e.target.value = "";
                validarCampos();
                return;
            }
            value = (parseInt(value, 10) / 100).toFixed(2);
            value = value.replace(".", ",");
            value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
            e.target.value = value;
            validarCampos();
        });
    }
    aplicarMascaraPreco(precoInput);

    // === Upload imagem (corrigido: abre só uma vez) ===
    let isOpeningFileDialog = false;

    uploadArea.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Evita duplo clique
        if (isOpeningFileDialog) return;
        isOpeningFileDialog = true;

        // Abre seletor de arquivo
        produtoInput.click();

        // Após um pequeno tempo, permite abrir novamente
        setTimeout(() => {
            isOpeningFileDialog = false;
        }, 600);
    });

    // Quando o usuário seleciona a imagem
    produtoInput.addEventListener('change', () => {
        const file = produtoInput.files[0];
        if (!file) {
            validarCampos();
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewImg.style.display = 'block';
            uploadArea.querySelector('span').style.display = 'none';
            validarCampos();
        };
        reader.readAsDataURL(file);
    });



    // === Atualiza contador de cards ===
    function atualizarContadorEstoque() {
        const totalCards = listaCards.querySelectorAll('.card').length;
        countCart.textContent = totalCards;
    }

    // === Cria o card ===
    function criarCardElemento(produto) {
        const card = document.createElement('div');
        card.classList.add('card');
        card.setAttribute('data-id-produto', produto.id);

        card.innerHTML = `
            <img src="${produto.imagem}" alt="${produto.nome}" style="object-fit: cover; width: 100%; height: 300px;">
            <div class="textbox">
                <h1>${produto.nome}</h1>
                <p>Quantidade: <b>${produto.quantidade}</b></p>
                <span class="preco-produto"><b>R$ ${produto.preco}</b></span>
                <div class="button" style="display:flex; flex-direction:column; gap:6px; margin-top:8px;">
                    <button class="add" type="button" onclick="mostrarNotificacao('sucess')">Adicionar ao Carrinho</button>
                    <button class="editar" type="button">Editar</button>
                    <button class="excluir" type="button" onclick="mostrarNotificacao('delleted')">Excluir</button>
                </div>
            </div>
        `;

        const quantidadeSpan = card.querySelector('p b');
        const addBtn = card.querySelector('.add');

        // Função para atualizar o estado do botão
        function atualizarEstadoBotao() {
            if (produto.quantidade <= 0) {
                addBtn.disabled = true;
                addBtn.style.opacity = "0.5";
                addBtn.style.cursor = "not-allowed";
                addBtn.textContent = "Esgotado";
            } else {
                addBtn.disabled = false;
                addBtn.style.opacity = "1";
                addBtn.style.cursor = "pointer";
                addBtn.textContent = "Adicionar ao Carrinho";
            }
        }
        atualizarEstadoBotao();

        // === Diminui quantidade (usada ao finalizar compra) ===
        card.diminuirQuantidade = function (qtd = 1) {
            produto.quantidade -= qtd;
            if (produto.quantidade < 0) produto.quantidade = 0;
            quantidadeSpan.textContent = produto.quantidade;

            let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
            const index = produtos.findIndex(p => p.id === produto.id);
            if (index > -1) {
                produtos[index].quantidade = produto.quantidade;
                localStorage.setItem('produtos', JSON.stringify(produtos));
            }

            atualizarContadorEstoque();
            card.style.opacity = produto.quantidade === 0 ? "0.5" : "1";
            atualizarEstadoBotao();
        };

        // === Adicionar ao carrinho ===
        addBtn.addEventListener('click', () => {
            if (produto.quantidade <= 0) return; // não adiciona se esgotado
            if (typeof window.addItem === 'function') {
                const precoNumber = parseFloat(produto.preco.replace(/\./g, '').replace(',', '.')) || 0;
                window.addItem(produto.nome, precoNumber, card);
            }
        });

        // === Editar ===
        card.querySelector('.editar').addEventListener('click', () => abrirModalEdicao(produto, card, atualizarEstadoBotao));

        // === Excluir ===
        card.querySelector('.excluir').addEventListener('click', () => {
            card.remove();
            let produtos = JSON.parse(localStorage.getItem('produtos')) || [];
            produtos = produtos.filter(p => p.id !== produto.id);
            localStorage.setItem('produtos', JSON.stringify(produtos));
            atualizarContadorEstoque();
        });

        return card;
    }

    // === Modal de edição ===
    function abrirModalEdicao(produto, card, atualizarEstadoBotao) {
        let modal = document.getElementById('edit-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'edit-modal';
            modal.className = 'modal-overlay'; // classe para CSS externo

            modal.innerHTML = `
            <div class="modal-content">
                <h2>Editar Produto</h2>
                
                <input type="text" id="edit-nome" class="input" placeholder="Nome do produto">
                
                <input type="text" id="edit-preco" class="input" placeholder="Preço do produto">
                
                <input type="number" id="edit-qtd" class="input" placeholder="Quantidade do produto">
                <div class="btns">
                    <button id="salvar-edicao" class="btn salvar" onclick="mostrarNotificacao('save-info')">Salvar</button>
                    <button id="cancelar-edicao" class="btn cancelar">Cancelar</button>
                </div>
            </div>
        `;
            document.body.appendChild(modal);
        }

        modal.style.display = 'flex';

        const nomeInput = modal.querySelector('#edit-nome');
        const precoInput = modal.querySelector('#edit-preco');
        const qtdInput = modal.querySelector('#edit-qtd');
        const salvarBtn = modal.querySelector('#salvar-edicao');
        const cancelarBtn = modal.querySelector('#cancelar-edicao');

        nomeInput.value = produto.nome;
        precoInput.value = produto.preco;
        qtdInput.value = produto.quantidade;
        aplicarMascaraPreco(precoInput);

        cancelarBtn.onclick = () => modal.style.display = 'none';

        salvarBtn.onclick = () => {
            produto.nome = nomeInput.value.trim();
            produto.preco = precoInput.value.trim();
            produto.quantidade = parseInt(qtdInput.value) || 0;

            const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
            const index = produtos.findIndex(p => p.id === produto.id);
            if (index > -1) {
                produtos[index] = produto;
                localStorage.setItem('produtos', JSON.stringify(produtos));
            }

            card.querySelector('h1').textContent = produto.nome;
            card.querySelector('.preco-produto b').textContent = `R$ ${produto.preco}`;
            card.querySelector('p b').textContent = produto.quantidade;
            card.style.opacity = produto.quantidade === 0 ? "0.5" : "1";

            atualizarEstadoBotao();
            modal.style.display = 'none';
        };
    }


    // === Carregar produtos salvos ===
    function carregarTodosProdutosNaPagina() {
        listaCards.innerHTML = '';
        const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
        produtos.forEach(produto => {
            const card = criarCardElemento(produto);
            listaCards.appendChild(card);
        });
        atualizarContadorEstoque();
    }

    // === Salvar novo produto ===
    function salvarProdutoEAdicionar(produto) {
        const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
        produtos.push(produto);
        localStorage.setItem('produtos', JSON.stringify(produtos));
        const card = criarCardElemento(produto);
        listaCards.appendChild(card);
        atualizarContadorEstoque();
    }

    // === Cadastro de produto ===
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nome = nomeInput.value.trim();
        let preco = precoInput.value.trim();
        preco = preco.replace(/\./g, '').replace(',', '.');
        const quantidade = parseInt(quantidadeInput.value) || 1;
        const arquivo = produtoInput.files[0];
        const errorDiv = document.getElementById('error-produto');
        errorDiv.textContent = '';

        if (!arquivo || !nome || isNaN(preco)) {
            errorDiv.textContent = 'Preencha todos os campos corretamente!';
            validarCampos();
            return;
        }

        const leitor = new FileReader();
        leitor.onload = (evt) => {
            const produto = {
                id: Date.now(),
                nome,
                preco: parseFloat(preco).toFixed(2).replace('.', ','),
                quantidade,
                imagem: evt.target.result
            };
            salvarProdutoEAdicionar(produto);
            form.reset();
            previewImg.style.display = 'none';
            uploadArea.querySelector('span').style.display = 'block';
            validarCampos();
        };
        leitor.readAsDataURL(arquivo);
    });

    // === Botão de fechar recarrega a página ===
    if (fecharBtn) fecharBtn.addEventListener('click', () => location.reload());

    window.addEventListener('DOMContentLoaded', carregarTodosProdutosNaPagina);
})();