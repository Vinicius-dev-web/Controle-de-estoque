document.addEventListener("DOMContentLoaded", () => {
    const tituloInput = document.getElementById("titulo");
    const dataInput = document.getElementById("data");
    const horaInput = document.getElementById("hora");
    const addBtn = document.getElementById("addBtn");
    const lista = document.getElementById("lista-agenda");
    const delagenda = document.getElementById("del-agenda");

    // 🔹 Carrega os compromissos salvos
    let compromissos = JSON.parse(localStorage.getItem("agenda")) || [];
    renderizarLista();

    // ➕ Adicionar compromisso
    addBtn.addEventListener("click", () => {
        const titulo = tituloInput.value.trim();
        const data = dataInput.value;
        const hora = horaInput.value;

        if (!titulo || !data || !hora) {
            alert("Preencha todos os campos antes de adicionar!");
            return;
        }

        const novo = {
            id: Date.now(),
            titulo,
            data,
            hora
        };

        compromissos.push(novo);
        localStorage.setItem("agenda", JSON.stringify(compromissos));

        tituloInput.value = "";
        dataInput.value = "";
        horaInput.value = "";

        renderizarLista();
    });

    // 🧾 Renderizar lista na tela
    function renderizarLista() {
        // 🔹 Atualiza o array com base no localStorage
        compromissos = JSON.parse(localStorage.getItem("agenda")) || [];
        lista.innerHTML = "";

        if (compromissos.length === 0) {
            lista.innerHTML = "<li style='color:gray;'>Nenhum compromisso adicionado.</li>";
            return;
        }

        compromissos.forEach(item => {
            const li = document.createElement("li");
            li.innerHTML = `
                <div>
                    <strong>${item.titulo}</strong><br>
                    <small>${formatarData(item.data)} às ${item.hora}</small>
                </div>
                <button class="delBtn" data-id="${item.id}" title="Excluir" onclick="mostrarNotificacao('delleted')">🗑</button>
            `;
            lista.appendChild(li);
        });

        // 🗑 Evento de excluir item individual
        document.querySelectorAll(".delBtn").forEach(btn => {
            btn.addEventListener("click", e => {
                const id = parseInt(e.currentTarget.getAttribute("data-id"));
                apagarCompromisso(id);
            });
        });
    }

    // ❌ Apagar compromisso individual
    function apagarCompromisso(id) {
        compromissos = compromissos.filter(c => c.id !== id);
        localStorage.setItem("agenda", JSON.stringify(compromissos));
        renderizarLista();
    }

    // 📅 Formatar data
    function formatarData(dataStr) {
        const [ano, mes, dia] = dataStr.split("-");
        return `${dia}/${mes}/${ano}`;
    }

    // 🗑 Apagar todos os compromissos
    delagenda.addEventListener("click", () => {
        compromissos = JSON.parse(localStorage.getItem("agenda")) || [];

        if (compromissos.length === 0) {
            alert("Não há compromissos para apagar.");
            return;
        }

        if (confirm("Tem certeza que deseja apagar todos os compromissos?")) {
            compromissos = [];
            localStorage.setItem("agenda", JSON.stringify(compromissos)); // substitui o array vazio
            renderizarLista();
        }
    });
});
