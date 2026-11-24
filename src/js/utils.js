// ============================================================
// FUNÇÕES UTILITÁRIAS (mensagens, formatação, datas)
// ============================================================

let timeoutMensagem;

// Mostra um aviso que entra e sai com animação suave (some sozinho após 7 s
// ou ao clicar nele). Na tela principal ele flutua no canto, sem empurrar o conteúdo.
export function mostrarMensagem(texto, tipo = "sucesso", alvo = document.getElementById("mensagem")) {
  if (!alvo) return;
  clearTimeout(timeoutMensagem);
  clearTimeout(alvo._timeoutSaida);

  alvo.textContent = texto;
  alvo.className = `mensagem ${tipo}`;
  alvo.setAttribute("role", tipo === "erro" ? "alert" : "status");
  alvo.hidden = false;

  // Reinicia a animação de entrada quando um aviso substitui outro
  alvo.classList.remove("entrando");
  void alvo.offsetWidth;
  alvo.classList.add("entrando");

  if (!alvo._fecharAoClicar) {
    alvo._fecharAoClicar = true;
    alvo.addEventListener("click", () => esconderMensagem(alvo));
  }

  timeoutMensagem = setTimeout(() => esconderMensagem(alvo), 7000);
}

function esconderMensagem(alvo) {
  if (alvo.hidden) return;
  clearTimeout(timeoutMensagem);
  alvo.classList.add("saindo");
  alvo._timeoutSaida = setTimeout(() => {
    alvo.hidden = true;
    alvo.classList.remove("saindo", "entrando");
  }, 250);
}

// Converte erros do Supabase/PostgreSQL em mensagens claras para o usuário
export function traduzirErro(error) {
  const msg = error?.message || String(error || "Erro desconhecido");

  if (error?.code === "23P01" || msg.includes("conflito_horario_sessao")) {
    return "Conflito de uso: este espaço já está alocado para outra sessão nesse horário.";
  }
  if (/^Conflito de horário/.test(msg)) {
    return msg;
  }
  if (msg.includes("inscricao_ativa_unica")) {
    return "Você já está inscrito nesta sessão.";
  }
  if (error?.code === "42501" || /row-level security|permission denied/i.test(msg)) {
    return "Você não tem permissão para realizar esta operação.";
  }
  if (/JWT|not authenticated|invalid claim/i.test(msg)) {
    return "Sua sessão expirou. Entre novamente.";
  }
  if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) {
    return "Não foi possível conectar ao servidor. Verifique sua conexão.";
  }
  return msg;
}

export function escaparHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function formatarData(data) {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

const DIAS_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

export function formatarDataComDia(data) {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-").map(Number);
  const diaSemana = DIAS_SEMANA[new Date(ano, mes - 1, dia).getDay()];
  return `${diaSemana}, ${formatarData(data)}`;
}

export function formatarPeriodo(inicio, fim) {
  if (!inicio) return "";
  if (!fim || inicio === fim) return formatarData(inicio);
  return `${formatarData(inicio)} a ${formatarData(fim)}`;
}

export function formatarHorario(hora) {
  return hora ? hora.substring(0, 5) : "";
}

export function formatarDataHora(valor) {
  if (!valor) return "";
  const d = new Date(valor);
  return d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

// Garante formato HH:mm:ss para comunicação com o PostgreSQL
export function normalizarHorarioEnvio(hora) {
  if (!hora) return "";
  return hora.length === 5 ? `${hora}:00` : hora;
}

// Data de hoje no fuso local (toISOString usa UTC e "pula" o dia à noite)
export function dataHojeLocal() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

// Indica se a sessão já começou (data + horário de início no fuso local)
export function sessaoJaComecou(data, horarioInicio) {
  if (!data || !horarioInicio) return false;
  return new Date(`${data}T${formatarHorario(horarioInicio)}:00`) <= new Date();
}

// Datas no formato AAAA-MM-DD podem ser comparadas como texto
export function maiorData(a, b) {
  return a > b ? a : b;
}

// Descreve o espaço: "Campus X — Nome (Prédio 31 — Sala 201)".
// incluirCampus = false omite o campus (ex.: em listas já filtradas por campus).
export function descreverEspaco(espaco, incluirCampus = true) {
  if (!espaco) return "Espaço removido";
  const local = `Prédio ${espaco.numero_predio} — Sala ${espaco.sala}`;
  const descricao = espaco.nome ? `${espaco.nome} (${local})` : local;
  return incluirCampus && espaco.campus?.nome ? `${espaco.campus.nome} — ${descricao}` : descricao;
}

export function definirAtributo(elemento, atributo, valor) {
  if (valor) {
    elemento.setAttribute(atributo, valor);
  } else {
    elemento.removeAttribute(atributo);
  }
}

// Remove acentos e coloca em minúsculas (para buscas)
export function normalizarTexto(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export function rotuloStatus(status, posicao) {
  if (status === "confirmada") return "Confirmada";
  if (status === "fila") return posicao ? `Fila de espera — ${posicao}º` : "Fila de espera";
  if (status === "cancelada") return "Cancelada";
  return status;
}

export function badgeStatus(status, posicao) {
  return `<span class="status-badge status-${escaparHtml(status)}">${escaparHtml(rotuloStatus(status, posicao))}</span>`;
}

// Gera e baixa um arquivo CSV (separador ";" e BOM para abrir corretamente no Excel)
export function baixarCsv(nomeArquivo, cabecalho, linhas) {
  const escapar = (valor) => `"${String(valor ?? "").replaceAll('"', '""')}"`;
  const conteudo = [cabecalho, ...linhas].map((linha) => linha.map(escapar).join(";")).join("\r\n");
  const blob = new Blob(["﻿" + conteudo], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// ------------------------------------------------------------
// Sprint 4: modalidade (presencial / EaD) e transmissões do YouTube
// ------------------------------------------------------------

// Extrai o ID do vídeo de um link do YouTube (watch, youtu.be, live, embed, shorts)
export function extrairIdYoutube(url) {
  const texto = String(url || "").trim();
  const padroes = [
    /youtube\.com\/watch\?(?:.*&)?v=([\w-]{11})/,
    /youtu\.be\/([\w-]{11})/,
    /youtube\.com\/(?:live|embed|shorts)\/([\w-]{11})/
  ];
  for (const padrao of padroes) {
    const achou = texto.match(padrao);
    if (achou) return achou[1];
  }
  return null;
}

// Local da sessão para exibição (EaD não tem sala)
export function descreverLocalSessao(sessao) {
  if (sessao?.modalidade === "ead") return "EaD — MackPlay (YouTube)";
  return descreverEspaco(sessao?.espacos);
}

export function rotuloModalidade(modalidade) {
  return modalidade === "ead" ? "EaD" : "Presencial";
}

export function badgeModalidade(modalidade) {
  return `<span class="modalidade-chip ${modalidade === "ead" ? "ead" : "presencial"}">${rotuloModalidade(modalidade)}</span>`;
}

// Minutos em texto ("1 h 05 min", "45 min")
export function formatarMinutos(minutos) {
  const m = Math.max(0, Math.round(Number(minutos) || 0));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${String(r).padStart(2, "0")} min` : `${h} h`;
}
