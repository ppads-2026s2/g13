// ============================================================
// GERENCIAMENTO DE INSCRIÇÕES POR EVENTO E SESSÃO (organizador)
// - Ocupação de cada sessão do evento
// - Lista de inscritos com filtros, busca e exportação CSV
// - Cancelamento de inscrições pela organização (promove a fila)
// ============================================================
import { supabase } from "./config.js";
import { estado, aoAvisar, ehOrganizador, buscarEvento } from "./estado.js";
import { cancelarInscricao } from "./inscricoes-api.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarData, formatarHorario, formatarDataHora,
  formatarPeriodo, badgeStatus, rotuloStatus, normalizarTexto, baixarCsv, descreverEspaco, descreverLocalSessao
} from "./utils.js";

const selectEvento = document.getElementById("gestao-evento");
const selectSessao = document.getElementById("gestao-sessao");
const resumo = document.getElementById("gestao-resumo");
const cardSessoes = document.getElementById("gestao-card-sessoes");
const tabelaSessoes = document.getElementById("gestao-tabela-sessoes");
const cardInscritos = document.getElementById("gestao-card-inscritos");
const listaInscritos = document.getElementById("gestao-lista-inscritos");
const filtroStatus = document.getElementById("gestao-filtro-status");
const busca = document.getElementById("gestao-busca");

let sessoesDoEvento = [];
let inscricoesCarregadas = [];

function preencherSelectEventos() {
  const valorAtual = selectEvento.value;
  selectEvento.innerHTML = `<option value="">Selecione um evento</option>`;

  estado.eventos.forEach((evento) => {
    const option = document.createElement("option");
    option.value = evento.id;
    option.textContent = `${evento.nome} (${formatarPeriodo(evento.data_inicio, evento.data_fim)})`;
    selectEvento.appendChild(option);
  });

  if (valorAtual && buscarEvento(valorAtual)) selectEvento.value = valorAtual;
}

async function carregarSessoesDoEvento(sessaoSelecionada = "") {
  const eventoId = selectEvento.value;
  selectSessao.innerHTML = `<option value="">Todas as sessões do evento</option>`;
  selectSessao.disabled = !eventoId;
  sessoesDoEvento = [];

  if (!eventoId) return;

  const [sessoesRes, ocupacaoRes] = await Promise.all([
    supabase
      .from("sessoes")
      .select("id, titulo, data, horario_inicio, horario_fim, vagas_totais, permite_fila, modalidade, espacos ( nome, numero_predio, sala, campus ( nome ) )")
      .eq("evento_id", eventoId)
      .order("data", { ascending: true })
      .order("horario_inicio", { ascending: true }),
    supabase.from("vw_ocupacao_sessoes").select("*")
  ]);

  if (sessoesRes.error || ocupacaoRes.error) {
    mostrarMensagem(`Erro ao carregar as sessões: ${traduzirErro(sessoesRes.error || ocupacaoRes.error)}`, "erro");
    return;
  }

  const ocupacao = new Map(ocupacaoRes.data.map((o) => [o.sessao_id, o]));
  sessoesDoEvento = sessoesRes.data.map((s) => ({
    ...s,
    ...(ocupacao.get(s.id) || { confirmadas: 0, em_fila: 0, canceladas: 0 })
  }));

  sessoesDoEvento.forEach((s) => {
    const option = document.createElement("option");
    option.value = s.id;
    option.textContent = `${s.titulo} — ${formatarData(s.data)} ${formatarHorario(s.horario_inicio)}`;
    selectSessao.appendChild(option);
  });

  if (sessaoSelecionada && sessoesDoEvento.some((s) => String(s.id) === String(sessaoSelecionada))) {
    selectSessao.value = String(sessaoSelecionada);
  }
}

