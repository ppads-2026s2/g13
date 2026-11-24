// ============================================================
// CERTIFICADOS DO ORGANIZADOR (Sprint 4)
// - Alunos: certificados de participação de quem teve presença confirmada
//   (monitor nas presenciais, formulário nas EaD); depois de emitido, o
//   certificado aparece no perfil do aluno
// - Palestrantes de cada sessão e voluntários de cada evento
// - Monitores/voluntários: quem pode registrar presença pelo RA
// - Alunos: correção da modalidade (presencial / EaD), que o aluno não altera
// ============================================================
import { supabase } from "./config.js";
import { estado, aoAvisar } from "./estado.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarData, formatarHorario, formatarDataHora,
  formatarMinutos, normalizarTexto, badgeModalidade
} from "./utils.js";
import { baixarPdf } from "./certificados.js";
import { linkFormularioEad } from "./ead.js";

const formPalestrante = document.getElementById("form-palestrante");
const selectSessao = document.getElementById("palestrante-sessao");
const listaPalestrantes = document.getElementById("lista-palestrantes");
const formVoluntario = document.getElementById("form-voluntario");
const selectEvento = document.getElementById("voluntario-evento");
const inputRaVoluntario = document.getElementById("voluntario-ra");
const inputNomeVoluntario = document.getElementById("voluntario-nome");
const listaVoluntarios = document.getElementById("lista-voluntarios");
const buscaAluno = document.getElementById("busca-aluno");
const certEvento = document.getElementById("cert-alunos-evento");
const certSessao = document.getElementById("cert-alunos-sessao");
const certAcoes = document.getElementById("cert-alunos-acoes");
const listaCertAlunos = document.getElementById("lista-cert-alunos");
const formMonitor = document.getElementById("form-monitor");
const listaMonitores = document.getElementById("lista-monitores");
const listaAlunos = document.getElementById("lista-alunos");

let alunos = [];
let sessoesDoEvento = [];
let presentes = [];
let voluntarioParticipanteId = null;

// ------------------------------------------------------------
// Palestrantes
// ------------------------------------------------------------
async function carregarPalestrantes() {
  const [sessoesRes, palRes, certRes] = await Promise.all([
    supabase.from("sessoes").select("id, titulo, data, horario_inicio, modalidade")
      .order("data", { ascending: false }).order("horario_inicio"),
    supabase.from("palestrantes").select("id, nome, email, sessao_id, sessoes ( titulo, data, horario_inicio )")
      .order("criado_em", { ascending: false }),
    supabase.from("certificados").select("*").in("tipo", ["palestrante", "voluntario"])
  ]);

  if (sessoesRes.error || palRes.error || certRes.error) {
    listaPalestrantes.innerHTML = `<div class="vazio">Erro ao carregar os palestrantes.</div>`;
    return;
  }

  const valor = selectSessao.value;
  selectSessao.innerHTML = `<option value="">Escolha a sessão…</option>` + sessoesRes.data.map((s) => `
    <option value="${s.id}">${formatarData(s.data)} ${formatarHorario(s.horario_inicio)} — ${escaparHtml(s.titulo)}${s.modalidade === "ead" ? " (EaD)" : ""}</option>
  `).join("");
  if (valor) selectSessao.value = valor;

  const certPorPalestrante = new Map(certRes.data.filter((c) => c.tipo === "palestrante").map((c) => [c.palestrante_id, c]));

  listaPalestrantes.innerHTML = palRes.data.length ? `
    <table>
      <thead><tr><th>PALESTRANTE</th><th>SESSÃO</th><th>CERTIFICADO</th><th>AÇÕES</th></tr></thead>
      <tbody>
        ${palRes.data.map((p) => {
          const cert = certPorPalestrante.get(p.id);
          return `
            <tr>
              <td><strong>${escaparHtml(p.nome)}</strong><br><small class="texto-secundario">${escaparHtml(p.email || "")}</small></td>
              <td>${escaparHtml(p.sessoes?.titulo || "—")}<br><small class="texto-secundario">${p.sessoes ? formatarData(p.sessoes.data) : ""}</small></td>
              <td>${cert ? `<span class="situacao-ok">✔ ${escaparHtml(cert.codigo)}</span>` : `<span class="situacao-pendente">Não emitido</span>`}</td>
              <td class="actions-cell">
                <button class="primary" data-cert-palestrante="${p.id}">${cert ? "Baixar PDF" : "Emitir certificado"}</button>
                <button class="danger" data-excluir-palestrante="${p.id}">Excluir</button>
              </td>
            </tr>`;
        }).join("")}
      </tbody>
    </table>` : `<div class="vazio">Nenhum palestrante cadastrado.</div>`;
}

