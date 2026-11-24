// ============================================================
// FORMULÁRIO DE PRESENÇA EAD (Sprint 4)
// - Depois da palestra, o aluno EaD recebe o link  ?presenca-ead=<sessão>
// - Abre um formulário simples em que ele confirma que assistiu
//   pela TV Mackenzie / MackPlay (YouTube)
// - Depois da confirmação, o organizador emite o certificado, que aparece
//   em "Meus certificados"
// ============================================================
import { supabase } from "./config.js";
import { aoAvisar, avisar } from "./estado.js";
import { mostrarMensagem, traduzirErro, escaparHtml, formatarDataComDia } from "./utils.js";

const CHAVE = "formulario-ead";
const conteudo = document.getElementById("formulario-ead-conteudo");

// Link que o organizador envia aos alunos EaD
export function linkFormularioEad(sessaoId) {
  return `${window.location.origin}${window.location.pathname}?presenca-ead=${encodeURIComponent(sessaoId)}`;
}

// Lê o link (antes do login) e limpa o endereço
export function capturarFormularioDaUrl() {
  const params = new URLSearchParams(window.location.search);
  const sessao = Number(params.get("presenca-ead"));
  if (!sessao) return;

  window.__formularioEad = sessao;
  try { sessionStorage.setItem(CHAVE, String(sessao)); } catch { /* sem armazenamento */ }

  params.delete("presenca-ead");
  const resto = params.toString();
  window.history.replaceState({}, "", `${window.location.pathname}${resto ? `?${resto}` : ""}`);
}

// Devolve (uma única vez) a sessão do link, depois do login
export function formularioPendente() {
  let sessao = window.__formularioEad || null;
  try {
    sessao = Number(sessionStorage.getItem(CHAVE)) || sessao;
    sessionStorage.removeItem(CHAVE);
  } catch { /* sem armazenamento */ }
  window.__formularioEad = null;
  return sessao;
}

function cabecalho(info) {
  return `
    <p class="formulario-ead-selo">TV Mackenzie · MackPlay</p>
    <h2>${escaparHtml(info.titulo)}</h2>
    <p class="texto-secundario">
      ${escaparHtml(info.evento)} · ${formatarDataComDia(info.data)} · ${info.horario_inicio} às ${info.horario_fim}
    </p>`;
}

function aviso(tipo, titulo, texto, extra = "") {
  return `
    <div class="resultado-checkin ${tipo}">
      <div class="resultado-icone">${tipo === "ok" ? "✔" : tipo === "erro" ? "✕" : "i"}</div>
      <h3>${escaparHtml(titulo)}</h3>
      <p>${texto}</p>
      ${extra}
    </div>`;
}

const botaoCertificados = `<button type="button" class="btn-outline espaco-topo" data-ir-certificados>Ir para Meus certificados</button>`;

export async function abrirFormularioEad(sessaoId) {
  conteudo.innerHTML = `<div class="vazio">Carregando o formulário…</div>`;

  const { data: info, error } = await supabase.rpc("info_presenca_ead", { p_sessao_id: Number(sessaoId) });
  if (error) {
    conteudo.innerHTML = aviso("erro", "Formulário indisponível", escaparHtml(traduzirErro(error)));
    return;
  }

  const linkVideo = info.link_transmissao
    ? `<a class="btn-outline btn-pequeno" href="${escaparHtml(info.link_transmissao)}" target="_blank" rel="noopener">▶ Abrir a transmissão no MackPlay</a>`
    : "";

  if (!info.modalidade_ok) {
    conteudo.innerHTML = cabecalho(info) + aviso("erro", "Formulário exclusivo para alunos EaD",
      "Este formulário confirma a presença de quem assistiu pela transmissão. Alunos presenciais têm a presença registrada pelo monitor na sala.");
    return;
  }

  if (info.ja_confirmou) {
    conteudo.innerHTML = cabecalho(info) + aviso("ok", "Presença confirmada",
      `Você confirmou sua presença em ${escaparHtml(info.confirmado_em)}. O certificado será emitido pelo organizador e ficará disponível em “Meus certificados”.`,
      botaoCertificados);
    return;
  }

  if (info.situacao === "antes") {
    conteudo.innerHTML = cabecalho(info) + aviso("aviso", "O formulário abre ao término da palestra",
      `Assista à transmissão e volte a este link a partir das ${info.horario_fim} para confirmar sua presença.`,
      linkVideo ? `<div class="espaco-topo">${linkVideo}</div>` : "");
    return;
  }

  if (info.situacao === "encerrado") {
    conteudo.innerHTML = cabecalho(info) + aviso("erro", "Prazo encerrado",
      "O formulário fica aberto por 7 dias após a palestra. Procure a organização do evento.");
    return;
  }

  conteudo.innerHTML = `
    ${cabecalho(info)}
    <form id="form-presenca-ead" class="form-presenca-ead">
      <label class="checkbox-group confirmacao-ead">
        <input type="checkbox" id="ead-confirmo" required>
        <span>Confirmo que assisti à palestra <strong>“${escaparHtml(info.titulo)}”</strong> pela transmissão da TV Mackenzie / MackPlay.</span>
      </label>
      <label class="form-group">
        <span class="label-text">O QUE VOCÊ ACHOU DA PALESTRA? (OPCIONAL)</span>
        <textarea id="ead-comentario" class="custom-input" rows="3" maxlength="500" placeholder="Um comentário rápido sobre o conteúdo"></textarea>
      </label>
      ${info.inscrito ? "" : `<p class="nota-pequena">Você não estava inscrito nesta palestra. Sua participação será registrada como <strong>sem inscrição prévia</strong>.</p>`}
      <p class="nota-pequena">Prazo para confirmar: até ${escaparHtml(info.fecha_em)}.</p>
      <div class="form-actions">
        <button class="btn-red" type="submit">CONFIRMAR PRESENÇA</button>
      </div>
    </form>`;

  conteudo.querySelector("#form-presenca-ead").addEventListener("submit", async (event) => {
    event.preventDefault();
    const botao = event.target.querySelector("button[type=submit]");
    botao.disabled = true;
    const { error: erroEnvio } = await supabase.rpc("confirmar_presenca_ead", {
      p_sessao_id: Number(sessaoId),
      p_comentario: document.getElementById("ead-comentario").value.trim() || null
    });
    if (erroEnvio) {
      botao.disabled = false;
      mostrarMensagem(traduzirErro(erroEnvio), "erro");
      return;
    }
    mostrarMensagem("Presença confirmada! O certificado será emitido pelo organizador.");
    avisar("inscricoes-alteradas");
    await abrirFormularioEad(sessaoId);
  });
}

export function inicializarFormularioEad() {
  conteudo.addEventListener("click", (e) => {
    if (e.target.closest("[data-ir-certificados]")) avisar("navegar", { aba: "meus-certificados" });
  });

  // Botões "Confirmar presença" (Minhas inscrições) e link do formulário
  aoAvisar("abrir-formulario-ead", ({ sessaoId }) => {
    avisar("navegar", { aba: "presenca-ead" });
    abrirFormularioEad(sessaoId);
  });
}