export async function carregarGestao() {
  if (!ehOrganizador()) return;

  const eventoId = selectEvento.value;

  if (!eventoId) {
    resumo.innerHTML = `<div class="vazio">Selecione um evento para ver as inscrições.</div>`;
    cardSessoes.hidden = true;
    cardInscritos.hidden = true;
    return;
  }

  const sessaoAtual = selectSessao.value;
  await carregarSessoesDoEvento(sessaoAtual);

  if (!sessoesDoEvento.length) {
    resumo.innerHTML = `<div class="vazio">Este evento ainda não possui sessões.</div>`;
    cardSessoes.hidden = true;
    cardInscritos.hidden = true;
    return;
  }

  const sessaoId = selectSessao.value;
  const sessoesSelecionadas = sessaoId
    ? sessoesDoEvento.filter((s) => String(s.id) === sessaoId)
    : sessoesDoEvento;

  renderizarResumo(sessoesSelecionadas, Boolean(sessaoId));
  renderizarTabelaSessoes(sessaoId);

  const { data, error } = await supabase
    .from("inscricoes")
    .select("id, status, criado_em, atualizado_em, sessao_id, perfis ( nome, ra, email )")
    .in("sessao_id", sessoesSelecionadas.map((s) => s.id))
    .order("criado_em", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    listaInscritos.innerHTML = `<div class="vazio">Erro ao carregar os inscritos.</div>`;
    mostrarMensagem(`Erro ao carregar os inscritos: ${traduzirErro(error)}`, "erro");
    return;
  }

  // Posição de cada pessoa na fila de espera da sua sessão
  const contadorFila = new Map();
  inscricoesCarregadas = data.map((i) => {
    let posicao = null;
    if (i.status === "fila") {
      posicao = (contadorFila.get(i.sessao_id) || 0) + 1;
      contadorFila.set(i.sessao_id, posicao);
    }
    const sessao = sessoesDoEvento.find((s) => s.id === i.sessao_id);
    return { ...i, posicao, sessao };
  });

  cardInscritos.hidden = false;
  renderizarInscritos();
}

function renderizarResumo(sessoes, umaSessao) {
  const soma = (campo) => sessoes.reduce((t, s) => t + (s[campo] || 0), 0);
  const vagas = soma("vagas_totais");
  const confirmadas = soma("confirmadas");
  const fila = soma("em_fila");
  const canceladas = soma("canceladas");
  const disponiveis = Math.max(0, vagas - confirmadas);

  resumo.innerHTML = `
    ${umaSessao ? "" : `<div class="resumo-item"><strong>${sessoes.length}</strong><span>Sessões</span></div>`}
    <div class="resumo-item"><strong>${vagas}</strong><span>Vagas</span></div>
    <div class="resumo-item confirmada"><strong>${confirmadas}</strong><span>Confirmadas</span></div>
    <div class="resumo-item fila"><strong>${fila}</strong><span>Fila de espera</span></div>
    <div class="resumo-item cancelada"><strong>${canceladas}</strong><span>Canceladas</span></div>
    <div class="resumo-item"><strong>${disponiveis}</strong><span>Vagas disponíveis</span></div>
  `;
}

