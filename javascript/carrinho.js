(function () {
    const listaCarrinho = document.getElementById("lista");
    const totalDiv = document.getElementById("total");
    const totalPay = document.getElementById("total-pay");
    const countCart = document.getElementById("count-cart"); // <-- este será o contador de estoque
    const buyTotal = document.getElementById("buy-total");
    const buySaldEl = document.getElementById("buyssald");

    // Inicializa valores do dashboard
    let totalVendas = parseInt(localStorage.getItem("totalVendas")) || 0;
    let ganhosTotais = parseFloat(localStorage.getItem("ganhosTotais")) || 0;

    function atualizarDashboard() {
        if (buyTotal) buyTotal.textContent = `${totalVendas} vendas`;
        if (buySaldEl) buySaldEl.textContent = `R$${ganhosTotais.toFixed(2)}`;
    }

    atualizarDashboard();

    // ============================
    // NOVO: Contador do estoque = conta os cards dentro de .cards
    // ============================
    function atualizarContadorEstoque() {
        const cardsContainer = document.querySelector('.cards');
        if (!cardsContainer || !countCart) return;
        // conta elementos .card dentro da div .cards
        const totalCards = cardsContainer.querySelectorAll('.card').length;
        countCart.textContent = totalCards;
    }

    // chama no início
    atualizarContadorEstoque();

    // opcional: observa mudanças na div .cards (adicionar/remover card)
    const cardsContainerForObserver = document.querySelector('.cards');
    if (cardsContainerForObserver) {
        const observer = new MutationObserver(() => {
            atualizarContadorEstoque();
        });
        observer.observe(cardsContainerForObserver, { childList: true, subtree: false });
    }

    // Helper: lê o estoque atual do card de forma robusta
    function lerEstoqueDoCard(card) {
        if (!card) return 0;
        const ds = card.dataset.estoque;
        if (ds !== undefined) {
            const n = Number(ds);
            return isNaN(n) ? 0 : n;
        }
        const qtdEl = card.querySelector(".quantidade");
        if (qtdEl) {
            const digits = qtdEl.textContent.replace(/[^\d-]/g, "");
            const n = parseInt(digits, 10);
            return isNaN(n) ? 0 : n;
        }
        const b = card.querySelector("p b");
        if (b) {
            const digits = b.textContent.replace(/[^\d-]/g, "");
            const n = parseInt(digits, 10);
            return isNaN(n) ? 0 : n;
        }
        return 0;
    }

    // Atualiza total do carrinho
    function atualizarTotal() {
        let total = 0;
        if (!listaCarrinho) return;
        listaCarrinho.querySelectorAll("li").forEach(li => {
            const preco = parseFloat(li.getAttribute("data-preco")) || 0;
            const qtd = parseInt(li.getAttribute("data-quantidade")) || 1;
            total += preco * qtd;
        });
        totalDiv.textContent = `Total: R$${total.toFixed(2)}`;
        if (totalPay) totalPay.textContent = `R$${total.toFixed(2)}`;
    }

    // Atualiza contador de itens do carrinho (NÃO altera o contador de estoque #count-cart)
    function atualizarContadorCarrinho() {
        let totalItens = 0;
        if (!listaCarrinho) return;
        listaCarrinho.querySelectorAll("li").forEach(li => {
            totalItens += parseInt(li.getAttribute("data-quantidade")) || 1;
        });
        // Se você quiser mostrar o total de itens do carrinho em outro elemento,
        // crie um <span id="cart-items-count"> e atualize-o aqui.
        // Por enquanto não alteramos #count-cart (que é o contador do estoque).
    }

    // Adiciona produto ao carrinho (só se houver estoque)
    window.addItem = function (nome, preco, card) {
        if (!listaCarrinho || !card) return;

        const produtoId = parseInt(card.getAttribute("data-id-produto"));
        const qtdEstoque = lerEstoqueDoCard(card);

        if (qtdEstoque <= 0) {
            alert("❌ Este produto está esgotado!");
            return;
        }

        let liExistente = listaCarrinho.querySelector(`li[data-id-produto="${produtoId}"]`);
        if (liExistente) {
            let qtd = parseInt(liExistente.getAttribute("data-quantidade")) || 1;
            qtd++;
            liExistente.setAttribute("data-quantidade", qtd);
            const span = liExistente.querySelector("span");
            if (span) span.textContent = `${nome} - R$ ${preco.toFixed(2)} (x${qtd})`;
        } else {
            const li = document.createElement("li");
            li.setAttribute("data-id-produto", produtoId);
            li.setAttribute("data-quantidade", 1);
            li.setAttribute("data-preco", preco);

            const texto = document.createElement("span");
            texto.textContent = `${nome} - R$ ${preco.toFixed(2)} (x1)`;
            li.appendChild(texto);

            adicionarBotaoExcluir(li);
            listaCarrinho.appendChild(li);
        }

        atualizarTotal();
        atualizarContadorCarrinho();
    };

    // Botão excluir item do carrinho
    function adicionarBotaoExcluir(li) {
        const btnExistente = li.querySelector(".btn-excluir");
        if (btnExistente) return;

        const btn = document.createElement("button");
        btn.textContent = "❌";
        btn.classList.add("btn-excluir");
        btn.style.marginLeft = "10px";

        btn.addEventListener("click", () => {
            let qtd = parseInt(li.getAttribute("data-quantidade")) || 1;
            if (qtd > 1) {
                qtd--;
                li.setAttribute("data-quantidade", qtd);
                const preco = parseFloat(li.getAttribute("data-preco")) || 0;
                const span = li.querySelector("span");
                const nome = span ? span.textContent.split(" - ")[0] : li.textContent.split(" - ")[0];
                if (span) span.textContent = `${nome} - R$ ${preco.toFixed(2)} (x${qtd})`;
            } else {
                li.remove();
            }

            atualizarTotal();
            atualizarContadorCarrinho();
        });

        li.appendChild(btn);
    }

    // Finalizar compra (diminui estoque nos cards)
    document.getElementById("finishbuy")?.addEventListener("click", () => {
        const itens = Array.from(listaCarrinho.querySelectorAll("li"));
        if (itens.length === 0) return;

        let totalCompra = 0;
        itens.forEach(li => {
            const preco = parseFloat(li.getAttribute("data-preco")) || 0;
            const qtd = parseInt(li.getAttribute("data-quantidade")) || 1;
            totalCompra += preco * qtd;

            const produtoId = parseInt(li.getAttribute("data-id-produto"));
            const card = document.querySelector(`.card[data-id-produto="${produtoId}"]`);
            if (card && typeof card.diminuirQuantidade === "function") {
                card.diminuirQuantidade(qtd); // essa função já atualiza dataset e chama atualizarContadorEstoque()
            }
        });

        // contabiliza venda
        totalVendas++;
        ganhosTotais += totalCompra;

        localStorage.setItem("totalVendas", totalVendas);
        localStorage.setItem("ganhosTotais", ganhosTotais);

        atualizarDashboard();

        // limpa carrinho e atualiza totais
        listaCarrinho.innerHTML = "";
        totalDiv.textContent = "Total: R$0";
        if (totalPay) totalPay.textContent = "R$0";

        // NÃO mexer diretamente em #count-cart aqui — atualiza estoque real:
        atualizarContadorEstoque();
    });

    // Botão reset ganhos
    const resetDashboardBtn = document.getElementById('reset-ganhos-btn');
    if (resetDashboardBtn) {
        resetDashboardBtn.addEventListener('click', () => {
            totalVendas = 0;
            ganhosTotais = 0;
            localStorage.setItem("totalVendas", totalVendas);
            localStorage.setItem("ganhosTotais", ganhosTotais);
            atualizarDashboard();
        });
    }

    // === Função do card: diminuir quantidade sem remover ===
    window.criarFuncoesDoCard = function (card, produto) {
        let qtdEl = card.querySelector(".quantidade");
        if (!qtdEl) {
            const b = card.querySelector("p b");
            if (b) {
                qtdEl = b.parentElement;
                qtdEl.classList.add("quantidade");
            }
        }
        card.dataset.estoque = produto.quantidade;
        const addBtn = card.querySelector(".add");

        function atualizarVisualEstoque() {
            const estoque = Number(card.dataset.estoque) || 0;
            if (qtdEl) {
                if (qtdEl.tagName.toLowerCase() === 'p') {
                    qtdEl.innerHTML = `Quantidade: <b>${estoque}</b>`;
                } else {
                    qtdEl.textContent = estoque > 0 ? `Quantidade: ${estoque}` : `Quantidade: 0 (Esgotado)`;
                }
                qtdEl.style.color = estoque > 0 ? "" : "red";
                qtdEl.style.fontWeight = estoque > 0 ? "" : "bold";
            }
            if (addBtn) {
                addBtn.disabled = estoque <= 0;
                addBtn.style.opacity = estoque <= 0 ? "0.5" : "1";
                addBtn.title = estoque <= 0 ? "Produto esgotado" : "Adicionar ao carrinho";
            }
        }

        card.diminuirQuantidade = function (qtd = 1) {
            produto.quantidade -= qtd;
            if (produto.quantidade < 0) produto.quantidade = 0;
            card.dataset.estoque = produto.quantidade;

            let produtos = JSON.parse(localStorage.getItem("produtos")) || [];
            const index = produtos.findIndex(p => p.id === produto.id);
            if (index > -1) {
                produtos[index].quantidade = produto.quantidade;
                localStorage.setItem('produtos', JSON.stringify(produtos));
            }

            atualizarVisualEstoque();
            // atualiza contador do estoque global
            atualizarContadorEstoque();
        };

        card.adicionarQuantidade = function (qtd = 1) {
            produto.quantidade += qtd;
            if (produto.quantidade < 0) produto.quantidade = 0;
            card.dataset.estoque = produto.quantidade;

            let produtos = JSON.parse(localStorage.getItem("produtos")) || [];
            const index = produtos.findIndex(p => p.id === produto.id);
            if (index > -1) {
                produtos[index].quantidade = produto.quantidade;
                localStorage.setItem('produtos', JSON.stringify(produtos));
            }

            atualizarVisualEstoque();
            atualizarContadorEstoque();
        };

        atualizarVisualEstoque();
    };
})();