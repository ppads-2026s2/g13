// ============================================================
// REGISTRO DE PRESENÇA — MONITOR / VOLUNTÁRIO (Sprint 4)
// - Tela simples: escolhe a palestra, digita o RA do aluno e confirma
// - Funciona para inscritos e para quem compareceu sem inscrição
//   (o banco guarda a diferença, que aparece nos relatórios do organizador)
// - A lista abre no início da palestra e fecha 24 horas após o término
// ============================================================
import { supabase } from "./config.js";
import { aoAvisar, ehMonitor } from "./estado.js";
import { traduzirErro, escaparHtml, formatarDataComDia, formatarHorario } from "./utils.js";

const selectSessao = document.getElementById("monitor-sessao");
const infoSessao = document.getElementById("monitor-sessao-info");
const formRa = document.getElementById("form-monitor-ra");
const inputRa = document.getElementById("monitor-ra");
const botaoConfirmar = document.getElementById("monitor-confirmar");
const resultado = document.getElementById("monitor-resultado");
const lista = document.getElementById("monitor-lista");
const contagem = document.getElementById("monitor-contagem");

const SITUACOES = {
  aguardando: "ainda não começou",
  em_andamento: "acontecendo agora",
  encerrada: "encerrada"
};

let sessoes = [];

function sessaoSelecionada() {
  return sessoes.find((s) => String(s.sessao_id) === selectSessao.value) || null;
}

// ------------------------------------------------------------
// Palestras disponíveis para o monitor
// ------------------------------------------------------------
async function carregarSessoes() {
  const { data, error } = await supabase.rpc("sessoes_para_monitor");
  if (error) {
    selectSessao.innerHTML = `<option value="">Erro ao carregar as palestras</option>`;
    infoSessao.textContent = traduzirErro(error);
    return;
  }

  sessoes = data;
  const valor = selectSessao.value;

  if (!sessoes.length) {
    selectSessao.innerHTML = `<option value="">Nenhuma palestra presencial hoje</option>`;
  } else {
    selectSessao.innerHTML = sessoes.map((s) => `
      <option value="${s.sessao_id}">
        ${formatarHorario(s.horario_inicio)}–${formatarHorario(s.horario_fim)} · ${escaparHtml(s.titulo)} (${SITUACOES[s.situacao]})
      </option>`).join("");

    // Mantém a escolha anterior; senão, sugere a que está acontecendo ou a última encerrada
    const preferida = sessoes.find((s) => String(s.sessao_id) === valor)
      || sessoes.find((s) => s.situacao === "em_andamento")
      || sessoes.find((s) => s.situacao === "encerrada")
      || sessoes[0];
    selectSessao.value = String(preferida.sessao_id);
  }

  await aoTrocarSessao();
}

async function aoTrocarSessao() {
  const s = sessaoSelecionada();
  esconderResultado();

  if (!s) {
    infoSessao.textContent = "Não há palestras presenciais para registrar agora. As palestras aparecem aqui no dia e até 24 horas após o término.";
    definirFormulario(false);
    lista.innerHTML = "";
    contagem.textContent = "";
    return;
  }

  infoSessao.innerHTML = `
    <strong>${escaparHtml(s.evento)}</strong> · ${formatarDataComDia(s.data)} ·
    ${formatarHorario(s.horario_inicio)} às ${formatarHorario(s.horario_fim)} · ${escaparHtml(s.local)} ·
    ${s.inscritos} inscrito(s)`;

  const aberta = s.situacao !== "aguardando";
  definirFormulario(aberta);
  if (!aberta) {
    mostrarResultado("aviso", "A lista de presença abre no início da palestra.",
      `Volte às ${formatarHorario(s.horario_inicio)} para registrar os alunos.`);
  }

  await carregarLista();
}

function definirFormulario(habilitado) {
  inputRa.disabled = !habilitado;
  botaoConfirmar.disabled = !habilitado;
  if (habilitado) inputRa.focus();
}

// ------------------------------------------------------------
// Confirmação pelo RA
// ------------------------------------------------------------
function esconderResultado() {
  resultado.hidden = true;
  resultado.className = "monitor-resultado";
}

