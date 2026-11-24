// ============================================================
// MATERIAIS (Sprint 4) — slides, fotos e links de cada sessão
// - Organizador publica (arquivos vão para o Supabase Storage, bucket "materiais")
// - Slides ficam bloqueados até a presença do aluno ser confirmada (monitor ou formulário EaD)
// - Fotos ficam visíveis para todos e servem de evidência do evento
// ============================================================
import { supabase } from "./config.js";
import { aoAvisar } from "./estado.js";
import { mostrarMensagem, traduzirErro, escaparHtml, formatarData, formatarHorario } from "./utils.js";
import { abrirModal } from "./modal.js";

const BUCKET = "materiais";

const formMaterial = document.getElementById("form-material");
const selectSessao = document.getElementById("material-sessao");
const selectTipo = document.getElementById("material-tipo");
const inputTitulo = document.getElementById("material-titulo");
const inputArquivo = document.getElementById("material-arquivo");
const inputUrl = document.getElementById("material-url");
const grupoArquivo = document.getElementById("material-arquivo-grupo");
const grupoUrl = document.getElementById("material-url-grupo");
const exigePresenca = document.getElementById("material-exige-presenca");
const lista = document.getElementById("lista-materiais");

const ICONES = { slide: "📑", foto: "📷", link: "🔗" };

// Link temporário (1 hora) para arquivos do Storage, ou o link externo
async function enderecoDoMaterial(m) {
  if (m.url) return m.url;
  if (!m.caminho) return null;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(m.caminho, 3600);
  return error ? null : data.signedUrl;
}

async function htmlMateriais(materiais, { comExcluir = false } = {}) {
  if (!materiais.length) return `<div class="vazio">Nenhum material publicado nesta sessão.</div>`;

  const comEndereco = await Promise.all(materiais.map(async (m) => ({
    ...m, endereco: m.liberado ? await enderecoDoMaterial(m) : null
  })));

  const fotos = comEndereco.filter((m) => m.tipo === "foto");
  const outros = comEndereco.filter((m) => m.tipo !== "foto");

  return `
    ${outros.length ? `
      <ul class="lista-materiais">
        ${outros.map((m) => `
          <li class="${m.liberado ? "" : "bloqueado"}">
            <span class="material-icone">${m.liberado ? ICONES[m.tipo] : "🔒"}</span>
            <div class="material-texto">
              <strong>${escaparHtml(m.titulo)}</strong>
              <small>${m.liberado
                ? (m.exige_presenca ? "Liberado para quem teve presença confirmada" : "Liberado para todos")
                : "Liberado depois que sua presença for confirmada"}</small>
            </div>
            ${m.endereco ? `<a class="btn-outline btn-pequeno" href="${escaparHtml(m.endereco)}" target="_blank" rel="noopener">Abrir</a>` : ""}
            ${comExcluir ? `<button class="danger" data-excluir-material="${m.id}" data-caminho="${escaparHtml(m.caminho || "")}">Excluir</button>` : ""}
          </li>
        `).join("")}
      </ul>` : ""}
    ${fotos.length ? `
      <h3 class="subtitulo-materiais">Fotos do evento</h3>
      <div class="galeria-fotos">
        ${fotos.map((m) => `
          <figure>
            ${m.endereco
              ? `<a href="${escaparHtml(m.endereco)}" target="_blank" rel="noopener"><img src="${escaparHtml(m.endereco)}" alt="${escaparHtml(m.titulo)}" loading="lazy"></a>`
              : `<div class="foto-bloqueada">🔒</div>`}
            <figcaption>${escaparHtml(m.titulo)}
              ${comExcluir ? `<button class="danger" data-excluir-material="${m.id}" data-caminho="${escaparHtml(m.caminho || "")}">Excluir</button>` : ""}
            </figcaption>
          </figure>
        `).join("")}
      </div>` : ""}
  `;
}

// ------------------------------------------------------------
// Participante: janela com os materiais de uma sessão
// ------------------------------------------------------------
export async function abrirMateriais(sessaoId, tituloSessao) {
  const { data, error } = await supabase.rpc("materiais_da_sessao", { p_sessao_id: Number(sessaoId) });
  if (error) {
    mostrarMensagem(`Erro ao carregar os materiais: ${traduzirErro(error)}`, "erro");
    return;
  }
  abrirModal(`
    <h2>Materiais</h2>
    <p class="texto-secundario">${escaparHtml(tituloSessao)}</p>
    ${await htmlMateriais(data)}
  `);
}