async function adicionarPalestrante(event) {
  event.preventDefault();
  const dados = {
    sessao_id: Number(selectSessao.value),
    nome: document.getElementById("palestrante-nome").value.trim(),
    email: document.getElementById("palestrante-email").value.trim() || null
  };
  if (!dados.sessao_id || !dados.nome) return;
  const { error } = await supabase.from("palestrantes").insert(dados);
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return;
  }
  mostrarMensagem(`Palestrante ${dados.nome} adicionado.`);
  document.getElementById("palestrante-nome").value = "";
  document.getElementById("palestrante-email").value = "";
  await carregarPalestrantes();
}

async function emitirCertificado(funcao, id) {
  const { data, error } = await supabase.rpc(funcao, funcao === "emitir_certificado_palestrante"
    ? { p_palestrante_id: id } : { p_voluntario_id: id });
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return;
  }
  baixarPdf(data);
  mostrarMensagem(`Certificado ${data.codigo} emitido para ${data.nome}.`);
  await Promise.all([carregarPalestrantes(), carregarVoluntarios()]);
}

// ------------------------------------------------------------
// Voluntários
// ------------------------------------------------------------
function preencherEventos() {
  const valor = selectEvento.value;
  selectEvento.innerHTML = `<option value="">Escolha o evento…</option>` + estado.eventos.map((e) => `
    <option value="${e.id}">${escaparHtml(e.nome)}</option>`).join("");
  if (valor) selectEvento.value = valor;
}

async function carregarVoluntarios() {
  const [volRes, certRes] = await Promise.all([
    supabase.from("voluntarios").select("*, eventos ( nome )").order("criado_em", { ascending: false }),
    supabase.from("certificados").select("voluntario_id, codigo").eq("tipo", "voluntario")
  ]);
  if (volRes.error) {
    listaVoluntarios.innerHTML = `<div class="vazio">Erro ao carregar os voluntários.</div>`;
    return;
  }
  const certs = new Map((certRes.data || []).map((c) => [c.voluntario_id, c]));

  listaVoluntarios.innerHTML = volRes.data.length ? `
    <table>
      <thead><tr><th>VOLUNTÁRIO</th><th>EVENTO</th><th>FUNÇÃO</th><th>CARGA</th><th>CERTIFICADO</th><th>AÇÕES</th></tr></thead>
      <tbody>
        ${volRes.data.map((v) => {
          const cert = certs.get(v.id);
          return `
            <tr>
              <td><strong>${escaparHtml(v.nome)}</strong><br><small class="texto-secundario">${v.ra ? `RA ${escaparHtml(v.ra)}` : "sem RA"}</small></td>
              <td>${escaparHtml(v.eventos?.nome || "—")}</td>
              <td>${escaparHtml(v.funcao)}</td>
              <td>${formatarMinutos(Number(v.carga_horas) * 60)}</td>
              <td>${cert ? `<span class="situacao-ok">✔ ${escaparHtml(cert.codigo)}</span>` : `<span class="situacao-pendente">Não emitido</span>`}</td>
              <td class="actions-cell">
                <button class="primary" data-cert-voluntario="${v.id}">${cert ? "Baixar PDF" : "Emitir certificado"}</button>
                <button class="danger" data-excluir-voluntario="${v.id}">Excluir</button>
              </td>
            </tr>`;
        }).join("")}
      </tbody>
    </table>` : `<div class="vazio">Nenhum voluntário cadastrado.</div>`;
}

