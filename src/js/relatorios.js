// ============================================================
// RELATÓRIOS DO ORGANIZADOR (Sprint 4)
// - Inscrições, presenças e participação em cada evento
// - Diferencia quem estava INSCRITO de quem participou SEM INSCRIÇÃO
//   (registrado pelo monitor no dia ou pelo formulário EaD)
// - Lista de participantes por sessão, com filtros e exportação CSV
// ============================================================
import { supabase } from "./config.js";
import { estado, aoAvisar } from "./estado.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarData, formatarHorario,
  formatarDataHora, baixarCsv, badgeModalidade
} from "./utils.js";

const selectEvento = document.getElementById("relatorio-evento");
const kpis = document.getElementById("relatorio-kpis");
const sugestao = document.getElementById("relatorio-sugestao");
const tabela = document.getElementById("relatorio-tabela");
const selectSessaoPart = document.getElementById("participantes-sessao");
const selectSituacao = document.getElementById("participantes-situacao");
const resumoPart = document.getElementById("participantes-resumo");
const tabelaPart = document.getElementById("participantes-tabela");

const SITUACOES = {
  presente_inscrito: { rotulo: "Presente — inscrito", classe: "status-confirmada" },
  presente_sem_inscricao: { rotulo: "Presente — sem inscrição", classe: "status-sem-inscricao" },
  ausente: { rotulo: "Inscrito — ausente", classe: "status-ausente" },
  inscrito: { rotulo: "Inscrito", classe: "status-confirmada-claro" },
  fila: { rotulo: "Na fila de espera", classe: "status-fila" },
  cancelada: { rotulo: "Cancelou", classe: "status-cancelada-claro" }
};

let linhasRelatorio = [];
let participantes = [];

function preencherEventos() {
  const valor = selectEvento.value;
  selectEvento.innerHTML = estado.eventos.length
    ? estado.eventos.map((e) => `<option value="${e.id}">${escaparHtml(e.nome)}</option>`).join("")
    : `<option value="">Nenhum evento</option>`;
  if (valor && estado.eventos.some((e) => String(e.id) === valor)) selectEvento.value = valor;
}

function kpi(valor, rotulo, detalhe = "") {
  return `<div class="kpi"><strong>${valor}</strong><span>${rotulo}</span>${detalhe ? `<small>${detalhe}</small>` : ""}</div>`;
}

// Barra dividida: presentes inscritos (cor cheia) + presentes sem inscrição (cor clara)
function barraPresenca(inscritos, semInscricao, base) {
  const total = Math.max(base, inscritos + semInscricao, 1);
  const a = Math.round((inscritos / total) * 100);
  const b = Math.round((semInscricao / total) * 100);
  return `
    <div class="barra-dupla" title="${inscritos} inscrito(s) e ${semInscricao} sem inscrição">
      <div class="parte-inscritos" style="width:${a}%"></div>
      <div class="parte-sem-inscricao" style="width:${b}%"></div>
    </div>`;
}

// ------------------------------------------------------------
// Relatório do evento (indicadores + tabela por sessão)
// ------------------------------------------------------------
async function carregarRelatorio() {
  const eventoId = Number(selectEvento.value);
  if (!eventoId) {
    tabela.innerHTML = `<div class="vazio">Cadastre um evento para ver o relatório.</div>`;
    kpis.innerHTML = "";
    sugestao.innerHTML = "";
    tabelaPart.innerHTML = "";
    resumoPart.innerHTML = "";
    return;
  }

  const [linhasRes, resumoRes, partRes] = await Promise.all([
    supabase.rpc("relatorio_evento", { p_evento_id: eventoId }),
    supabase.rpc("resumo_evento", { p_evento_id: eventoId }),
    supabase.rpc("relatorio_participantes", { p_evento_id: eventoId })
  ]);

  const erro = linhasRes.error || resumoRes.error || partRes.error;
  if (erro) {
    mostrarMensagem(`Erro ao gerar o relatório: ${traduzirErro(erro)}`, "erro");
    return;
  }

  linhasRelatorio = linhasRes.data;
  participantes = partRes.data;
  const r = resumoRes.data;

  const encerradas = linhasRelatorio.filter((l) => l.encerrada);
  const confirmadasEnc = encerradas.reduce((t, l) => t + l.confirmadas, 0);
  const ausentesEnc = encerradas.reduce((t, l) => t + l.ausentes, 0);
  const comparecimento = confirmadasEnc ? Math.round(((confirmadasEnc - ausentesEnc) / confirmadasEnc) * 100) : null;

  kpis.innerHTML = [
    kpi(r.alunos_inscritos, "alunos inscritos", "alunos diferentes no evento"),
    kpi(r.presencas, "presenças confirmadas", `${r.presentes_presencial} presencial · ${r.presentes_ead} EaD`),
    kpi(r.presentes_inscritos, "presentes inscritos", "tinham inscrição prévia"),
    kpi(r.presentes_sem_inscricao, "presentes sem inscrição", "registrados no dia / formulário"),
    kpi(comparecimento === null ? "—" : `${comparecimento}%`, "comparecimento", "inscritos que foram às palestras encerradas"),
    kpi(r.certificados_alunos, "certificados de alunos", `+ ${r.certificados_palestrantes} palestrante(s) · ${r.certificados_voluntarios} voluntário(s)`)
  ].join("");

  // Sugestão de vagas extras a partir do histórico de ausências
  const taxa = Number(r.taxa_ausencia_historica) || 0;
  sugestao.innerHTML = taxa >= 5 ? `
    <div class="sugestao-box">
      <strong>💡 Sugestão de vagas extras</strong>
      Nas palestras presenciais já realizadas, <strong>${taxa}%</strong> dos inscritos não compareceram.
      Para uma sala de 60 lugares, abrir cerca de <strong>${Math.floor(60 / (1 - taxa / 100))} inscrições</strong> tende a lotar a sala sem deixar ninguém de fora.
    </div>` : "";

  renderizarTabelaSessoes();
  preencherSessoesParticipantes();
  renderizarParticipantes();
}