function mostrarResultado(tipo, titulo, detalhe = "") {
  resultado.className = `monitor-resultado ${tipo}`;
  resultado.innerHTML = `<strong>${escaparHtml(titulo)}</strong>${detalhe ? `<span>${escaparHtml(detalhe)}</span>` : ""}`;
  resultado.hidden = false;
}

async function confirmarPresenca(event) {
  event.preventDefault();
  const s = sessaoSelecionada();
  const ra = inputRa.value.trim();
  if (!s || !ra) return;

  botaoConfirmar.disabled = true;
  const { data, error } = await supabase.rpc("registrar_presenca_monitor", {
    p_sessao_id: s.sessao_id,
    p_ra: ra
  });
  botaoConfirmar.disabled = false;

  if (error) {
    mostrarResultado("erro", traduzirErro(error));
    inputRa.select();
    return;
  }

  const situacao = data.inscrito ? "Estava inscrito(a)" : "Sem inscrição prévia";
  if (data.status === "ja_registrada") {
    mostrarResultado("aviso", `${data.nome} já estava na lista (às ${data.horario}).`, `RA ${data.ra} · ${situacao}`);
  } else {
    mostrarResultado("ok", `✔ Presença confirmada: ${data.nome}`, `RA ${data.ra} · ${situacao}`);
  }

  inputRa.value = "";
  inputRa.focus();
  await carregarLista();
}

// ------------------------------------------------------------
// Lista de presenças da palestra
// ------------------------------------------------------------
async function carregarLista() {
  const s = sessaoSelecionada();
  if (!s) return;

  const { data, error } = await supabase.rpc("presencas_da_sessao", { p_sessao_id: s.sessao_id });
  if (error) {
    lista.innerHTML = `<div class="vazio">Erro ao carregar a lista: ${escaparHtml(traduzirErro(error))}</div>`;
    return;
  }

  const inscritos = data.filter((p) => p.inscrito).length;
  contagem.textContent = `${data.length} presente(s) · ${inscritos} inscrito(s) · ${data.length - inscritos} sem inscrição`;

  lista.innerHTML = data.length ? `
    <table>
      <thead><tr><th>ALUNO</th><th>RA</th><th>INSCRIÇÃO</th><th>REGISTRADO ÀS</th><th></th></tr></thead>
      <tbody>
        ${data.map((p) => `
          <tr>
            <td><strong>${escaparHtml(p.nome)}</strong></td>
            <td>${escaparHtml(p.ra || "—")}</td>
            <td>${p.inscrito
              ? `<span class="status-badge status-confirmada">Inscrito</span>`
              : `<span class="status-badge status-sem-inscricao">Sem inscrição</span>`}</td>
            <td>${new Date(p.registrado_em).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</td>
            <td class="actions-cell">${p.certificado_codigo
              ? `<small class="texto-secundario">certificado emitido</small>`
              : `<button class="danger" data-remover-presenca="${p.presenca_id}" data-nome="${escaparHtml(p.nome)}">Desfazer</button>`}</td>
          </tr>`).join("")}
      </tbody>
    </table>` : `<div class="vazio">Nenhuma presença registrada nesta palestra.</div>`;
}

async function removerPresenca(id, nome) {
  if (!confirm(`Remover a presença de ${nome}?`)) return;
  const { error } = await supabase.rpc("remover_presenca_monitor", { p_presenca_id: Number(id) });
  if (error) {
    mostrarResultado("erro", traduzirErro(error));
    return;
  }
  mostrarResultado("aviso", `Presença de ${nome} removida.`);
  await carregarLista();
}

// ------------------------------------------------------------
// Inicialização
// ------------------------------------------------------------
export function inicializarPresenca() {
  selectSessao.addEventListener("change", aoTrocarSessao);
  formRa.addEventListener("submit", confirmarPresenca);
  document.getElementById("monitor-atualizar").addEventListener("click", carregarSessoes);
  lista.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-remover-presenca]");
    if (botao) removerPresenca(botao.dataset.removerPresenca, botao.dataset.nome);
  });

  aoAvisar("aba-ativada", ({ aba }) => {
    if (aba === "presenca" && ehMonitor()) carregarSessoes();
  });
}