// Ao digitar o RA, preenche o nome do aluno cadastrado
async function buscarVoluntarioPorRa() {
  const ra = inputRaVoluntario.value.trim();
  voluntarioParticipanteId = null;
  if (!ra) return;
  const { data } = await supabase.from("perfis").select("id, nome").eq("ra", ra).maybeSingle();
  if (data) {
    inputNomeVoluntario.value = data.nome;
    voluntarioParticipanteId = data.id;
  }
}

async function adicionarVoluntario(event) {
  event.preventDefault();
  const dados = {
    evento_id: Number(selectEvento.value),
    participante_id: voluntarioParticipanteId,
    nome: inputNomeVoluntario.value.trim(),
    ra: inputRaVoluntario.value.trim() || null,
    funcao: document.getElementById("voluntario-funcao").value.trim(),
    carga_horas: Number(document.getElementById("voluntario-horas").value)
  };
  if (!dados.evento_id || !dados.nome || !dados.funcao || !(dados.carga_horas > 0)) {
    mostrarMensagem("Preencha evento, nome, função e carga horária.", "erro");
    return;
  }
  const { error } = await supabase.from("voluntarios").insert(dados);
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return;
  }
  mostrarMensagem(`Voluntário(a) ${dados.nome} adicionado(a).`);
  formVoluntario.reset();
  preencherEventos();
  selectEvento.value = String(dados.evento_id);
  voluntarioParticipanteId = null;
  await carregarVoluntarios();
}

async function excluir(tabela, id) {
  if (!confirm("Excluir este cadastro? O certificado já emitido continua válido.")) return;
  const { error } = await supabase.from(tabela).delete().eq("id", id);
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return;
  }
  await Promise.all([carregarPalestrantes(), carregarVoluntarios()]);
}


// ------------------------------------------------------------
// Alunos: certificados de participação
// ------------------------------------------------------------
function preencherEventosCertificados() {
  const valor = certEvento.value;
  certEvento.innerHTML = estado.eventos.length
    ? estado.eventos.map((e) => `<option value="${e.id}">${escaparHtml(e.nome)}</option>`).join("")
    : `<option value="">Nenhum evento</option>`;
  if (valor && estado.eventos.some((e) => String(e.id) === valor)) certEvento.value = valor;
}

async function carregarSessoesCertificados() {
  const eventoId = Number(certEvento.value);
  if (!eventoId) {
    certSessao.innerHTML = "";
    certAcoes.innerHTML = "";
    listaCertAlunos.innerHTML = `<div class="vazio">Cadastre um evento primeiro.</div>`;
    return;
  }

  const { data, error } = await supabase
    .from("sessoes")
    .select("id, titulo, data, horario_inicio, horario_fim, modalidade")
    .eq("evento_id", eventoId)
    .order("data").order("horario_inicio");
  if (error) {
    listaCertAlunos.innerHTML = `<div class="vazio">Erro ao carregar as sessões.</div>`;
    return;
  }

  sessoesDoEvento = data;
  const valor = certSessao.value;
  certSessao.innerHTML = data.length
    ? data.map((s) => `<option value="${s.id}">${formatarData(s.data)} ${formatarHorario(s.horario_inicio)} — ${escaparHtml(s.titulo)}${s.modalidade === "ead" ? " (EaD)" : ""}</option>`).join("")
    : `<option value="">Sem sessões</option>`;
  if (valor && data.some((s) => String(s.id) === valor)) certSessao.value = valor;
  await carregarCertificadosAlunos();
}

function sessaoTerminou(s) {
  return new Date(`${s.data}T${formatarHorario(s.horario_fim)}:00`) <= new Date();
}

