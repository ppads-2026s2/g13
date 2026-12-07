// ============================================================
// CATÁLOGO DE SESSÕES (participante e organizador)
// - Cards no estilo "Meus cursos": capa (imagem enviada pelo organizador ou
//   desenho automático), modalidade, título e ocupação
// - Ao clicar no card abre a janela com todos os detalhes cadastrados pelo
//   organizador (evento, descrição, data, horário, local, vagas) e os botões
//   de inscrição, fila, cancelamento ou transmissão MackPlay
// ============================================================
import { supabase } from "./config.js";
import { estado, aoAvisar, ehOrganizador } from "./estado.js";
import { inscreverEmSessao, cancelarInscricao } from "./inscricoes-api.js";
import { abrirModal, fecharModal, conteudoModal } from "./modal.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarDataComDia, formatarHorario,
  dataHojeLocal, normalizarTexto, sessaoJaComecou, descreverLocalSessao, rotuloModalidade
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
let sessaoAberta = null;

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
        modalidade, link_transmissao, capa_url,
        eventos ( nome ),
        espacos ( nome, numero_predio, sala, campus ( nome, endereco ) ),
        palestrante_sessoes ( palestrantes ( nome, descricao ) )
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
      ? `Você é aluno <strong>EaD</strong>: aqui aparecem as palestras transmitidas pela <strong>TV Mackenzie / MackPlay</strong>. Depois da palestra, você confirma sua presença em um formulário.`
      : `Você é aluno <strong>presencial</strong>: aqui aparecem as palestras nas salas do campus. No dia, o monitor registra sua presença pelo seu RA.`;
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

  // Se a janela de detalhes está aberta, atualiza com os dados novos
  if (sessaoAberta) {
    const atualizada = sessoesCatalogo.find((s) => s.id === sessaoAberta);
    if (atualizada) abrirDetalhes(atualizada.id);
  }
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
      if (!texto.includes(busca) && !normalizarTexto(nomesPalestrantes(s)).includes(busca)) return false;
    }
    return true;
  });
}

function palestrantesDe(s) {
  return (s.palestrante_sessoes || []).map((ps) => ps.palestrantes).filter(Boolean);
}

function nomesPalestrantes(s) {
  return palestrantesDe(s).map((p) => p.nome).join(", ");
}