function renderizarTabelaSessoes(sessaoId) {
  // A tabela por sessão só aparece quando "Todas as sessões" está selecionado
  cardSessoes.hidden = Boolean(sessaoId);
  if (sessaoId) return;

  tabelaSessoes.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>SESSÃO</th>
          <th>DATA E HORÁRIO</th>
          <th>LOCAL</th>
          <th>OCUPAÇÃO</th>
          <th>FILA</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${sessoesDoEvento.map((s) => {
          const pct = Math.min(100, Math.round((s.confirmadas / s.vagas_totais) * 100));
          return `
            <tr>
              <td><strong>${escaparHtml(s.titulo)}</strong></td>
              <td>${formatarData(s.data)}<br><small class="texto-secundario">${formatarHorario(s.horario_inicio)} às ${formatarHorario(s.horario_fim)}</small></td>
              <td>${escaparHtml(descreverLocalSessao(s))}</td>
              <td>
                <strong>${s.confirmadas}/${s.vagas_totais}</strong>
                <div class="barra-ocupacao mini"><div style="width:${pct}%"></div></div>
              </td>
              <td>${s.permite_fila ? s.em_fila : "sem fila"}</td>
              <td class="actions-cell"><button class="small" data-ver-sessao="${s.id}">Ver inscritos</button></td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

function inscritosFiltrados() {
  const status = filtroStatus.value;
  const termo = normalizarTexto(busca.value.trim());

  return inscricoesCarregadas.filter((i) => {
    if (status && i.status !== status) return false;
    if (termo) {
      const texto = normalizarTexto([i.perfis?.nome, i.perfis?.ra, i.perfis?.email].join(" "));
      if (!texto.includes(termo)) return false;
    }
    return true;
  });
}

function renderizarInscritos() {
  const lista = inscritosFiltrados();
  const variasSessoes = !selectSessao.value;

  if (!inscricoesCarregadas.length) {
    listaInscritos.innerHTML = `<div class="vazio">Nenhuma inscrição até o momento.</div>`;
    return;
  }

  if (!lista.length) {
    listaInscritos.innerHTML = `<div class="vazio">Nenhum inscrito encontrado.</div>`;
    return;
  }

  // Ordem: confirmadas, fila (pela posição), canceladas
  const ordem = { confirmada: 0, fila: 1, cancelada: 2 };
  lista.sort((a, b) => ordem[a.status] - ordem[b.status] || (a.posicao || 0) - (b.posicao || 0));

  listaInscritos.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>PARTICIPANTE</th>
          <th>RA</th>
          ${variasSessoes ? "<th>SESSÃO</th>" : ""}
          <th>SITUAÇÃO</th>
          <th>INSCRIÇÃO</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${lista.map((i) => `
          <tr>
            <td>
              <strong>${escaparHtml(i.perfis?.nome)}</strong><br>
              <small class="texto-secundario">${escaparHtml(i.perfis?.email)}</small>
            </td>
            <td>${escaparHtml(i.perfis?.ra || "—")}</td>
            ${variasSessoes ? `<td>${escaparHtml(i.sessao?.titulo)}<br><small class="texto-secundario">${formatarData(i.sessao?.data)}</small></td>` : ""}
            <td>${badgeStatus(i.status, i.posicao)}</td>
            <td>${formatarDataHora(i.criado_em)}</td>
            <td class="actions-cell">
              ${i.status === "cancelada"
                ? `<small class="texto-secundario">em ${formatarDataHora(i.atualizado_em)}</small>`
                : `<button class="danger" data-cancelar-inscricao="${i.id}" data-titulo="${escaparHtml(i.sessao?.titulo)}">Cancelar</button>`}
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function exportarCsv() {
  const lista = inscritosFiltrados();
  if (!lista.length) {
    mostrarMensagem("Não há inscritos para exportar com os filtros atuais.", "erro");
    return;
  }

  const evento = buscarEvento(selectEvento.value);
  const sessao = sessoesDoEvento.find((s) => String(s.id) === selectSessao.value);
  const nomeBase = normalizarTexto(sessao ? sessao.titulo : evento?.nome || "inscricoes")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  baixarCsv(
    `inscritos-${nomeBase}.csv`,
    ["Nome", "RA", "E-mail", "Sessão", "Data", "Horário", "Situação", "Inscrito em"],
    lista.map((i) => [
      i.perfis?.nome,
      i.perfis?.ra,
      i.perfis?.email,
      i.sessao?.titulo,
      formatarData(i.sessao?.data),
      formatarHorario(i.sessao?.horario_inicio),
      rotuloStatus(i.status, i.posicao),
      formatarDataHora(i.criado_em)
    ])
  );
}

// Abre a aba já com o evento (e a sessão) selecionados
export async function abrirGestao(eventoId, sessaoId = "") {
  selectEvento.value = String(eventoId);
  await carregarSessoesDoEvento(sessaoId);
  await carregarGestao();
}

export function inicializarGestao() {
  selectEvento.addEventListener("change", async () => {
    selectSessao.value = "";
    await carregarGestao();
  });
  selectSessao.addEventListener("change", () => carregarGestao());
  filtroStatus.addEventListener("change", renderizarInscritos);
  busca.addEventListener("input", renderizarInscritos);
  document.getElementById("gestao-exportar").addEventListener("click", exportarCsv);
  document.getElementById("atualizar-gestao").addEventListener("click", () => carregarGestao());

  document.getElementById("gestao-inscricoes").addEventListener("click", async (event) => {
    const cancelar = event.target.closest("[data-cancelar-inscricao]");
    const verSessao = event.target.closest("[data-ver-sessao]");

    if (cancelar) {
      await cancelarInscricao(cancelar.dataset.cancelarInscricao, {
        tituloSessao: cancelar.dataset.titulo,
        pelaOrganizacao: true
      });
    }
    if (verSessao) {
      selectSessao.value = verSessao.dataset.verSessao;
      await carregarGestao();
    }
  });

  aoAvisar("eventos-carregados", preencherSelectEventos);
  aoAvisar("inscricoes-alteradas", () => carregarGestao());
  aoAvisar("sessoes-alteradas", () => carregarGestao());
}
