// ============================================================
// JANELA DE AVISO (MODAL) — usada no check-in, materiais e certificados
// ============================================================
const modal = document.getElementById("modal");
const conteudo = document.getElementById("modal-conteudo");
let aoFechar = null;

export function abrirModal(html, { aoFecharModal = null } = {}) {
  conteudo.innerHTML = html;
  aoFechar = aoFecharModal;
  modal.hidden = false;
  modal.querySelector(".modal-fechar").focus();
}

export function fecharModal() {
  if (modal.hidden) return;
  modal.hidden = true;
  conteudo.innerHTML = "";
  if (aoFechar) aoFechar();
  aoFechar = null;
}

export function conteudoModal() {
  return conteudo;
}

document.getElementById("modal-fechar").addEventListener("click", fecharModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) fecharModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") fecharModal();
});