function iniciais(nome) {
  const partes = nome.split(/\s+/).filter((p) => !/^(prof|profª|profa|dr|dra)\.?$/i.test(p));
  return ((partes[0]?.[0] || "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}

// Transmissão EaD acontecendo agora (10 min antes do início até 30 min após o fim)
function sessaoAoVivo(s) {
  const agora = new Date();
  const inicio = new Date(`${s.data}T${formatarHorario(s.horario_inicio)}:00`);
  const fim = new Date(`${s.data}T${formatarHorario(s.horario_fim)}:00`);
  return agora >= new Date(inicio.getTime() - 10 * 60000) && agora <= new Date(fim.getTime() + 30 * 60000);
}

// ------------------------------------------------------------
// Capa do card: desenho gerado a partir do evento e da sessão
// (cada evento tem uma cor; cada sessão, um padrão)
// ------------------------------------------------------------
const PALETAS = [
  ["#c8161d", "#e31d23", "#f0555a", "#f9a3a6"], // vermelho Mackenzie
  ["#0b4f9c", "#1673d1", "#4c9be8", "#a9cdf4"], // azul
  ["#3f4a5a", "#5f6b7c", "#97a1ae", "#d5dae1"], // cinza
  ["#0d6b63", "#14917f", "#4cb8a7", "#a9e0d6"], // verde-água
  ["#7a4a06", "#b36b0b", "#e09a37", "#f4d29c"]  // âmbar
];
const PALETA_EAD = ["#3f27a8", "#5b3fd1", "#8a74e6", "#cfc4f6"];

function numeroDe(texto) {
  let h = 0;
  for (const c of String(texto)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function desenharCapa(s) {
  const cores = s.modalidade === "ead" ? PALETA_EAD : PALETAS[numeroDe(`e${s.evento_id}`) % PALETAS.length];
  const [c0, c1, c2, c3] = cores;
  const semente = numeroDe(`s${s.id}`);
  let desenho = "";

  switch (semente % 4) {
    case 0: { // ondas
      desenho = `<rect width="400" height="160" fill="${c1}"/>` +
        [0, 1, 2, 3, 4].map((i) =>
          `<path d="M-20 ${40 + i * 30} C 80 ${i * 30 - 10}, 180 ${110 + i * 25}, 420 ${20 + i * 32}" stroke="${i % 2 ? c2 : c0}" stroke-width="26" fill="none" opacity=".55"/>`
        ).join("");
      break;
    }
    case 1: { // quadrados concêntricos
      desenho = `<rect width="400" height="160" fill="${c3}"/>`;
      for (let x = 0; x < 400; x += 80) {
        for (let y = 0; y < 160; y += 80) {
          if (numeroDe(`${semente}-${x}-${y}`) % 3 === 0) continue;
          desenho += `<rect x="${x + 8}" y="${y + 8}" width="64" height="64" fill="none" stroke="${c2}" stroke-width="5"/>` +
                     `<rect x="${x + 24}" y="${y + 24}" width="32" height="32" fill="none" stroke="${c1}" stroke-width="5"/>`;
        }
      }
      break;
    }
    case 2: { // xadrez (listras cruzadas)
      desenho = `<rect width="400" height="160" fill="${c3}"/>`;
      for (let x = 10; x < 400; x += 46) desenho += `<rect x="${x}" y="0" width="${(semente % 3) * 6 + 10}" height="160" fill="${c2}" opacity=".45"/>`;
      for (let y = 8; y < 160; y += 38) desenho += `<rect x="0" y="${y}" width="400" height="${(semente % 2) * 8 + 10}" fill="${c1}" opacity=".35"/>`;
      break;
    }
    default: { // mosaico
      for (let x = 0; x < 400; x += 40) {
        for (let y = 0; y < 160; y += 40) {
          desenho += `<rect x="${x}" y="${y}" width="40" height="40" fill="${cores[numeroDe(`${semente}${x}${y}`) % 3]}"/>`;
        }
      }
      desenho += `<rect width="400" height="160" fill="${c0}" opacity=".12"/>`;
    }
  }

  return `<svg class="capa-desenho" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${desenho}</svg>`;
}

function htmlCapa(s, { grande = false } = {}) {
  let selo = "";
  if (s.minha?.status === "confirmada") selo = `<span class="capa-situacao inscrito">✔ Inscrito</span>`;
  else if (s.minha?.status === "fila") selo = `<span class="capa-situacao fila">Fila — ${s.minha.posicao_fila}º</span>`;
  else if (s.aoVivo) selo = `<span class="capa-situacao ao-vivo">● Ao vivo</span>`;

  return `
    <div class="sessao-capa ${grande ? "grande" : ""}">
      ${s.capa_url
        ? `<img class="capa-desenho capa-imagem" src="${escaparHtml(s.capa_url)}" alt="" loading="lazy">`
        : desenharCapa(s)}
      <span class="capa-modalidade ${s.modalidade === "ead" ? "ead" : ""}">${s.modalidade === "ead" ? "EaD" : "Presencial"}</span>
      ${selo}
    </div>`;
}

// ------------------------------------------------------------
// Situação de vagas e ações (usadas na janela de detalhes)
// ------------------------------------------------------------
function htmlSituacaoVagas(s) {
  if (s.modalidade === "ead") {
    return s.aoVivo
      ? `<span class="vagas-chip ao-vivo">● Ao vivo no MackPlay</span>`
      : `<span class="vagas-chip livre">Transmissão MackPlay — vagas ilimitadas</span>`;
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

  if (s.minha?.status === "confirmada") {
    return `
      <span class="status-badge status-confirmada">Você está inscrito</span>
      ${s.modalidade === "ead" && s.aoVivo && s.link_transmissao ? `<a class="btn-red btn-pequeno" href="${escaparHtml(s.link_transmissao)}" target="_blank" rel="noopener">▶ Assistir no MackPlay</a>` : ""}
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

  if (s.disponiveis > 0) return `<button class="btn-red" data-inscrever="${s.id}" data-titulo="${titulo}">Inscrever-se</button>`;
  if (s.permite_fila) return `<button class="btn-escuro" data-inscrever="${s.id}" data-titulo="${titulo}">Entrar na fila de espera</button>`;
  return `<button class="btn-red btn-pequeno" disabled>Vagas esgotadas</button>`;
}

// Linha de rodapé do card (no lugar do "x% completo" do Moodle)
function htmlRodapeCard(s) {
  if (s.modalidade === "ead") {
    return `<p class="card-rodape-texto">${s.aoVivo ? "● Ao vivo no MackPlay" : `${s.confirmadas} inscrito(s) · vagas ilimitadas`}</p>`;
  }
  const pct = Math.min(100, Math.round((s.confirmadas / s.vagas_totais) * 100));
  const texto = s.encerrada
    ? "Inscrições encerradas"
    : s.disponiveis > 0
      ? (s.disponiveis === 1 ? "1 vaga disponível" : `${s.disponiveis} vagas disponíveis`)
      : s.permite_fila ? `Lotada — ${s.emFila} na fila` : "Vagas esgotadas";
  return `
    <div class="barra-ocupacao fina" title="${s.confirmadas} de ${s.vagas_totais} vagas ocupadas"><div style="width:${pct}%"></div></div>
    <p class="card-rodape-texto">${texto}</p>`;
}

// ------------------------------------------------------------
// Lista de cards
// ------------------------------------------------------------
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

  listaCatalogo.innerHTML = sessoes.map((s) => `
    <article class="sessao-card ${s.minha ? "inscrito" : ""}" data-abrir-sessao="${s.id}"
             tabindex="0" role="button" aria-label="Ver detalhes de ${escaparHtml(s.titulo)}">
      ${htmlCapa(s)}
      <div class="sessao-card-corpo">
        <h3>${escaparHtml(s.titulo)}</h3>
        <p class="sessao-card-evento">${escaparHtml(s.eventos?.nome || "")}</p>
        ${palestrantesDe(s).length ? `<p class="sessao-card-palestrante">com ${escaparHtml(nomesPalestrantes(s))}</p>` : ""}
        <p class="sessao-card-quando">${formatarDataComDia(s.data)} · ${formatarHorario(s.horario_inicio)} às ${formatarHorario(s.horario_fim)}</p>
        <div class="sessao-card-rodape">${htmlRodapeCard(s)}</div>
      </div>
    </article>
  `).join("");
}

// ------------------------------------------------------------
// Janela de detalhes (aberta ao clicar no card)
// ------------------------------------------------------------
function abrirDetalhes(sessaoId) {
  const s = sessoesCatalogo.find((x) => x.id === Number(sessaoId));
  if (!s) return;
  sessaoAberta = s.id;

  const ead = s.modalidade === "ead";
  const pct = Math.min(100, Math.round((s.confirmadas / s.vagas_totais) * 100));
  const endereco = s.espacos?.campus?.endereco;

  abrirModal(`
    ${htmlCapa(s, { grande: true })}
    <div class="detalhe-sessao">
      <span class="evento-chip">${escaparHtml(s.eventos?.nome || "")}</span>
      <h2>${escaparHtml(s.titulo)}</h2>
      ${s.descricao ? `<p class="detalhe-descricao">${escaparHtml(s.descricao)}</p>` : ""}
      ${palestrantesDe(s).length ? `
        <div class="detalhe-palestrantes">
          ${palestrantesDe(s).map((p) => `
            <div class="detalhe-palestrante">
              <span class="avatar-palestrante" aria-hidden="true">${escaparHtml(iniciais(p.nome))}</span>
              <div><strong>${escaparHtml(p.nome)}</strong>${p.descricao ? `<small>${escaparHtml(p.descricao)}</small>` : ""}</div>
            </div>`).join("")}
        </div>` : ""}

      <dl class="sessao-info detalhe-info">
        <div><dt>Data</dt><dd>${formatarDataComDia(s.data)}</dd></div>
        <div><dt>Horário</dt><dd>${formatarHorario(s.horario_inicio)} às ${formatarHorario(s.horario_fim)}</dd></div>
        <div><dt>Local</dt><dd>${escaparHtml(descreverLocalSessao(s))}</dd></div>
        ${!ead && endereco ? `<div><dt>Endereço</dt><dd>${escaparHtml(endereco)}</dd></div>` : ""}
        <div><dt>Modalidade</dt><dd>${ead ? "EaD — TV Mackenzie / MackPlay" : "Presencial"}</dd></div>
        <div><dt>Vagas</dt><dd>${ead ? `Ilimitadas · ${s.confirmadas} inscrito(s)` : `${s.confirmadas} de ${s.vagas_totais} ocupadas${s.emFila ? ` · ${s.emFila} na fila` : ""}`}</dd></div>
      </dl>

      ${ead ? "" : `<div class="barra-ocupacao"><div style="width:${pct}%"></div></div>`}
      <div class="detalhe-situacao">${htmlSituacaoVagas(s)}</div>

      <p class="nota-pequena">${ead
        ? "Presença: depois da palestra você confirma que assistiu em um formulário; com a presença confirmada, o organizador emite o certificado."
        : "Presença: no dia, o monitor registra sua presença pelo RA; com a presença confirmada, o organizador emite o certificado."}</p>

      ${ehOrganizador() ? "" : `<div class="sessao-card-acoes detalhe-acoes">${htmlAcoes(s)}</div>`}
    </div>
  `, { classe: "modal-sessao", aoFecharModal: () => { sessaoAberta = null; } });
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

  // Clique (ou Enter/Espaço) no card abre os detalhes
  listaCatalogo.addEventListener("click", (event) => {
    const card = event.target.closest("[data-abrir-sessao]");
    if (card) abrirDetalhes(card.dataset.abrirSessao);
  });
  listaCatalogo.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-abrir-sessao]");
    if (card && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      abrirDetalhes(card.dataset.abrirSessao);
    }
  });

  // Botões da janela de detalhes
  conteudoModal().addEventListener("click", async (event) => {
    const inscrever = event.target.closest("[data-inscrever]");
    const cancelar = event.target.closest("[data-cancelar]");
    if (!inscrever && !cancelar) return;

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
  aoAvisar("aba-ativada", () => fecharModal());
}
