// ============================================================
// CATÁLOGO DE SESSÕES (participante e organizador)
// Mostra as sessões futuras com filtros, vagas disponíveis e a situação
// da inscrição do usuário em cada uma.
// ============================================================
import { supabase } from "./config.js";
import { estado, aoAvisar, avisar, ehOrganizador } from "./estado.js";
import { inscreverEmSessao, cancelarInscricao } from "./inscricoes-api.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarDataComDia, formatarHorario,
  dataHojeLocal, descreverEspaco, normalizarTexto, sessaoJaComecou,
  descreverLocalSessao, badgeModalidade, rotuloModalidade
} from "./utils.js";

const listaCatalogo = document.getElementById("lista-catalogo");
const filtroBusca = document.getElementById("filtro-busca");
const filtroEvento = document.getElementById("filtro-catalogo-evento");
const filtroDataDe = document.getElementById("filtro-data-de");
const filtroDataAte = document.getElementById("filtro-data-ate");
const filtroComVagas = document.getElementById("filtro-com-vagas");
const contadorCatalogo = document.getElementById("contador-catalogo");
const avisoModalidade = document.getElementById("aviso-modalidade-catalogo");

let sessoesCatalogo = [];

function preencherFiltroEventos() {
  const valorAtual = filtroEvento.value;
  const hoje = dataHojeLocal();
  filtroEvento.innerHTML = `<option value="">Todos os eventos</option>`;

  // Apenas eventos que ainda não terminaram
  estado.eventos
    .filter((e) => e.data_fim >= hoje)
    .forEach((evento) => {
      const option = document.createElement("option");
      option.value = evento.id;
      option.textContent = evento.nome;
      filtroEvento.appendChild(option);
    });

  if (valorAtual && [...filtroEvento.options].some((o) => o.value === valorAtual)) {
    filtroEvento.value = valorAtual;
  }
}

export async function carregarCatalogo() {
  const hoje = dataHojeLocal();

  const [sessoesRes, ocupacaoRes, minhasRes] = await Promise.all([
    supabase
      .from("sessoes")
      .select(`
        id, titulo, descricao, data, horario_inicio, horario_fim, vagas_totais, permite_fila, evento_id,
        modalidade, link_transmissao,
        eventos ( nome ),
        espacos ( nome, numero_predio, sala, campus ( nome, endereco ) )
      `)
      .gte("data", hoje)
      .order("data", { ascending: true })
      .order("horario_inicio", { ascending: true }),
    supabase.from("vw_ocupacao_sessoes").select("sessao_id, confirmadas, em_fila"),
    supabase.rpc("minhas_inscricoes")
  ]);

  const erro = sessoesRes.error || ocupacaoRes.error || minhasRes.error;
  if (erro) {
    console.error(erro);
    listaCatalogo.innerHTML = `<div class="vazio">Erro ao carregar o catálogo.</div>`;
    mostrarMensagem(`Erro ao carregar o catálogo: ${traduzirErro(erro)}`, "erro");
    return;
  }

  const ocupacao = new Map(ocupacaoRes.data.map((o) => [o.sessao_id, o]));
  const minhasAtivas = new Map(
    minhasRes.data
      .filter((i) => i.status === "confirmada" || i.status === "fila")
      .map((i) => [i.sessao_id, i])
  );

  // RN12: sessão no mesmo dia e com horário sobreposto a uma inscrição ativa do aluno
  const inscricoesAtivas = [...minhasAtivas.values()];
  const conflitoDeHorario = (s) => inscricoesAtivas.find((i) =>
    i.sessao_id !== s.id &&
    i.data === s.data &&
    i.horario_inicio < s.horario_fim &&
    i.horario_fim > s.horario_inicio
  ) || null;

  // RN13: o participante só vê as palestras da sua modalidade (presencial ou EaD)
  const minhaModalidade = estado.perfil?.modalidade || "presencial";
  const visiveis = ehOrganizador()
    ? sessoesRes.data
    : sessoesRes.data.filter((s) => (s.modalidade || "presencial") === minhaModalidade);

  if (avisoModalidade) {
    avisoModalidade.hidden = ehOrganizador();
    avisoModalidade.innerHTML = minhaModalidade === "ead"
      ? `Você é aluno <strong>EaD</strong>: aqui aparecem as palestras transmitidas pelo <strong>MackPlay</strong>. A presença é registrada assistindo pela página da palestra.`
      : `Você é aluno <strong>presencial</strong>: aqui aparecem as palestras nas salas do campus. A presença é registrada pelo QR Code do telão.`;
  }

  sessoesCatalogo = visiveis.map((s) => {
    const oc = ocupacao.get(s.id) || { confirmadas: 0, em_fila: 0 };
    return {
      ...s,
      confirmadas: oc.confirmadas,
      emFila: oc.em_fila,
      disponiveis: Math.max(0, s.vagas_totais - oc.confirmadas),
      encerrada: sessaoJaComecou(s.data, s.horario_inicio),
      aoVivo: s.modalidade === "ead" && sessaoAoVivo(s),
      minha: minhasAtivas.get(s.id) || null,
      conflito: minhasAtivas.has(s.id) ? null : conflitoDeHorario(s)
    };
  });

  renderizarCatalogo();
}