// ------------------------------------------------------------
// Organizador
// ------------------------------------------------------------
async function carregarSessoesMateriais() {
  const { data, error } = await supabase
    .from("sessoes")
    .select("id, titulo, data, horario_inicio, modalidade")
    .order("data", { ascending: false })
    .order("horario_inicio", { ascending: true });

  if (error) return;
  const valor = selectSessao.value;
  selectSessao.innerHTML = `<option value="">Escolha a sessão…</option>` + data.map((s) => `
    <option value="${s.id}">${formatarData(s.data)} ${formatarHorario(s.horario_inicio)} — ${escaparHtml(s.titulo)}${s.modalidade === "ead" ? " (EaD)" : ""}</option>
  `).join("");
  if (valor && data.some((s) => String(s.id) === valor)) selectSessao.value = valor;
  await carregarLista();
}

async function carregarLista() {
  if (!selectSessao.value) {
    lista.innerHTML = `<div class="vazio">Escolha uma sessão para ver e publicar os materiais.</div>`;
    return;
  }
  const { data, error } = await supabase.rpc("materiais_da_sessao", { p_sessao_id: Number(selectSessao.value) });
  if (error) {
    lista.innerHTML = `<div class="vazio">Erro ao carregar os materiais.</div>`;
    return;
  }
  lista.innerHTML = await htmlMateriais(data, { comExcluir: true });
}

function ajustarTipo() {
  const tipo = selectTipo.value;
  grupoArquivo.hidden = tipo === "link";
  grupoUrl.hidden = tipo !== "link";
  inputArquivo.accept = tipo === "foto" ? "image/*" : ".pdf,.ppt,.pptx,.key,.zip,image/*";
  // Fotos são públicas (evidência do evento); slides e links ficam para quem participou
  exigePresenca.checked = tipo !== "foto";
}

function nomeSeguro(nome) {
  return nome.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w.-]+/g, "_").slice(-80);
}

async function publicar(event) {
  event.preventDefault();
  const sessaoId = Number(selectSessao.value);
  const tipo = selectTipo.value;
  const titulo = inputTitulo.value.trim();
  if (!sessaoId || !titulo) {
    mostrarMensagem("Escolha a sessão e informe o título.", "erro");
    return;
  }

  const material = { sessao_id: sessaoId, tipo, titulo, exige_presenca: exigePresenca.checked };

  if (tipo === "link") {
    if (!/^https?:\/\//i.test(inputUrl.value.trim())) {
      mostrarMensagem("Informe um link começando com http:// ou https://.", "erro");
      return;
    }
    material.url = inputUrl.value.trim();
  } else {
    const arquivo = inputArquivo.files[0];
    if (!arquivo) {
      mostrarMensagem("Escolha o arquivo.", "erro");
      return;
    }
    if (arquivo.size > 20 * 1024 * 1024) {
      mostrarMensagem("O arquivo pode ter no máximo 20 MB.", "erro");
      return;
    }
    const caminho = `sessao_${sessaoId}/${Date.now()}_${nomeSeguro(arquivo.name)}`;
    const botao = formMaterial.querySelector("button[type=submit]");
    botao.disabled = true;
    botao.textContent = "ENVIANDO…";
    const { error } = await supabase.storage.from(BUCKET).upload(caminho, arquivo, { contentType: arquivo.type || undefined });
    botao.disabled = false;
    botao.textContent = "PUBLICAR";
    if (error) {
      mostrarMensagem(`Erro ao enviar o arquivo: ${traduzirErro(error)}`, "erro");
      return;
    }
    material.caminho = caminho;
  }

  const { error } = await supabase.from("materiais").insert(material);
  if (error) {
    mostrarMensagem(`Erro ao publicar: ${traduzirErro(error)}`, "erro");
    return;
  }

  mostrarMensagem(`“${titulo}” publicado.`);
  inputTitulo.value = "";
  inputArquivo.value = "";
  inputUrl.value = "";
  await carregarLista();
}

async function excluir(id, caminho) {
  if (!confirm("Excluir este material?")) return;
  if (caminho) await supabase.storage.from(BUCKET).remove([caminho]);
  const { error } = await supabase.from("materiais").delete().eq("id", id);
  if (error) {
    mostrarMensagem(`Erro ao excluir: ${traduzirErro(error)}`, "erro");
    return;
  }
  mostrarMensagem("Material excluído.");
  await carregarLista();
}

export function inicializarMateriais() {
  formMaterial.addEventListener("submit", publicar);
  selectTipo.addEventListener("change", ajustarTipo);
  selectSessao.addEventListener("change", carregarLista);
  lista.addEventListener("click", (e) => {
    const botao = e.target.closest("[data-excluir-material]");
    if (botao) excluir(Number(botao.dataset.excluirMaterial), botao.dataset.caminho);
  });
  ajustarTipo();

  aoAvisar("aba-ativada", ({ aba }) => { if (aba === "materiais") carregarSessoesMateriais(); });
}