async function carregarCertificadosAlunos() {
  const sessao = sessoesDoEvento.find((s) => String(s.id) === certSessao.value);
  if (!sessao) {
    certAcoes.innerHTML = "";
    listaCertAlunos.innerHTML = `<div class="vazio">Escolha uma sessão.</div>`;
    return;
  }

  const { data, error } = await supabase.rpc("presencas_da_sessao", { p_sessao_id: sessao.id });
  if (error) {
    listaCertAlunos.innerHTML = `<div class="vazio">Erro: ${escaparHtml(traduzirErro(error))}</div>`;
    return;
  }
  presentes = data;

  const pendentes = data.filter((p) => !p.certificado_codigo).length;
  const terminou = sessaoTerminou(sessao);
  const ead = sessao.modalidade === "ead";

  certAcoes.innerHTML = `
    ${ead ? `
      <div class="link-formulario">
        <span class="label-text">LINK DO FORMULÁRIO DE PRESENÇA (ENVIE AOS ALUNOS EAD APÓS A PALESTRA)</span>
        <div class="link-formulario-linha">
          <input class="custom-input" id="link-formulario-ead" readonly value="${escaparHtml(linkFormularioEad(sessao.id))}">
          <button type="button" class="btn-outline btn-pequeno" data-copiar-link>Copiar</button>
        </div>
      </div>` : ""}
    <div class="cert-alunos-resumo">
      <span><strong>${data.length}</strong> presença(s) confirmada(s) ${ead ? "pelo formulário" : "pelo monitor"}</span>
      <span><strong>${data.length - pendentes}</strong> certificado(s) emitido(s)</span>
      ${terminou
        ? `<button class="btn-red btn-pequeno" data-emitir-todos ${pendentes ? "" : "disabled"}>Emitir certificados pendentes (${pendentes})</button>`
        : `<small class="texto-secundario">Os certificados podem ser emitidos depois do término da palestra.</small>`}
    </div>`;

  listaCertAlunos.innerHTML = data.length ? `
    <table>
      <thead><tr><th>ALUNO</th><th>RA</th><th>INSCRIÇÃO</th><th>PRESENÇA</th><th>CERTIFICADO</th><th>AÇÕES</th></tr></thead>
      <tbody>
        ${data.map((p) => `
          <tr>
            <td><strong>${escaparHtml(p.nome)}</strong><br><small class="texto-secundario">${escaparHtml(p.email || "")}</small></td>
            <td>${escaparHtml(p.ra || "—")}</td>
            <td>${p.inscrito
              ? `<span class="status-badge status-confirmada">Inscrito</span>`
              : `<span class="status-badge status-sem-inscricao">Sem inscrição</span>`}</td>
            <td>${p.forma === "formulario"
              ? `Formulário EaD${p.comentario ? `<br><small class="texto-secundario">“${escaparHtml(p.comentario)}”</small>` : ""}`
              : `Monitor${p.registrado_por ? ` (${escaparHtml(p.registrado_por)})` : ""}`}
              <br><small class="texto-secundario">${formatarDataHora(p.registrado_em)}</small></td>
            <td>${p.certificado_codigo
              ? `<span class="situacao-ok">✔ ${escaparHtml(p.certificado_codigo)}</span>`
              : `<span class="situacao-pendente">Não emitido</span>`}</td>
            <td class="actions-cell">${p.certificado_codigo
              ? `<button class="btn-outline btn-pequeno" data-baixar-aluno="${escaparHtml(p.certificado_codigo)}">Baixar PDF</button>`
              : terminou ? `<button class="primary" data-emitir-aluno="${p.participante_id}">Emitir certificado</button>` : ""}</td>
          </tr>`).join("")}
      </tbody>
    </table>` : `<div class="vazio">${terminou || !ead
      ? "Nenhuma presença confirmada nesta sessão ainda."
      : "Os alunos EaD confirmam a presença pelo formulário depois do término da palestra."}</div>`;
}

async function emitirCertificadoAluno(participanteId) {
  const sessaoId = Number(certSessao.value);
  const { data, error } = await supabase.rpc("emitir_certificado_aluno", {
    p_sessao_id: sessaoId, p_participante_id: participanteId
  });
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return;
  }
  mostrarMensagem(`Certificado ${data.codigo} emitido para ${data.nome}. Ele já aparece no perfil do aluno.`);
  await carregarCertificadosAlunos();
}

async function emitirTodos() {
  const { data, error } = await supabase.rpc("emitir_certificados_sessao", { p_sessao_id: Number(certSessao.value) });
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return;
  }
  mostrarMensagem(`${data} certificado(s) emitido(s). Os alunos já podem baixar em “Meus certificados”.`);
  await carregarCertificadosAlunos();
}