function filtrarSessoes() {
  const busca = normalizarTexto(filtroBusca.value.trim());
  const eventoId = filtroEvento.value;
  const de = filtroDataDe.value;
  const ate = filtroDataAte.value;
  const somenteComVagas = filtroComVagas.checked;

  return sessoesCatalogo.filter((s) => {
    if (eventoId && String(s.evento_id) !== eventoId) return false;
    if (de && s.data < de) return false;
    if (ate && s.data > ate) return false;
    if (somenteComVagas && (s.disponiveis === 0 || s.encerrada)) return false;
    if (busca) {
      const texto = normalizarTexto(
        [s.titulo, s.descricao, s.eventos?.nome, descreverLocalSessao(s), s.espacos?.campus?.endereco,
         rotuloModalidade(s.modalidade)].join(" ")
      );
      if (!texto.includes(busca)) return false;
    }
    return true;
  });
}

// Transmissão EaD acontecendo agora (10 min antes do início até 30 min após o fim)
function sessaoAoVivo(s) {
  const agora = new Date();
  const inicio = new Date(`${s.data}T${formatarHorario(s.horario_inicio)}:00`);
  const fim = new Date(`${s.data}T${formatarHorario(s.horario_fim)}:00`);
  return agora >= new Date(inicio.getTime() - 10 * 60000) && agora <= new Date(fim.getTime() + 30 * 60000);
}

function htmlSituacaoVagas(s) {
  if (s.modalidade === "ead") {
    return s.aoVivo
      ? `<span class="vagas-chip ao-vivo">● Ao vivo no MackPlay</span>`
      : `<span class="vagas-chip livre">Transmissão MackPlay</span>`;
  }
  if (s.encerrada) return `<span class="vagas-chip encerrada">Inscrições encerradas</span>`;
  if (s.disponiveis > 0) {
    const classe = s.disponiveis <= Math.max(3, Math.ceil(s.vagas_totais * 0.1)) ? "ultimas" : "livre";
    const texto = s.disponiveis === 1 ? "1 vaga disponível" : `${s.disponiveis} vagas disponíveis`;
    return `<span class="vagas-chip ${classe}">${texto}</span>`;
  }
  if (s.permite_fila) return `<span class="vagas-chip lotada">Lotada — ${s.emFila} na fila</span>`;
  return `<span class="vagas-chip lotada">Vagas esgotadas</span>`;
}

function htmlAcoes(s) {
  const titulo = escaparHtml(s.titulo);

  if (s.minha?.status === "confirmada" && s.modalidade === "ead") {
    return `
      <span class="status-badge status-confirmada">Você está inscrito</span>
      ${s.aoVivo && s.link_transmissao ? `<a class="btn-red btn-pequeno" href="${escaparHtml(s.link_transmissao)}" target="_blank" rel="noopener">▶ Assistir no MackPlay</a>` : ""}
      ${s.encerrada ? "" : `<button class="btn-outline btn-pequeno" data-cancelar="${s.minha.inscricao_id}" data-titulo="${titulo}">Cancelar inscrição</button>`}
    `;
  }

  if (s.minha?.status === "confirmada") {
    return `
      <span class="status-badge status-confirmada">Você está inscrito</span>
      ${s.encerrada ? "" : `<button class="btn-outline btn-pequeno" data-cancelar="${s.minha.inscricao_id}" data-titulo="${titulo}">Cancelar inscrição</button>`}
    `;
  }

  if (s.minha?.status === "fila") {
    return `
      <span class="status-badge status-fila">Fila de espera — ${s.minha.posicao_fila}º</span>
      ${s.encerrada ? "" : `<button class="btn-outline btn-pequeno" data-cancelar="${s.minha.inscricao_id}" data-titulo="${titulo}">Sair da fila</button>`}
    `;
  }

  if (s.encerrada) return `<button class="btn-red btn-pequeno" disabled>Inscrições encerradas</button>`;

  // RN12: não permite inscrição em sessões no mesmo horário de outra inscrição ativa
  if (s.conflito) {
    return `
      <button class="btn-red btn-pequeno" disabled>Conflito de horário</button>
      <span class="aviso-conflito">Você já está inscrito em "${escaparHtml(s.conflito.titulo)}" das ${formatarHorario(s.conflito.horario_inicio)} às ${formatarHorario(s.conflito.horario_fim)}.</span>
    `;
  }

  if (s.disponiveis > 0) return `<button class="btn-red btn-pequeno" data-inscrever="${s.id}" data-titulo="${titulo}">Inscrever-se</button>`;
  if (s.permite_fila) return `<button class="btn-escuro btn-pequeno" data-inscrever="${s.id}" data-titulo="${titulo}">Entrar na fila de espera</button>`;
  return `<button class="btn-red btn-pequeno" disabled>Vagas esgotadas</button>`;
}

