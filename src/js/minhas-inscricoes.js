// ============================================================
// MINHAS INSCRIÇÕES (área do participante)
// ============================================================
import { supabase } from "./config.js";
import { aoAvisar, avisar } from "./estado.js";
import { cancelarInscricao } from "./inscricoes-api.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarDataComDia, formatarHorario,
  formatarDataHora, badgeStatus, sessaoJaComecou
} from "./utils.js";

const resumo = document.getElementById("resumo-minhas");
const listaAtivas = document.getElementById("lista-minhas-ativas");
const listaHistorico = document.getElementById("lista-minhas-historico");

export async function carregarMinhasInscricoes() {
  const { data, error } = await supabase.rpc("minhas_inscricoes");

  if (error) {
    console.error(error);
    listaAtivas.innerHTML = `<div class="vazio">Erro ao carregar suas inscrições.</div>`;
    mostrarMensagem(`Erro ao carregar suas inscrições: ${traduzirErro(error)}`, "erro");
    return;
  }

  const comSituacao = data.map((i) => ({ ...i, passou: sessaoJaComecou(i.data, i.horario_inicio) }));
  const ativas = comSituacao.filter((i) => (i.status === "confirmada" || i.status === "fila") && !i.passou);
  const historico = comSituacao
    .filter((i) => !ativas.includes(i))
    .sort((a, b) => (b.data + b.horario_inicio).localeCompare(a.data + a.horario_inicio));

  const confirmadas = ativas.filter((i) => i.status === "confirmada").length;
  const naFila = ativas.filter((i) => i.status === "fila").length;
  const canceladas = comSituacao.filter((i) => i.status === "cancelada").length;

  resumo.innerHTML = `
    <div class="resumo-item"><strong>${confirmadas}</strong><span>Confirmadas</span></div>
    <div class="resumo-item fila"><strong>${naFila}</strong><span>Na fila de espera</span></div>
    <div class="resumo-item cancelada"><strong>${canceladas}</strong><span>Canceladas</span></div>
  `;

  if (!ativas.length) {
    listaAtivas.innerHTML = `
      <div class="vazio">
        Você não tem inscrições em sessões futuras.<br>
        <button type="button" class="btn-red btn-pequeno espaco-topo" data-ir-catalogo>Ver catálogo</button>
      </div>
    `;
  } else {
    listaAtivas.innerHTML = tabela(ativas, true);
  }

  listaHistorico.innerHTML = historico.length
    ? tabela(historico, false)
    : `<div class="vazio">Nenhum registro no histórico.</div>`;
}

function tabela(inscricoes, comAcoes) {
  return `
    <table>
      <thead>
        <tr>
          <th>SESSÃO</th>
          <th>DATA</th>
          <th>HORÁRIO</th>
          <th>LOCAL</th>
          <th>SITUAÇÃO</th>
          ${comAcoes ? "<th>AÇÕES</th>" : ""}
        </tr>
      </thead>
      <tbody>
        ${inscricoes.map((i) => `
          <tr>
            <td>
              <strong>${escaparHtml(i.titulo)}</strong><br>
              <small class="texto-secundario">${escaparHtml(i.evento)} · inscrição em ${formatarDataHora(i.inscrito_em)}</small>
            </td>
            <td>${formatarDataComDia(i.data)}</td>
            <td>${formatarHorario(i.horario_inicio)} às ${formatarHorario(i.horario_fim)}</td>
            <td>${escaparHtml(i.espaco)}</td>
            <td>
              ${badgeStatus(i.status, i.posicao_fila)}
              ${!comAcoes && i.passou && i.status !== "cancelada" ? `<br><small class="texto-secundario">sessão realizada</small>` : ""}
            </td>
            ${comAcoes ? `
              <td class="actions-cell">
                <button class="danger" data-cancelar="${i.inscricao_id}" data-titulo="${escaparHtml(i.titulo)}">
                  ${i.status === "fila" ? "Sair da fila" : "Cancelar"}
                </button>
              </td>` : ""}
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

export function inicializarMinhasInscricoes() {
  document.getElementById("atualizar-minhas").addEventListener("click", () => carregarMinhasInscricoes());

  document.getElementById("minhas-inscricoes").addEventListener("click", async (event) => {
    const cancelar = event.target.closest("[data-cancelar]");
    const irCatalogo = event.target.closest("[data-ir-catalogo]");

    if (cancelar) await cancelarInscricao(cancelar.dataset.cancelar, { tituloSessao: cancelar.dataset.titulo });
    if (irCatalogo) avisar("navegar", { aba: "catalogo" });
  });

  aoAvisar("inscricoes-alteradas", () => carregarMinhasInscricoes());
}
