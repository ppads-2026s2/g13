// ============================================================
// ESTADO COMPARTILHADO ENTRE AS TELAS
// ============================================================

export const estado = {
  usuario: null,   // usuário do Supabase Auth
  perfil: null,    // linha da tabela perfis (nome, ra, tipo...)
  campus: [],      // cache de campus
  espacos: [],     // cache de espaços (cada um pertence a um campus)
  eventos: []      // cache de eventos
};

export function ehOrganizador() {
  return estado.perfil?.tipo === "organizador";
}

// Monitor/voluntário: só registra a presença dos alunos pelo RA
export function ehMonitor() {
  return estado.perfil?.tipo === "monitor";
}

export function buscarCampus(id) {
  return estado.campus.find((c) => String(c.id) === String(id));
}

export function buscarEspaco(id) {
  return estado.espacos.find((e) => String(e.id) === String(id));
}

export function buscarEvento(id) {
  return estado.eventos.find((e) => String(e.id) === String(id));
}

// Avisos entre telas (ex.: "as inscrições mudaram, recarregue").
// Nomes usados: campus-carregados, espacos-carregados, eventos-carregados, eventos-alterados, sessoes-alteradas, inscricoes-alteradas
export function avisar(nome, detalhe = {}) {
  document.dispatchEvent(new CustomEvent(nome, { detail: detalhe }));
}

export function aoAvisar(nome, funcao) {
  document.addEventListener(nome, (evento) => funcao(evento.detail || {}));
}