function renderizarCatalogo() {
  const sessoes = filtrarSessoes();

  const total = sessoesCatalogo.length;
  contadorCatalogo.textContent = total
    ? `${sessoes.length} de ${total} sessão(ões)`
    : "";

  if (!total) {
    listaCatalogo.innerHTML = `<div class="vazio">Nenhuma sessão programada no momento.</div>`;
    return;
  }

  if (!sessoes.length) {
    listaCatalogo.innerHTML = `<div class="vazio">Nenhuma sessão encontrada com esses filtros.</div>`;
    return;
  }

  listaCatalogo.innerHTML = sessoes.map((s) => {
    const ocupacaoPct = Math.min(100, Math.round((s.confirmadas / s.vagas_totais) * 100));
    const ead = s.modalidade === "ead";
    return `
      <article class="sessao-card ${s.minha ? "inscrito" : ""} ${ead ? "ead" : ""}">
        <div class="sessao-card-topo">
          <span class="evento-chip">${escaparHtml(s.eventos?.nome)}</span>
          ${ehOrganizador() ? badgeModalidade(s.modalidade) : ""}
          ${htmlSituacaoVagas(s)}
        </div>
        <h3>${escaparHtml(s.titulo)}</h3>
        ${s.descricao ? `<p class="sessao-descricao">${escaparHtml(s.descricao)}</p>` : ""}
        <dl class="sessao-info">
          <div><dt>Data</dt><dd>${formatarDataComDia(s.data)}</dd></div>
          <div><dt>Horário</dt><dd>${formatarHorario(s.horario_inicio)} às ${formatarHorario(s.horario_fim)}</dd></div>
          <div><dt>Local</dt><dd>${escaparHtml(descreverLocalSessao(s))}</dd></div>
        </dl>
        ${ead ? `
        <p class="ocupacao-texto">${s.confirmadas} aluno(s) inscrito(s) · vagas ilimitadas</p>
        ` : `
        <div class="barra-ocupacao" title="${s.confirmadas} de ${s.vagas_totais} vagas ocupadas">
          <div style="width: ${ocupacaoPct}%"></div>
        </div>
        <p class="ocupacao-texto">${s.confirmadas} de ${s.vagas_totais} vagas ocupadas</p>`}
        <div class="sessao-card-acoes">${htmlAcoes(s)}</div>
      </article>
    `;
  }).join("");
}

function limparFiltros() {
  filtroBusca.value = "";
  filtroEvento.value = "";
  filtroDataDe.value = "";
  filtroDataAte.value = "";
  filtroComVagas.checked = false;
  renderizarCatalogo();
}

export function inicializarCatalogo() {
  [filtroBusca].forEach((el) => el.addEventListener("input", renderizarCatalogo));
  [filtroEvento, filtroDataDe, filtroDataAte, filtroComVagas].forEach((el) =>
    el.addEventListener("change", renderizarCatalogo)
  );
  document.getElementById("limpar-filtros").addEventListener("click", limparFiltros);
  document.getElementById("atualizar-catalogo").addEventListener("click", () => carregarCatalogo());

  listaCatalogo.addEventListener("click", async (event) => {
    const inscrever = event.target.closest("[data-inscrever]");
    const cancelar = event.target.closest("[data-cancelar]");

    if (inscrever) {
      inscrever.disabled = true;
      await inscreverEmSessao(inscrever.dataset.inscrever, inscrever.dataset.titulo);
    }
    if (cancelar) {
      await cancelarInscricao(cancelar.dataset.cancelar, { tituloSessao: cancelar.dataset.titulo });
    }
  });

  aoAvisar("eventos-carregados", preencherFiltroEventos);
  aoAvisar("inscricoes-alteradas", () => carregarCatalogo());
}
