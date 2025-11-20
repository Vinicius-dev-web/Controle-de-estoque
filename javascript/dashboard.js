// ===============================
// DASHBOARD DE VENDAS
// ===============================

// Inicializa valores do dashboard
let totalVendas = parseInt(localStorage.getItem('totalVendas')) || 0;
let ganhosTotais = parseFloat(localStorage.getItem('ganhosTotais')) || 0;

// Atualiza os elementos do dashboard
function atualizarDashboard() {
    const buyTotalEl = document.getElementById('buy-total');
    const buySaldEl = document.getElementById('buyssald');

    if (buyTotalEl) buyTotalEl.textContent = `${totalVendas} vendas`;
    if (buySaldEl) buySaldEl.textContent = `R$${ganhosTotais.toFixed(2)}`;
}

// Zera total de vendas e ganhos
function resetDashboard() {
    totalVendas = 0;
    ganhosTotais = 0;

    // Atualiza localStorage
    localStorage.setItem('totalVendas', totalVendas);
    localStorage.setItem('ganhosTotais', ganhosTotais);

    // Atualiza o dashboard
    atualizarDashboard();
}

// Chamando no carregamento da página
window.addEventListener('load', () => {
    atualizarDashboard();
    atualizarContadorCards(); // também já atualiza o contador do estoque
});

// Exemplo: botão para resetar
const resetDashboardBtn = document.getElementById('reset-ganhos-btn');
if (resetDashboardBtn) {
    resetDashboardBtn.addEventListener('click', resetDashboard);
}

// Função para adicionar venda
function adicionarVenda(valor) {
    let numero = typeof valor === 'string'
        ? parseFloat(valor.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''))
        : valor;

    if (isNaN(numero)) numero = 0;

    totalVendas++;
    ganhosTotais += numero;

    localStorage.setItem('totalVendas', totalVendas);
    localStorage.setItem('ganhosTotais', ganhosTotais);

    atualizarDashboard();
}


// ===============================
// CONTADOR DE ESTOQUE (DIV .CARDS)
// ===============================

function atualizarContadorCards() {
    const cardsContainer = document.querySelector('.cards');
    const countEl = document.getElementById('count-cart');

    if (cardsContainer && countEl) {
        // Conta quantos elementos (cards) existem dentro da div .cards
        const totalCards = cardsContainer.children.length;
        countEl.textContent = totalCards;
    }
}

// Atualiza automaticamente quando algo muda dentro da div .cards
const cardsContainer = document.querySelector('.cards');
if (cardsContainer) {
    const observer = new MutationObserver(atualizarContadorCards);
    observer.observe(cardsContainer, { childList: true });
}