function renderizarTabelaSessoes() {
  if (!linhasRelatorio.length) {
    tabela.innerHTML = `<div class="vazio">Este evento ainda não tem sessões.</div>`;
    return;
  }

  tabela.innerHTML = `
    <div class="legenda-barra">
      <span><i class="cor-inscritos"></i> presentes inscritos</span>
      <span><i class="cor-sem-inscricao"></i> presentes sem inscrição</span>
    </div>
    <table class="tabela-relatorio">
      <thead>
        <tr>
          <th>SESSÃO</th><th>INSCRITOS</th><th>PRESENTES INSCRITOS</th><th>PRESENTES SEM INSCRIÇÃO</th>
          <th>AUSENTES</th><th>CERTIFICADOS</th>
        </tr>
      </thead>
      <tbody>
        ${linhasRelatorio.map((l) => {
          const ead = l.modalidade === "ead";
          return `
            <tr>
              <td>
                <strong>${escaparHtml(l.titulo)}</strong> ${badgeModalidade(l.modalidade)}<br>
                <small class="texto-secundario">${formatarData(l.data)} · ${formatarHorario(l.horario_inicio)}–${formatarHorario(l.horario_fim)} · ${escaparHtml(l.local)}</small>
                ${barraPresenca(l.presentes_inscritos, l.presentes_sem_inscricao, ead ? l.confirmadas : l.vagas)}
              </td>
              <td>${l.confirmadas}${ead ? "" : `<small class="texto-secundario"> / ${l.vagas}</small>`}${l.em_fila ? `<br><small class="texto-secundario">fila: ${l.em_fila}</small>` : ""}${l.canceladas ? `<br><small class="texto-secundario">cancelados: ${l.canceladas}</small>` : ""}</td>
              <td>${l.presentes_inscritos}</td>
              <td>${l.presentes_sem_inscricao}</td>
              <td>${l.encerrada ? l.ausentes : `<small class="texto-secundario">não realizada</small>`}</td>
              <td>${l.certificados}</td>
            </tr>`;
        }).join("")}
      </tbody>
    </table>`;
}

// ------------------------------------------------------------
// Participantes (inscritos x sem inscrição)
// ------------------------------------------------------------
function preencherSessoesParticipantes() {
  const valor = selectSessaoPart.value;
  selectSessaoPart.innerHTML = `<option value="">Todas as sessões</option>` + linhasRelatorio.map((l) => `
    <option value="${l.sessao_id}">${formatarData(l.data)} ${formatarHorario(l.horario_inicio)} — ${escaparHtml(l.titulo)}</option>`).join("");
  if (valor && linhasRelatorio.some((l) => String(l.sessao_id) === valor)) selectSessaoPart.value = valor;
}

function participantesFiltrados() {
  return participantes.filter((p) =>
    (!selectSessaoPart.value || String(p.sessao_id) === selectSessaoPart.value)
    && (!selectSituacao.value || p.situacao === selectSituacao.value));
}

