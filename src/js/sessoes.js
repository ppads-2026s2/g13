// ============================================================
// SESSÕES — CRUD, CONFLITO DE USO DO ESPAÇO E OCUPAÇÃO (organizador)
// Presencial: o local é escolhido em dois passos (campus e depois o espaço).
// EaD (Sprint 4): não tem sala; recebe o link da transmissão no MackPlay (YouTube).
// ============================================================
import { supabase } from "./config.js";
import { estado, avisar, aoAvisar, buscarCampus, buscarEspaco, buscarEvento, ehOrganizador } from "./estado.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarData, formatarPeriodo, formatarHorario,
  normalizarHorarioEnvio, dataHojeLocal, maiorData, descreverEspaco, definirAtributo,
  extrairIdYoutube, badgeModalidade
} from "./utils.js";

const formSessao = document.getElementById("form-sessao");
const sessaoId = document.getElementById("sessao-id");
const eventoSessao = document.getElementById("evento-sessao");
const campusSessao = document.getElementById("campus-sessao");
const dicaCampusSessao = document.getElementById("dica-campus-sessao");
const espacoSessao = document.getElementById("espaco-sessao");
const tituloSessao = document.getElementById("titulo-sessao");
const vagasSessao = document.getElementById("vagas-sessao");
const descricaoSessao = document.getElementById("descricao-sessao");
const filaSessao = document.getElementById("fila-sessao");
const dataSessao = document.getElementById("data-sessao");
const inicioSessao = document.getElementById("inicio-sessao");
const fimSessao = document.getElementById("fim-sessao");
const dicaEventoSessao = document.getElementById("dica-evento-sessao");
const dicaVagasSessao = document.getElementById("dica-vagas-sessao");
const agendaEspaco = document.getElementById("agenda-espaco");
const listaSessoes = document.getElementById("lista-sessoes");
const cancelarSessao = document.getElementById("cancelar-sessao");
const tituloFormSessao = document.getElementById("titulo-form-sessao");
const filtroEventoSessao = document.getElementById("filtro-evento-sessao");
const linkSessao = document.getElementById("link-sessao");
const dicaLinkSessao = document.getElementById("dica-link-sessao");

// Vagas usadas nas transmissões EaD, que não têm limite físico
const VAGAS_EAD_PADRAO = 100000;

// Imagem opcional do card (bucket público "capas" do Supabase Storage)
const BUCKET_CAPAS = "capas";
const TAMANHO_MAX_CAPA = 8 * 1024 * 1024; // arquivo original; é reduzido antes do envio
const capaPreview = document.getElementById("capa-preview");
const capaArquivo = document.getElementById("capa-arquivo");
const capaRemover = document.getElementById("capa-remover");
let capaAtual = null;     // URL salva na sessão em edição
let capaNova = null;      // arquivo escolhido agora
let capaRemovida = false; // o organizador pediu para tirar a imagem

function modalidadeSelecionada() {
  return formSessao.querySelector("input[name='modalidade-sessao']:checked")?.value || "presencial";
}

// Mostra os campos de sala (presencial) ou de transmissão (EaD)
function aplicarModalidadeForm() {
  const ead = modalidadeSelecionada() === "ead";

  formSessao.querySelectorAll(".bloco-presencial").forEach((el) => { el.hidden = ead; });
  formSessao.querySelectorAll(".bloco-ead").forEach((el) => { el.hidden = !ead; });

  campusSessao.required = !ead;
  espacoSessao.required = !ead;
  linkSessao.required = ead;
  vagasSessao.closest(".form-group").hidden = ead;
  vagasSessao.required = !ead;

  if (ead) {
    agendaEspaco.hidden = true;
  } else {
    atualizarAgendaEspaco();
  }
}

function definirModalidadeForm(modalidade) {
  const radio = formSessao.querySelector(`input[name='modalidade-sessao'][value='${modalidade}']`);
  if (radio) radio.checked = true;
  aplicarModalidadeForm();
}

// Data original da sessão em edição (libera datas passadas ao editar)
let dataOriginalSessao = null;
let consultaAgendaAtual = 0;

