// ============================================================
// MINHAS INSCRIÇÕES (área do participante)
// Sprint 4:
// - Presencial: a presença é confirmada pelo monitor (RA) no dia da palestra
// - EaD: link para assistir no MackPlay e, depois do término, o formulário
//   de confirmação de presença
// - Materiais e certificado (emitido pelo organizador)
// ============================================================
import { supabase } from "./config.js";
import { aoAvisar, avisar } from "./estado.js";
import { cancelarInscricao } from "./inscricoes-api.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarDataComDia, formatarHorario,
  formatarDataHora, badgeStatus, sessaoJaComecou, badgeModalidade
} from "./utils.js";
import { abrirMateriais } from "./materiais.js";

const resumo = document.getElementById("resumo-minhas");
const listaAtivas = document.getElementById("lista-minhas-ativas");
const listaHistorico = document.getElementById("lista-minhas-historico");

// Formulário EaD aberto do término da palestra até 7 dias depois
function formularioEadAberto(i) {
  const fim = new Date(`${i.data}T${formatarHorario(i.horario_fim)}:00`);
  const agora = new Date();
  return agora >= fim && agora <= new Date(fim.getTime() + 7 * 24 * 3600000);
}

export async function carregarMinhasInscricoes() {
  const [inscRes, semInscRes] = await Promise.all([
    supabase.rpc("minhas_inscricoes"),
    supabase.rpc("minhas_presencas_sem_inscricao")
  ]);

  const erro = inscRes.error || semInscRes.error;
  if (erro) {
    console.error(erro);
    listaAtivas.innerHTML = `<div class="vazio">Erro ao carregar suas inscrições.</div>`;
    mostrarMensagem(`Erro ao carregar suas inscrições: ${traduzirErro(erro)}`, "erro");
    return;
  }

  const comSituacao = inscRes.data.map((i) => ({
    ...i,
    comecou: sessaoJaComecou(i.data, i.horario_inicio),
    terminou: sessaoJaComecou(i.data, i.horario_fim)
  }));

  // Ativas: confirmadas ou na fila em sessões que ainda não terminaram
  const ativas = comSituacao.filter((i) => (i.status === "confirmada" || i.status === "fila") && !i.terminou);

  // Palestras em que a presença foi registrada sem inscrição prévia
  const semInscricao = semInscRes.data.map((p) => ({
    ...p, status: "sem_inscricao", presenca_confirmada: true,
    comecou: true, terminou: sessaoJaComecou(p.data, p.horario_fim)
  }));

  const historico = [...comSituacao.filter((i) => !ativas.includes(i)), ...semInscricao]
    .sort((a, b) => (b.data + b.horario_inicio).localeCompare(a.data + a.horario_inicio));

  const confirmadas = ativas.filter((i) => i.status === "confirmada").length;
  const naFila = ativas.filter((i) => i.status === "fila").length;
  const presencas = [...comSituacao, ...semInscricao].filter((i) => i.presenca_confirmada).length;

  resumo.innerHTML = `
    <div class="resumo-item"><strong>${confirmadas}</strong><span>Confirmadas</span></div>
    <div class="resumo-item fila"><strong>${naFila}</strong><span>Na fila de espera</span></div>
    <div class="resumo-item validada"><strong>${presencas}</strong><span>Presenças confirmadas</span></div>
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

function htmlPresenca(i) {
  if (i.status === "fila" || i.status === "cancelada") return "—";
  if (i.presenca_confirmada) {
    return `<span class="situacao-ok">✔ Confirmada</span>${i.certificado_codigo ? "" : `<br><small class="texto-secundario">certificado em emissão</small>`}`;
  }
  if (!i.terminou) return i.comecou ? `<span class="situacao-andamento">Acontecendo agora</span>` : "—";
  if (i.modalidade === "ead") {
    return formularioEadAberto(i)
      ? `<span class="situacao-andamento">Confirme no formulário</span>`
      : `<span class="situacao-pendente">Não confirmada</span>`;
  }
  return `<span class="situacao-pendente">Não registrada</span>`;
}

function htmlAcoes(i, ativa) {
  const titulo = escaparHtml(i.titulo);
  const botoes = [];
  const participou = i.status === "confirmada" || i.status === "sem_inscricao";

  // EaD: assistir pelo MackPlay e, depois do término, confirmar a presença
  if (i.modalidade === "ead" && i.status === "confirmada" && i.link_transmissao && !i.terminou) {
    botoes.push(`<a class="btn-red btn-pequeno" href="${escaparHtml(i.link_transmissao)}" target="_blank" rel="noopener">▶ Assistir no MackPlay</a>`);
  }
  if (i.modalidade === "ead" && i.status === "confirmada" && !i.presenca_confirmada && formularioEadAberto(i)) {
    botoes.push(`<button class="btn-red btn-pequeno" data-formulario-ead="${i.sessao_id}">Confirmar presença</button>`);
  }
  if (participou) {
    botoes.push(`<button class="btn-outline btn-pequeno" data-materiais="${i.sessao_id}" data-titulo="${titulo}">Materiais</button>`);
  }
  if (i.certificado_codigo) {
    botoes.push(`<button class="btn-outline btn-pequeno" data-ir-certificados>Certificado</button>`);
  }
  if (ativa && !i.comecou) {
    botoes.push(`<button class="danger" data-cancelar="${i.inscricao_id}" data-titulo="${titulo}">${i.status === "fila" ? "Sair da fila" : "Cancelar"}</button>`);
  }
  return botoes.join("");
}

function tabela(inscricoes, ativa) {
  return `
    <table>
      <thead>
        <tr>
          <th>SESSÃO</th>
          <th>DATA</th>
          <th>HORÁRIO</th>
          <th>LOCAL</th>
          <th>SITUAÇÃO</th>
          <th>PRESENÇA</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${inscricoes.map((i) => `
          <tr>
            <td>
              <strong>${escaparHtml(i.titulo)}</strong><br>
              <small class="texto-secundario">${escaparHtml(i.evento)}${i.inscrito_em ? ` · inscrição em ${formatarDataHora(i.inscrito_em)}` : ""}</small>
            </td>
            <td>${formatarDataComDia(i.data)}</td>
            <td>${formatarHorario(i.horario_inicio)} às ${formatarHorario(i.horario_fim)}</td>
            <td>${badgeModalidade(i.modalidade)}<br>${escaparHtml(i.espaco)}</td>
            <td>
              ${i.status === "sem_inscricao" ? `<span class="status-badge status-sem-inscricao">Participou sem inscrição</span>` : badgeStatus(i.status, i.posicao_fila)}
              ${ativa && i.comecou && i.status === "confirmada" ? `<br><small class="selo-ao-vivo">● acontecendo agora</small>` : ""}
              ${!ativa && i.terminou && i.status === "confirmada" ? `<br><small class="texto-secundario">sessão realizada</small>` : ""}
            </td>
            <td>${htmlPresenca(i)}</td>
            <td class="actions-cell">${htmlAcoes(i, ativa)}</td>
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
    const formulario = event.target.closest("[data-formulario-ead]");
    const materiais = event.target.closest("[data-materiais]");
    const certificados = event.target.closest("[data-ir-certificados]");

    if (cancelar) await cancelarInscricao(cancelar.dataset.cancelar, { tituloSessao: cancelar.dataset.titulo });
    if (irCatalogo) avisar("navegar", { aba: "catalogo" });
    if (formulario) avisar("abrir-formulario-ead", { sessaoId: Number(formulario.dataset.formularioEad) });
    if (materiais) await abrirMateriais(Number(materiais.dataset.materiais), materiais.dataset.titulo);
    if (certificados) avisar("navegar", { aba: "meus-certificados" });
  });

  aoAvisar("inscricoes-alteradas", () => carregarMinhasInscricoes());
}