function renderizarParticipantes() {
  const lista = participantesFiltrados();
  const daSessao = participantes.filter((p) => !selectSessaoPart.value || String(p.sessao_id) === selectSessaoPart.value);
  const contar = (sit) => daSessao.filter((p) => p.situacao === sit).length;

  resumoPart.innerHTML = Object.entries(SITUACOES)
    .map(([chave, s]) => `<span class="status-badge ${s.classe}">${s.rotulo}: ${contar(chave)}</span>`)
    .join("");

  tabelaPart.innerHTML = lista.length ? `
    <table>
      <thead><tr><th>ALUNO</th><th>RA</th><th>SESSÃO</th><th>SITUAÇÃO</th><th>PRESENÇA REGISTRADA</th><th>CERTIFICADO</th></tr></thead>
      <tbody>
        ${lista.map((p) => `
          <tr>
            <td><strong>${escaparHtml(p.nome)}</strong><br><small class="texto-secundario">${escaparHtml(p.email || "")}</small></td>
            <td>${escaparHtml(p.ra || "—")}</td>
            <td>${escaparHtml(p.sessao)} ${badgeModalidade(p.modalidade)}<br><small class="texto-secundario">${formatarData(p.data)} · ${formatarHorario(p.horario_inicio)}</small></td>
            <td><span class="status-badge ${SITUACOES[p.situacao].classe}">${SITUACOES[p.situacao].rotulo}</span></td>
            <td>${p.presente
              ? `${p.forma === "formulario" ? "Formulário EaD" : "Monitor"}<br><small class="texto-secundario">${formatarDataHora(p.registrado_em)}</small>`
              : "—"}</td>
            <td>${p.certificado_codigo ? escaparHtml(p.certificado_codigo) : "—"}</td>
          </tr>`).join("")}
      </tbody>
    </table>` : `<div class="vazio">Nenhum participante com esse filtro.</div>`;
}

// ------------------------------------------------------------
// Exportação CSV
// ------------------------------------------------------------
function nomeArquivo(prefixo) {
  const evento = estado.eventos.find((e) => String(e.id) === selectEvento.value);
  return `${prefixo}-${(evento?.nome || "evento").replace(/\W+/g, "-").toLowerCase()}.csv`;
}

function exportarCsv() {
  if (!linhasRelatorio.length) {
    mostrarMensagem("Gere o relatório antes de exportar.", "aviso");
    return;
  }
  baixarCsv(
    nomeArquivo("relatorio"),
    ["Sessão", "Modalidade", "Data", "Início", "Fim", "Local", "Vagas", "Inscritos", "Fila", "Cancelados",
     "Presentes inscritos", "Presentes sem inscrição", "Ausentes", "Certificados"],
    linhasRelatorio.map((l) => [
      l.titulo, l.modalidade === "ead" ? "EaD" : "Presencial", formatarData(l.data),
      formatarHorario(l.horario_inicio), formatarHorario(l.horario_fim), l.local,
      l.modalidade === "ead" ? "ilimitadas" : l.vagas, l.confirmadas, l.em_fila, l.canceladas,
      l.presentes_inscritos, l.presentes_sem_inscricao, l.encerrada ? l.ausentes : "", l.certificados
    ])
  );
}

function exportarParticipantesCsv() {
  const lista = participantesFiltrados();
  if (!lista.length) {
    mostrarMensagem("Não há participantes para exportar.", "aviso");
    return;
  }
  baixarCsv(
    nomeArquivo("participantes"),
    ["Aluno", "RA", "E-mail", "Sessão", "Modalidade", "Data", "Início", "Situação", "Inscrito previamente",
     "Presente", "Registro da presença", "Certificado"],
    lista.map((p) => [
      p.nome, p.ra || "", p.email || "", p.sessao, p.modalidade === "ead" ? "EaD" : "Presencial",
      formatarData(p.data), formatarHorario(p.horario_inicio), SITUACOES[p.situacao].rotulo,
      p.inscricao === "confirmada" ? "Sim" : "Não", p.presente ? "Sim" : "Não",
      p.presente ? `${p.forma === "formulario" ? "Formulário EaD" : "Monitor"} — ${formatarDataHora(p.registrado_em)}` : "",
      p.certificado_codigo || ""
    ])
  );
}

// ------------------------------------------------------------
// Inicialização
// ------------------------------------------------------------
export function inicializarRelatorios() {
  selectEvento.addEventListener("change", carregarRelatorio);
  selectSessaoPart.addEventListener("change", renderizarParticipantes);
  selectSituacao.addEventListener("change", renderizarParticipantes);
  document.getElementById("relatorio-csv").addEventListener("click", exportarCsv);
  document.getElementById("participantes-csv").addEventListener("click", exportarParticipantesCsv);
  document.getElementById("relatorio-imprimir").addEventListener("click", () => window.print());

  aoAvisar("aba-ativada", ({ aba }) => {
    if (aba !== "relatorios") return;
    preencherEventos();
    carregarRelatorio();
  });
  aoAvisar("eventos-carregados", preencherEventos);
}