// ------------------------------------------------------------
// Selects de evento, campus e espaço
// ------------------------------------------------------------
function preencherSelectCampus() {
  const valorAtual = campusSessao.value;
  campusSessao.innerHTML = `<option value="">Selecione um campus</option>`;

  estado.campus.forEach((campus) => {
    const option = document.createElement("option");
    option.value = campus.id;
    option.textContent = campus.nome;
    campusSessao.appendChild(option);
  });

  if (valorAtual && buscarCampus(valorAtual)) campusSessao.value = valorAtual;
  preencherSelectEspacos();
}

// Lista apenas os espaços cadastrados no campus selecionado
function preencherSelectEspacos() {
  const valorAtual = espacoSessao.value;
  const campus = buscarCampus(campusSessao.value);

  dicaCampusSessao.classList.remove("alerta");

  if (!campus) {
    espacoSessao.innerHTML = `<option value="">Selecione primeiro o campus</option>`;
    espacoSessao.disabled = true;
    dicaCampusSessao.textContent = estado.campus.length ? "" : "Nenhum campus cadastrado.";
    atualizarLimiteVagas();
    return;
  }

  const espacosDoCampus = estado.espacos.filter((e) => String(e.campus_id) === String(campus.id));

  if (!espacosDoCampus.length) {
    espacoSessao.innerHTML = `<option value="">Nenhum espaço neste campus</option>`;
    espacoSessao.disabled = true;
    dicaCampusSessao.textContent = "Este campus ainda não possui espaços. Cadastre-os no menu Espaços.";
    dicaCampusSessao.classList.add("alerta");
    atualizarLimiteVagas();
    return;
  }

  espacoSessao.disabled = false;
  espacoSessao.innerHTML = `<option value="">Selecione um espaço (${espacosDoCampus.length} no campus)</option>`;

  espacosDoCampus.forEach((espaco) => {
    const option = document.createElement("option");
    option.value = espaco.id;
    option.textContent = `${descreverEspaco(espaco, false)} — cap. ${espaco.capacidade}`;
    espacoSessao.appendChild(option);
  });

  dicaCampusSessao.textContent = campus.endereco;

  if (valorAtual && espacosDoCampus.some((e) => String(e.id) === valorAtual)) {
    espacoSessao.value = valorAtual;
  }
  atualizarLimiteVagas();
}

function preencherSelectsEventos() {
  const valorForm = eventoSessao.value;
  const valorFiltro = filtroEventoSessao.value;

  eventoSessao.innerHTML = `<option value="">Selecione um evento</option>`;
  filtroEventoSessao.innerHTML = `<option value="">Todos os eventos</option>`;

  estado.eventos.forEach((evento) => {
    const option = document.createElement("option");
    option.value = evento.id;
    option.textContent = `${evento.nome} (${formatarPeriodo(evento.data_inicio, evento.data_fim)})`;
    eventoSessao.appendChild(option);

    const opcaoFiltro = document.createElement("option");
    opcaoFiltro.value = evento.id;
    opcaoFiltro.textContent = evento.nome;
    filtroEventoSessao.appendChild(opcaoFiltro);
  });

  if (valorForm && buscarEvento(valorForm)) eventoSessao.value = valorForm;
  if (valorFiltro && buscarEvento(valorFiltro)) filtroEventoSessao.value = valorFiltro;

  atualizarLimitesSessao();
}

// Limita a data da sessão ao período do evento selecionado
function atualizarLimitesSessao() {
  const hoje = dataHojeLocal();
  const evento = buscarEvento(eventoSessao.value);

  dicaEventoSessao.classList.remove("alerta");

  if (!evento) {
    dicaEventoSessao.textContent = "";
    let min = hoje;
    if (dataOriginalSessao && dataOriginalSessao < min) min = dataOriginalSessao;
    definirAtributo(dataSessao, "min", min);
    definirAtributo(dataSessao, "max", "");
    return;
  }

  let min = maiorData(hoje, evento.data_inicio);
  if (dataOriginalSessao && dataOriginalSessao < min) min = dataOriginalSessao;

  definirAtributo(dataSessao, "min", min);
  definirAtributo(dataSessao, "max", evento.data_fim);

  dicaEventoSessao.textContent = `Período do evento: ${formatarPeriodo(evento.data_inicio, evento.data_fim)}`;
  if (evento.data_fim < hoje && !dataOriginalSessao) {
    dicaEventoSessao.textContent += " — já encerrado.";
    dicaEventoSessao.classList.add("alerta");
  }
}

