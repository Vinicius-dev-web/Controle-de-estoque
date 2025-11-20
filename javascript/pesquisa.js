

document.addEventListener("DOMContentLoaded", () => {
    // Seleciona o modal e seus elementos internos
    const modal = document.getElementById("search-modal");
    const closeBtn = document.getElementById("close-search-modal");
    const input = document.getElementById("search-input");
    const resultsDiv = document.getElementById("search-results");

    // Seleciona todos os botões que abrem o modal
    const abrirBtns = document.querySelectorAll(".abrir-pesquisa-btn");

    abrirBtns.forEach(btn => {
        if (!btn) return;
        btn.addEventListener("click", () => {
            modal.style.display = "flex";
            input.value = "";
            resultsDiv.innerHTML = "";
            input.focus();
        });
    });

    // Fecha o modal
    closeBtn.addEventListener("click", () => {
        modal.style.display = "none";
    });

    // Fecha o modal ao clicar fora do conteúdo
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });

    // Função de pesquisa nos cards
    input.addEventListener("input", () => {
        const termo = input.value.toLowerCase().trim();
        const cards = document.querySelectorAll(".cards .card");
        resultsDiv.innerHTML = "";

        if (termo === "") return;

        let encontrados = 0;

        cards.forEach(card => {
            const nome = card.querySelector("h1, h2, h3")?.textContent.toLowerCase() || "";
            const preco = card.querySelector(".preco, .preco-produto")?.textContent.toLowerCase() || "";

            if (nome.includes(termo) || preco.includes(termo)) {
                encontrados++;

                const clone = document.createElement("div");
                clone.classList.add("search-result-card");
                clone.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 8px;
                    cursor: pointer;
                    border-bottom: 1px solid #eee;
                `;

                const imgSrc = card.querySelector("img")?.src || "";
                clone.innerHTML = `
                    <img src="${imgSrc}" alt="" width="50" height="50">
                    <div>
                        <strong>${card.querySelector("h1, h2, h3")?.textContent || "Sem nome"}</strong><br>
                        <span>${card.querySelector(".preco, .preco-produto")?.textContent || ""}</span>
                    </div>
                `;

                // Ao clicar no resultado, rola até o card
                clone.addEventListener("click", () => {
                    modal.style.display = "none";
                    card.scrollIntoView({ behavior: "smooth", block: "center" });
                    card.style.outline = "3px solid #007bff";
                    setTimeout(() => card.style.outline = "", 1500);
                });

                resultsDiv.appendChild(clone);
            }
        });

        if (encontrados === 0) {
            resultsDiv.innerHTML = "<p>Nenhum produto encontrado.</p>";
        }
    });
});