async function baixarCertificadoAluno(codigo) {
  const { data } = await supabase.from("certificados").select("*").eq("codigo", codigo).maybeSingle();
  if (data) baixarPdf(data);
}

async function copiarLinkFormulario() {
  const campo = document.getElementById("link-formulario-ead");
  try {
    await navigator.clipboard.writeText(campo.value);
    mostrarMensagem("Link do formulário copiado.");
  } catch {
    campo.select();
    mostrarMensagem("Selecione e copie o link (Ctrl+C).", "aviso");
  }
}

// ------------------------------------------------------------
// Monitores / voluntários (registram a presença pelo RA)
// ------------------------------------------------------------
async function carregarMonitores() {
  const { data, error } = await supabase
    .from("perfis")
    .select("id, nome, email, ra")
    .eq("tipo", "monitor")
    .order("nome");
  if (error) {
    listaMonitores.innerHTML = `<div class="vazio">Erro ao carregar os monitores.</div>`;
    return;
  }
  listaMonitores.innerHTML = data.length ? `
    <table>
      <thead><tr><th>MONITOR</th><th>RA</th><th>AÇÕES</th></tr></thead>
      <tbody>
        ${data.map((m) => `
          <tr>
            <td><strong>${escaparHtml(m.nome)}</strong><br><small class="texto-secundario">${escaparHtml(m.email)}</small></td>
            <td>${escaparHtml(m.ra || "—")}</td>
            <td class="actions-cell"><button class="danger" data-remover-monitor="${m.id}" data-nome="${escaparHtml(m.nome)}">Remover acesso</button></td>
          </tr>`).join("")}
      </tbody>
    </table>` : `<div class="vazio">Nenhum monitor cadastrado.</div>`;
}

async function definirTipo(perfilId, tipo, nome) {
  const { error } = await supabase.rpc("definir_tipo_usuario", { p_perfil_id: perfilId, p_tipo: tipo });
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    return false;
  }
  mostrarMensagem(tipo === "monitor"
    ? `${nome} agora é monitor(a). No próximo login, verá a tela de registro de presença.`
    : `${nome} voltou a ser participante.`);
  await Promise.all([carregarMonitores(), carregarAlunos()]);
  return true;
}

async function adicionarMonitor(event) {
  event.preventDefault();
  const campo = document.getElementById("monitor-novo-ra");
  const ra = campo.value.trim();
  if (!ra) return;
  const { data, error } = await supabase.from("perfis").select("id, nome, tipo").eq("ra", ra).maybeSingle();
  if (error || !data) {
    mostrarMensagem(`Nenhuma conta com o RA ${ra}. A pessoa precisa criar a conta no site primeiro.`, "erro");
    return;
  }
  if (data.tipo === "monitor") {
    mostrarMensagem(`${data.nome} já é monitor(a).`, "aviso");
    return;
  }
  if (await definirTipo(data.id, "monitor", data.nome)) campo.value = "";
}

// ------------------------------------------------------------
// Alunos: modalidade
// ------------------------------------------------------------
async function carregarAlunos() {
  const { data, error } = await supabase
    .from("perfis")
    .select("id, nome, email, ra, modalidade")
    .eq("tipo", "participante")
    .order("nome");
  if (error) {
    listaAlunos.innerHTML = `<div class="vazio">Erro ao carregar os alunos.</div>`;
    return;
  }
  alunos = data;
  renderizarAlunos();
}