// Limita as vagas à capacidade do espaço selecionado (RN02)
function atualizarLimiteVagas() {
  const espaco = buscarEspaco(espacoSessao.value);

  if (!espaco) {
    dicaVagasSessao.textContent = "";
    vagasSessao.removeAttribute("max");
    return;
  }

  vagasSessao.max = espaco.capacidade;
  dicaVagasSessao.textContent = `Capacidade do espaço: ${espaco.capacidade} pessoas (limite de vagas).`;

  if (!vagasSessao.value) vagasSessao.value = espaco.capacidade;
}

// ------------------------------------------------------------
// Ocupação do espaço na data (mostra o conflito antes de salvar)
// ------------------------------------------------------------
async function atualizarAgendaEspaco() {
  if (modalidadeSelecionada() === "ead") {
    agendaEspaco.hidden = true;
    return;
  }
  const espaco = buscarEspaco(espacoSessao.value);
  const data = dataSessao.value;

  if (!espaco || !data) {
    agendaEspaco.hidden = true;
    agendaEspaco.innerHTML = "";
    return;
  }

  const consulta = ++consultaAgendaAtual;

  const { data: sessoes, error } = await supabase
    .from("sessoes")
    .select("id, titulo, horario_inicio, horario_fim, eventos ( nome )")
    .eq("espaco_id", espaco.id)
    .eq("data", data)
    .order("horario_inicio", { ascending: true });

  if (consulta !== consultaAgendaAtual) return;

  if (error) {
    agendaEspaco.hidden = false;
    agendaEspaco.innerHTML = `<p class="agenda-titulo">Não foi possível consultar a ocupação do espaço.</p>`;
    return;
  }

  const inicio = inicioSessao.value ? normalizarHorarioEnvio(inicioSessao.value) : null;
  const fim = fimSessao.value ? normalizarHorarioEnvio(fimSessao.value) : null;
  const idEdicao = sessaoId.value;
  const titulo = `Ocupação de ${escaparHtml(descreverEspaco(espaco))} em ${formatarData(data)}`;

  if (!sessoes.length) {
    agendaEspaco.hidden = false;
    agendaEspaco.innerHTML = `
      <p class="agenda-titulo">${titulo}</p>
      <p class="agenda-livre">Espaço livre nesta data.</p>
    `;
    return;
  }

  let temConflito = false;

  const itens = sessoes.map((s) => {
    const ehEdicao = idEdicao && String(s.id) === String(idEdicao);
    const conflita = !ehEdicao && inicio && fim && fim > inicio &&
      s.horario_inicio < fim && s.horario_fim > inicio;
    if (conflita) temConflito = true;

    return `
      <li class="agenda-item ${conflita ? "conflito" : ""} ${ehEdicao ? "edicao" : ""}">
        <strong>${formatarHorario(s.horario_inicio)} – ${formatarHorario(s.horario_fim)}</strong>
        ${escaparHtml(s.titulo)}
        <span class="texto-secundario">(${escaparHtml(s.eventos?.nome)})</span>
        ${ehEdicao ? `<span class="agenda-tag">esta sessão</span>` : ""}
        ${conflita ? `<span class="agenda-tag conflito">conflito</span>` : ""}
      </li>
    `;
  }).join("");

  agendaEspaco.hidden = false;
  agendaEspaco.innerHTML = `
    <p class="agenda-titulo">${titulo}</p>
    <ul class="agenda-lista">${itens}</ul>
    ${temConflito ? `<p class="agenda-alerta">O horário informado conflita com uma sessão já alocada neste espaço.</p>` : ""}
  `;
}

