
const notificacoesAtivas = [];

function mostrarNotificacao(id) {
  const el = document.getElementById(id);
  if (!el) return;

  // Evita duplicar se já estiver ativa
  if (notificacoesAtivas.includes(el)) return;

  // Mostra e anima
  el.style.display = "flex";
  el.classList.add("slide-down");

  // Define posição vertical baseada em quantas estão visíveis
  const index = notificacoesAtivas.length;
  const offset = 20 + index * (el.offsetHeight + 10);
  el.style.top = offset + "px";

  notificacoesAtivas.push(el);

  // Remove depois de 5s
  setTimeout(() => {
    el.style.display = "none";
    el.classList.remove("slide-down");
    notificacoesAtivas.splice(notificacoesAtivas.indexOf(el), 1);
    atualizarPosicoes();
  }, 5000);
}

function atualizarPosicoes() {
  notificacoesAtivas.forEach((el, i) => {
    const offset = 20 + i * (el.offsetHeight + 10);
    el.style.top = offset + "px";
  });
}