function renderizarAlunos() {
  const busca = normalizarTexto(buscaAluno.value.trim());
  const filtrados = alunos.filter((a) => !busca || normalizarTexto(`${a.nome} ${a.ra || ""} ${a.email}`).includes(busca)).slice(0, 100);
  listaAlunos.innerHTML = filtrados.length ? `
    <table>
      <thead><tr><th>ALUNO</th><th>RA</th><th>MODALIDADE</th><th>ALTERAR</th></tr></thead>
      <tbody>
        ${filtrados.map((a) => `
          <tr>
            <td><strong>${escaparHtml(a.nome)}</strong><br><small class="texto-secundario">${escaparHtml(a.email)}</small></td>
            <td>${escaparHtml(a.ra || "—")}</td>
            <td>${badgeModalidade(a.modalidade)}</td>
            <td>
              <select class="filter-select" data-modalidade-aluno="${a.id}" aria-label="Modalidade de ${escaparHtml(a.nome)}">
                <option value="presencial" ${a.modalidade === "presencial" ? "selected" : ""}>Presencial</option>
                <option value="ead" ${a.modalidade === "ead" ? "selected" : ""}>EaD</option>
              </select>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>` : `<div class="vazio">Nenhum aluno encontrado.</div>`;
}

async function alterarModalidade(perfilId, modalidade) {
  const { error } = await supabase.rpc("definir_modalidade_aluno", { p_perfil_id: perfilId, p_modalidade: modalidade });
  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    await carregarAlunos();
    return;
  }
  const aluno = alunos.find((a) => a.id === perfilId);
  if (aluno) aluno.modalidade = modalidade;
  renderizarAlunos();
  mostrarMensagem(`${aluno?.nome || "Aluno"} agora é ${modalidade === "ead" ? "EaD" : "presencial"}.`);
}

// ------------------------------------------------------------
// Inicialização
// ------------------------------------------------------------
export function inicializarPessoas() {
  formPalestrante.addEventListener("submit", adicionarPalestrante);
  formVoluntario.addEventListener("submit", adicionarVoluntario);
  inputRaVoluntario.addEventListener("change", buscarVoluntarioPorRa);
  buscaAluno.addEventListener("input", renderizarAlunos);

  document.getElementById("pessoas").addEventListener("click", async (e) => {
    const certPal = e.target.closest("[data-cert-palestrante]");
    const certVol = e.target.closest("[data-cert-voluntario]");
    const exPal = e.target.closest("[data-excluir-palestrante]");
    const exVol = e.target.closest("[data-excluir-voluntario]");
    if (certPal) await emitirCertificado("emitir_certificado_palestrante", Number(certPal.dataset.certPalestrante));
    if (certVol) await emitirCertificado("emitir_certificado_voluntario", Number(certVol.dataset.certVoluntario));
    if (exPal) await excluir("palestrantes", Number(exPal.dataset.excluirPalestrante));
    if (exVol) await excluir("voluntarios", Number(exVol.dataset.excluirVoluntario));
  });
  certEvento.addEventListener("change", carregarSessoesCertificados);
  certSessao.addEventListener("change", carregarCertificadosAlunos);
  formMonitor.addEventListener("submit", adicionarMonitor);
  document.getElementById("pessoas").addEventListener("click", async (e) => {
    const emitirAluno = e.target.closest("[data-emitir-aluno]");
    const todos = e.target.closest("[data-emitir-todos]");
    const baixarAluno = e.target.closest("[data-baixar-aluno]");
    const copiar = e.target.closest("[data-copiar-link]");
    const removerMonitor = e.target.closest("[data-remover-monitor]");
    if (emitirAluno) await emitirCertificadoAluno(emitirAluno.dataset.emitirAluno);
    if (todos) await emitirTodos();
    if (baixarAluno) await baixarCertificadoAluno(baixarAluno.dataset.baixarAluno);
    if (copiar) await copiarLinkFormulario();
    if (removerMonitor && confirm(`Remover o acesso de monitor de ${removerMonitor.dataset.nome}?`)) {
      await definirTipo(removerMonitor.dataset.removerMonitor, "participante", removerMonitor.dataset.nome);
    }
  });
  listaAlunos.addEventListener("change", (e) => {
    const select = e.target.closest("[data-modalidade-aluno]");
    if (select) alterarModalidade(select.dataset.modalidadeAluno, select.value);
  });

  aoAvisar("aba-ativada", ({ aba }) => {
    if (aba !== "pessoas") return;
    preencherEventos();
    preencherEventosCertificados();
    carregarSessoesCertificados();
    carregarMonitores();
    carregarPalestrantes();
    carregarVoluntarios();
    carregarAlunos();
  });
  aoAvisar("eventos-carregados", () => {
    preencherEventos();
    preencherEventosCertificados();
  });
}