// RN01: verifica sobreposição de horário no mesmo espaço e data.
// Conflito: início_novo < fim_existente E fim_novo > início_existente
async function existeConflito(espacoIdAtual, dataAtual, inicioAtual, fimAtual, idIgnorar = null) {
  let query = supabase
    .from("sessoes")
    .select("id, titulo, horario_inicio, horario_fim, eventos ( nome )")
    .eq("espaco_id", espacoIdAtual)
    .eq("data", dataAtual)
    .lt("horario_inicio", fimAtual)
    .gt("horario_fim", inicioAtual);

  if (idIgnorar) query = query.neq("id", idIgnorar);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// ------------------------------------------------------------
// Listagem
// ------------------------------------------------------------
export async function carregarSessoes() {
  let query = supabase
    .from("sessoes")
    .select(`
      id, titulo, descricao, data, horario_inicio, horario_fim, vagas_totais, permite_fila,
      evento_id, espaco_id, modalidade, link_transmissao,
      eventos ( nome ),
      espacos ( nome, numero_predio, sala, capacidade, campus ( nome ) )
    `)
    .order("data", { ascending: true })
    .order("horario_inicio", { ascending: true });

  const filtro = filtroEventoSessao.value;
  if (filtro) query = query.eq("evento_id", filtro);

  const [{ data, error }, { data: ocupacao }] = await Promise.all([
    query,
    supabase.from("vw_ocupacao_sessoes").select("*")
  ]);

  if (error) {
    console.error(error);
    listaSessoes.innerHTML = `<div class="vazio">Erro ao carregar as sessões.</div>`;
    mostrarMensagem(`Erro ao carregar sessões: ${traduzirErro(error)}`, "erro");
    return;
  }

  if (!data.length) {
    listaSessoes.innerHTML = filtro
      ? `<div class="vazio">Este evento ainda não possui sessões.</div>`
      : `<div class="vazio">Nenhuma sessão agendada.</div>`;
    return;
  }

  const porSessao = new Map((ocupacao || []).map((o) => [o.sessao_id, o]));

  listaSessoes.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>SESSÃO</th>
          <th>DATA</th>
          <th>HORÁRIO</th>
          <th>LOCAL</th>
          <th>INSCRITOS</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${data.map((sessao) => {
          const espaco = sessao.espacos;
          const oc = porSessao.get(sessao.id) || { confirmadas: 0, em_fila: 0 };
          return `
            <tr>
              <td>
                <strong>${escaparHtml(sessao.titulo)}</strong><br>
                <small class="texto-secundario">Evento: ${escaparHtml(sessao.eventos?.nome)}</small>
              </td>
              <td>${formatarData(sessao.data)}</td>
              <td>${formatarHorario(sessao.horario_inicio)} às ${formatarHorario(sessao.horario_fim)}</td>
              <td>
                ${sessao.modalidade === "ead" ? `
                  ${badgeModalidade("ead")}<br>
                  <a href="${escaparHtml(sessao.link_transmissao)}" target="_blank" rel="noopener" class="link-discreto">Transmissão no MackPlay ↗</a>
                ` : `
                  ${badgeModalidade("presencial")}<br>
                  <strong>${escaparHtml(espaco?.campus?.nome || "—")}</strong><br>
                  ${escaparHtml(descreverEspaco(espaco, false))}<br>
                  <small class="texto-secundario">cap. ${escaparHtml(espaco?.capacidade)}</small>
                `}
              </td>
              <td>
                ${sessao.modalidade === "ead"
                  ? `<strong>${oc.confirmadas}</strong><br><small class="texto-secundario">vagas ilimitadas</small>`
                  : `<strong>${oc.confirmadas}/${escaparHtml(sessao.vagas_totais)}</strong><br>
                     <small class="texto-secundario">${sessao.permite_fila ? `fila: ${oc.em_fila}` : "sem fila"}</small>`}
              </td>
              <td class="actions-cell">
                <button class="primary" data-inscritos-sessao="${sessao.id}" data-evento="${sessao.evento_id}">Inscritos</button>
                <button class="small" data-editar-sessao="${sessao.id}">Editar</button>
                <button class="danger" data-excluir-sessao="${sessao.id}">Excluir</button>
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

// ------------------------------------------------------------
// Imagem do card (opcional)
// ------------------------------------------------------------
function mostrarPreviewCapa() {
  const url = capaNova ? URL.createObjectURL(capaNova) : (capaRemovida ? null : capaAtual);
  capaPreview.innerHTML = url
    ? `<img src="${url}" alt="Prévia da imagem do card">`
    : `<span>Sem imagem — o card usa uma capa colorida automática</span>`;
  capaPreview.classList.toggle("com-imagem", Boolean(url));
  capaRemover.hidden = !url;
}

function definirCapa(url) {
  capaAtual = url || null;
  capaNova = null;
  capaRemovida = false;
  capaArquivo.value = "";
  mostrarPreviewCapa();
}

function escolherCapa() {
  const arquivo = capaArquivo.files[0];
  if (!arquivo) return;
  if (!/^image\/(png|jpeg|webp)$/.test(arquivo.type)) {
    mostrarMensagem("Escolha uma imagem JPG, PNG ou WebP.", "erro");
    capaArquivo.value = "";
    return;
  }
  if (arquivo.size > TAMANHO_MAX_CAPA) {
    mostrarMensagem("A imagem é muito grande (máximo 8 MB).", "erro");
    capaArquivo.value = "";
    return;
  }
  capaNova = arquivo;
  capaRemovida = false;
  mostrarPreviewCapa();
}

function removerCapa() {
  capaNova = null;
  capaRemovida = true;
  capaArquivo.value = "";
  mostrarPreviewCapa();
}

// Reduz a imagem para no máximo 1200 px de largura (JPEG), para o catálogo carregar rápido
function reduzirImagem(arquivo) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(arquivo);
    img.onload = () => {
      const escala = Math.min(1, 1200 / img.naturalWidth);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * escala);
      canvas.height = Math.round(img.naturalHeight * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => resolve(blob || arquivo), "image/jpeg", 0.85);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(arquivo);
    };
    img.src = url;
  });
}

function caminhoDaCapa(url) {
  const marca = `/object/public/${BUCKET_CAPAS}/`;
  return url && url.includes(marca) ? decodeURIComponent(url.split(marca)[1].split("?")[0]) : null;
}

// Envia a imagem nova (se houver) e coloca capa_url nos dados da sessão.
// Devolve false se o envio falhar.
async function prepararCapa(dados, editando) {
  if (capaNova) {
    const imagem = await reduzirImagem(capaNova);
    const tipo = imagem.type || capaNova.type;
    const extensao = tipo === "image/png" ? "png" : tipo === "image/webp" ? "webp" : "jpg";
    const caminho = `sessao_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${extensao}`;
    const { error } = await supabase.storage.from(BUCKET_CAPAS).upload(caminho, imagem, { contentType: tipo, upsert: false });
    if (error) {
      mostrarMensagem(`Não foi possível enviar a imagem: ${traduzirErro(error)}`, "erro");
      return false;
    }
    dados.capa_url = supabase.storage.from(BUCKET_CAPAS).getPublicUrl(caminho).data.publicUrl;
  } else if (capaRemovida || !editando) {
    dados.capa_url = null;
  }
  return true;
}

// Apaga do Storage a imagem antiga que foi trocada ou removida
async function limparCapaAntiga(dados) {
  const antiga = caminhoDaCapa(capaAtual);
  if (antiga && "capa_url" in dados && dados.capa_url !== capaAtual) {
    await supabase.storage.from(BUCKET_CAPAS).remove([antiga]);
  }
}

// ------------------------------------------------------------
// Editar, limpar, excluir
// ------------------------------------------------------------
async function editarSessao(id) {
  const { data, error } = await supabase
    .from("sessoes")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    mostrarMensagem(`Erro ao buscar sessão: ${traduzirErro(error)}`, "erro");
    return;
  }

  dataOriginalSessao = data.data;

  sessaoId.value = data.id;
  eventoSessao.value = String(data.evento_id);
  definirModalidadeForm(data.modalidade || "presencial");
  linkSessao.value = data.link_transmissao || "";

  // Seleciona o campus do espaço e depois o próprio espaço
  const espacoDaSessao = buscarEspaco(data.espaco_id);
  campusSessao.value = espacoDaSessao ? String(espacoDaSessao.campus_id) : "";
  preencherSelectEspacos();
  espacoSessao.value = data.espaco_id ? String(data.espaco_id) : "";
  tituloSessao.value = data.titulo || "";
  vagasSessao.value = data.vagas_totais;
  descricaoSessao.value = data.descricao || "";
  filaSessao.checked = data.permite_fila !== false;
  dataSessao.value = data.data;
  inicioSessao.value = formatarHorario(data.horario_inicio);
  fimSessao.value = formatarHorario(data.horario_fim);
  definirCapa(data.capa_url);

  atualizarLimitesSessao();
  atualizarLimiteVagas();
  atualizarAgendaEspaco();

  tituloFormSessao.textContent = "EDITAR SESSÃO";
  cancelarSessao.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// manterEvento: após cadastrar, mantém o evento e o campus selecionados para
// agilizar o cadastro de várias sessões seguidas do mesmo evento
function limparFormSessao(manterEvento = false) {
  const eventoAtual = eventoSessao.value;
  const campusAtual = campusSessao.value;

  formSessao.reset();
  sessaoId.value = "";
  dataOriginalSessao = null;
  filaSessao.checked = true;
  definirCapa(null);
  tituloFormSessao.textContent = "CADASTRAR SESSÃO";
  cancelarSessao.hidden = true;

  if (manterEvento && eventoAtual) eventoSessao.value = eventoAtual;
  if (manterEvento && campusAtual) campusSessao.value = campusAtual;

  aplicarModalidadeForm();
  preencherSelectEspacos();
  atualizarLimitesSessao();
  atualizarLimiteVagas();
  atualizarAgendaEspaco();
}

async function excluirSessao(id) {
  const { data: oc } = await supabase
    .from("vw_ocupacao_sessoes")
    .select("confirmadas, em_fila")
    .eq("sessao_id", id)
    .maybeSingle();

  const ativas = (oc?.confirmadas || 0) + (oc?.em_fila || 0);
  const pergunta = ativas > 0
    ? `Esta sessão tem ${ativas} inscrição(ões) ativa(s). Ao excluí-la, as inscrições também serão removidas. Deseja continuar?`
    : "Deseja realmente excluir esta sessão?";

  if (!confirm(pergunta)) return;

  const { error } = await supabase.from("sessoes").delete().eq("id", id);

  if (error) {
    mostrarMensagem(`Erro ao excluir sessão: ${traduzirErro(error)}`, "erro");
    return;
  }

  mostrarMensagem("Sessão excluída com sucesso.");
  if (sessaoId.value === String(id)) limparFormSessao(true);

  avisar("sessoes-alteradas");
  await atualizarAgendaEspaco();
}

// ------------------------------------------------------------
// Salvar (com todas as validações)
// ------------------------------------------------------------
async function salvarSessao(event) {
  event.preventDefault();

  const evento = buscarEvento(eventoSessao.value);
  const espaco = buscarEspaco(espacoSessao.value);
  const titulo = tituloSessao.value.trim();
  const vagas = Number(vagasSessao.value);
  const data = dataSessao.value;
  const inicio = inicioSessao.value;
  const fim = fimSessao.value;
  const editando = Boolean(sessaoId.value);

  if (!evento) {
    mostrarMensagem("Selecione o evento da sessão.", "erro");
    return;
  }

  if (modalidadeSelecionada() === "ead") {
    await salvarSessaoEad(evento, editando);
    return;
  }

  if (!buscarCampus(campusSessao.value)) {
    mostrarMensagem("Selecione o campus da sessão.", "erro");
    return;
  }

  if (!espaco || String(espaco.campus_id) !== campusSessao.value) {
    mostrarMensagem("Selecione um espaço do campus escolhido.", "erro");
    return;
  }

  if (!titulo) {
    mostrarMensagem("Informe o título da sessão.", "erro");
    return;
  }

  // RN02: vagas positivas e dentro da capacidade do espaço
  if (!Number.isInteger(vagas) || vagas < 1) {
    mostrarMensagem("As vagas devem ser um número inteiro maior que zero.", "erro");
    return;
  }

  if (vagas > espaco.capacidade) {
    mostrarMensagem(
      `As vagas (${vagas}) não podem ultrapassar a capacidade do espaço (${espaco.capacidade} pessoas).`,
      "erro"
    );
    return;
  }

  // RN03: ao editar, as vagas não podem ficar menores que as inscrições confirmadas
  if (editando) {
    const { data: oc } = await supabase
      .from("vw_ocupacao_sessoes")
      .select("confirmadas")
      .eq("sessao_id", sessaoId.value)
      .maybeSingle();

    if (oc && vagas < oc.confirmadas) {
      mostrarMensagem(
        `Esta sessão já tem ${oc.confirmadas} inscrições confirmadas. As vagas não podem ser menores que isso.`,
        "erro"
      );
      return;
    }
  }

  // Novas sessões só podem ser agendadas a partir de hoje
  if (data < dataHojeLocal() && data !== dataOriginalSessao) {
    mostrarMensagem("Não é possível agendar sessões em datas passadas.", "erro");
    return;
  }

  if (data < evento.data_inicio || data > evento.data_fim) {
    mostrarMensagem(
      `A data da sessão precisa estar dentro do período do evento (${formatarPeriodo(evento.data_inicio, evento.data_fim)}).`,
      "erro"
    );
    return;
  }

  if (fim <= inicio) {
    mostrarMensagem("O horário de término deve ser posterior ao horário de início.", "erro");
    return;
  }

  const inicioFormatado = normalizarHorarioEnvio(inicio);
  const fimFormatado = normalizarHorarioEnvio(fim);

  // RN01 — 1ª camada: verificação de conflito no cliente
  try {
    const conflitos = await existeConflito(espaco.id, data, inicioFormatado, fimFormatado, sessaoId.value || null);

    if (conflitos.length > 0) {
      await atualizarAgendaEspaco();
      const c = conflitos[0];
      mostrarMensagem(
        `Conflito de uso: o espaço já está alocado para "${c.titulo}" (${c.eventos?.nome}) das ${formatarHorario(c.horario_inicio)} às ${formatarHorario(c.horario_fim)} nesta data.`,
        "erro"
      );
      return;
    }
  } catch (err) {
    mostrarMensagem(`Erro ao verificar disponibilidade: ${traduzirErro(err)}`, "erro");
    return;
  }

  const dados = {
    evento_id: Number(eventoSessao.value),
    espaco_id: Number(espacoSessao.value),
    modalidade: "presencial",
    link_transmissao: null,
    titulo,
    descricao: descricaoSessao.value.trim() || null,
    data,
    horario_inicio: inicioFormatado,
    horario_fim: fimFormatado,
    vagas_totais: vagas,
    permite_fila: filaSessao.checked
  };

  if (!(await prepararCapa(dados, editando))) return;

  const { error } = editando
    ? await supabase.from("sessoes").update(dados).eq("id", sessaoId.value)
    : await supabase.from("sessoes").insert(dados);

  // RN01 — 2ª camada: o banco recusa conflitos simultâneos (constraint de exclusão)
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    if (error.code === "23P01") await atualizarAgendaEspaco();
    return;
  }

  await limparCapaAntiga(dados);

  mostrarMensagem(editando ? "Sessão atualizada com sucesso." : "Sessão agendada com sucesso.");

  limparFormSessao(true);
  avisar("sessoes-alteradas");
}

// Sessão EaD: transmitida pelo MackPlay no YouTube (sem sala, sem conflito de espaço)
async function salvarSessaoEad(evento, editando) {
  const titulo = tituloSessao.value.trim();
  const link = linkSessao.value.trim();
  const data = dataSessao.value;
  const inicio = inicioSessao.value;
  const fim = fimSessao.value;

  if (!extrairIdYoutube(link)) {
    mostrarMensagem("Informe um link válido do YouTube (vídeo ou live do MackPlay).", "erro");
    linkSessao.focus();
    return;
  }
  if (!titulo) {
    mostrarMensagem("Informe o título da sessão.", "erro");
    return;
  }
  if (data < dataHojeLocal() && data !== dataOriginalSessao) {
    mostrarMensagem("Não é possível agendar sessões em datas passadas.", "erro");
    return;
  }
  if (data < evento.data_inicio || data > evento.data_fim) {
    mostrarMensagem(
      `A data da sessão precisa estar dentro do período do evento (${formatarPeriodo(evento.data_inicio, evento.data_fim)}).`,
      "erro"
    );
    return;
  }
  if (fim <= inicio) {
    mostrarMensagem("O horário de término deve ser posterior ao horário de início.", "erro");
    return;
  }

  const dados = {
    evento_id: evento.id,
    espaco_id: null,
    modalidade: "ead",
    link_transmissao: link,
    titulo,
    descricao: descricaoSessao.value.trim() || null,
    data,
    horario_inicio: normalizarHorarioEnvio(inicio),
    horario_fim: normalizarHorarioEnvio(fim),
    vagas_totais: VAGAS_EAD_PADRAO,
    permite_fila: false
  };

  if (!(await prepararCapa(dados, editando))) return;

  const { error } = editando
    ? await supabase.from("sessoes").update(dados).eq("id", sessaoId.value)
    : await supabase.from("sessoes").insert(dados);

  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return;
  }

  await limparCapaAntiga(dados);
  mostrarMensagem(editando ? "Transmissão EaD atualizada com sucesso." : "Transmissão EaD agendada com sucesso.");
  limparFormSessao(true);
  avisar("sessoes-alteradas");
}

// ------------------------------------------------------------
// Inicialização
// ------------------------------------------------------------
export function inicializarSessoes() {
  formSessao.addEventListener("submit", salvarSessao);
  capaArquivo.addEventListener("change", escolherCapa);
  capaRemover.addEventListener("click", removerCapa);
  mostrarPreviewCapa();
  formSessao.querySelectorAll("input[name='modalidade-sessao']").forEach((radio) => {
    radio.addEventListener("change", aplicarModalidadeForm);
  });
  linkSessao.addEventListener("input", () => {
    const valido = !linkSessao.value.trim() || extrairIdYoutube(linkSessao.value);
    dicaLinkSessao.textContent = valido
      ? "Cole o link do vídeo ou da live do canal MackPlay."
      : "Link do YouTube não reconhecido.";
    dicaLinkSessao.classList.toggle("alerta", !valido);
  });
  cancelarSessao.addEventListener("click", () => limparFormSessao(false));
  document.getElementById("atualizar-sessoes").addEventListener("click", () => carregarSessoes());
  filtroEventoSessao.addEventListener("change", () => carregarSessoes());

  eventoSessao.addEventListener("change", atualizarLimitesSessao);
  campusSessao.addEventListener("change", () => {
    // Ao trocar de campus, a lista de espaços passa a ser a desse campus
    espacoSessao.value = "";
    preencherSelectEspacos();
    atualizarAgendaEspaco();
  });
  espacoSessao.addEventListener("change", () => {
    // Ao trocar de espaço, ajusta as vagas à capacidade do novo espaço
    const espaco = buscarEspaco(espacoSessao.value);
    if (espaco && Number(vagasSessao.value) > espaco.capacidade) vagasSessao.value = espaco.capacidade;
    atualizarLimiteVagas();
    atualizarAgendaEspaco();
  });
  dataSessao.addEventListener("change", atualizarAgendaEspaco);
  inicioSessao.addEventListener("change", atualizarAgendaEspaco);
  fimSessao.addEventListener("change", atualizarAgendaEspaco);

  listaSessoes.addEventListener("click", async (event) => {
    const inscritos = event.target.closest("[data-inscritos-sessao]");
    const editar = event.target.closest("[data-editar-sessao]");
    const excluir = event.target.closest("[data-excluir-sessao]");

    if (inscritos) {
      avisar("abrir-inscricoes-evento", {
        eventoId: inscritos.dataset.evento,
        sessaoId: inscritos.dataset.inscritosSessao
      });
    }
    if (editar) await editarSessao(editar.dataset.editarSessao);
    if (excluir) await excluirSessao(excluir.dataset.excluirSessao);
  });

  // Mantém os selects atualizados quando campus/espaços/eventos mudam
  aoAvisar("campus-carregados", preencherSelectCampus);
  aoAvisar("espacos-carregados", preencherSelectEspacos);
  aoAvisar("eventos-carregados", preencherSelectsEventos);
  aoAvisar("inscricoes-alteradas", () => {
    if (ehOrganizador()) carregarSessoes();
  });

  aoAvisar("evento-criado", ({ eventoId }) => {
    if (!sessaoId.value) {
      eventoSessao.value = String(eventoId);
      atualizarLimitesSessao();
    }
  });

  aoAvisar("evento-excluido", ({ eventoId }) => {
    if (eventoSessao.value === String(eventoId)) limparFormSessao(false);
    if (filtroEventoSessao.value === String(eventoId)) filtroEventoSessao.value = "";
  });

  aoAvisar("abrir-sessoes-evento", ({ eventoId }) => {
    filtroEventoSessao.value = String(eventoId);
    if (!sessaoId.value) {
      eventoSessao.value = String(eventoId);
      atualizarLimitesSessao();
    }
    carregarSessoes();
  });
}
