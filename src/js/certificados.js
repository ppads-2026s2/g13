// ============================================================
// CERTIFICADOS (Sprint 4)
// - O organizador emite os certificados (alunos com presença confirmada,
//   palestrantes e voluntários) — ver pessoas.js
// - Aluno: vê e baixa os próprios certificados em "Meus certificados"
// - PDF com QR Code que abre a página pública de verificação
// - Botão "Adicionar ao LinkedIn" (já preenche nome, instituição, data e link)
// ============================================================
import { supabase } from "./config.js";
import { aoAvisar } from "./estado.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarData, formatarDataComDia,
  formatarHorario, formatarMinutos, sessaoJaComecou
} from "./utils.js";

const listaDisponiveis = document.getElementById("lista-certificados-disponiveis");
const listaMeus = document.getElementById("lista-meus-certificados");

const INSTITUICAO = "Universidade Presbiteriana Mackenzie";
const UNIDADE = "Faculdade de Computação e Informática (FCI)";

export function linkVerificacao(codigo) {
  return `${window.location.origin}${window.location.pathname}?certificado=${encodeURIComponent(codigo)}`;
}

const TIPOS = {
  participante: { titulo: "Certificado de Participação", rotulo: "Participação" },
  palestrante: { titulo: "Certificado de Palestrante", rotulo: "Palestrante" },
  voluntario: { titulo: "Certificado de Voluntário(a)", rotulo: "Voluntariado" }
};

export function linkLinkedIn(cert) {
  const emitido = new Date(cert.emitido_em || Date.now());
  const params = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: `${TIPOS[cert.tipo]?.titulo || "Certificado"} — ${cert.atividade}`,
    organizationName: INSTITUICAO,
    issueYear: String(emitido.getFullYear()),
    issueMonth: String(emitido.getMonth() + 1),
    certUrl: linkVerificacao(cert.codigo),
    certId: cert.codigo
  });
  return `https://www.linkedin.com/profile/add?${params.toString()}`;
}

function textoCertificado(cert) {
  const data = cert.data_atividade ? formatarData(cert.data_atividade) : "";
  const carga = formatarMinutos(cert.carga_minutos);
  const evento = cert.evento_nome ? `, parte do evento “${cert.evento_nome}”` : "";
  if (cert.tipo === "palestrante") {
    return `ministrou a palestra “${cert.atividade}”${evento}, realizada em ${data}, com carga horária de ${carga}.`;
  }
  if (cert.tipo === "voluntario") {
    return `atuou como voluntário(a) na função de ${cert.funcao || "apoio"} no evento “${cert.evento_nome}”, com carga horária de ${carga}.`;
  }
  const modo = cert.modalidade === "ead" ? "na modalidade EaD, pela transmissão do MackPlay" : "presencialmente";
  return `participou da palestra “${cert.atividade}”${evento}, realizada em ${data}, ${modo}, com carga horária de ${carga}.`;
}

// ------------------------------------------------------------
// PDF do certificado (jsPDF, carregado no index.html)
// ------------------------------------------------------------
function desenharQr(doc, texto, x, y, tamanho) {
  if (typeof window.qrcode !== "function") return;
  const qr = window.qrcode(0, "M");
  qr.addData(texto);
  qr.make();
  const n = qr.getModuleCount();
  const celula = tamanho / n;
  doc.setFillColor(0, 0, 0);
  for (let l = 0; l < n; l++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(l, c)) doc.rect(x + c * celula, y + l * celula, celula + 0.02, celula + 0.02, "F");
    }
  }
}

export function baixarPdf(cert) {
  const jsPDF = window.jspdf?.jsPDF;
  if (!jsPDF) {
    mostrarMensagem("Não foi possível gerar o PDF (biblioteca não carregou). Verifique a internet e recarregue a página.", "erro");
    return;
  }

  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const L = 297;
  const vermelho = [227, 29, 35];

  // Moldura
  doc.setDrawColor(...vermelho);
  doc.setLineWidth(1.6);
  doc.rect(10, 10, L - 20, 190);
  doc.setLineWidth(0.3);
  doc.rect(14, 14, L - 28, 182);

  // Marca
  doc.setFillColor(...vermelho);
  doc.circle(L / 2, 34, 9, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("M", L / 2, 38.8, { align: "center" });

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(9);
  doc.text("AUDITÓRIO INTELIGENTE  ·  " + UNIDADE.toUpperCase(), L / 2, 52, { align: "center" });

  doc.setTextColor(20, 20, 20);
  doc.setFontSize(30);
  doc.text("CERTIFICADO", L / 2, 70, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(...vermelho);
  doc.text((TIPOS[cert.tipo]?.rotulo || "").toUpperCase(), L / 2, 79, { align: "center" });

  doc.setTextColor(40, 40, 40);
  doc.setFontSize(13);
  doc.text("Certificamos que", L / 2, 96, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text(cert.nome, L / 2, 108, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.text(doc.splitTextToSize(textoCertificado(cert), 210), L / 2, 120, { align: "center" });

  // Rodapé: emissão e verificação
  const emitido = new Date(cert.emitido_em || Date.now()).toLocaleDateString("pt-BR");
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`São Paulo, ${emitido}`, 30, 172);
  doc.setDrawColor(120, 120, 120);
  doc.line(30, 182, 110, 182);
  doc.text(`${UNIDADE}`, 30, 187);
  doc.text(INSTITUICAO, 30, 192);

  desenharQr(doc, linkVerificacao(cert.codigo), L - 62, 150, 34);
  doc.setFontSize(8);
  doc.text("Confira a autenticidade:", L - 45, 188, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text(cert.codigo, L - 45, 193, { align: "center" });

  doc.save(`certificado-${cert.codigo}.pdf`);
}

// ------------------------------------------------------------
// Cartão de um certificado (usado pelo aluno e pelo organizador)
// ------------------------------------------------------------
export function htmlCertificado(cert) {
  return `
    <article class="certificado-card">
      <span class="certificado-tipo">${escaparHtml(TIPOS[cert.tipo]?.rotulo || cert.tipo)}</span>
      <h3>${escaparHtml(cert.atividade)}</h3>
      <p class="texto-secundario">${escaparHtml(cert.evento_nome || "")}${cert.data_atividade ? ` · ${formatarData(cert.data_atividade)}` : ""} · ${formatarMinutos(cert.carga_minutos)}</p>
      <p class="certificado-codigo">Código: <strong>${escaparHtml(cert.codigo)}</strong></p>
      <div class="certificado-acoes">
        <button class="btn-red btn-pequeno" data-baixar-cert="${escaparHtml(cert.codigo)}">Baixar PDF</button>
        <a class="btn-linkedin btn-pequeno" href="${escaparHtml(linkLinkedIn(cert))}" target="_blank" rel="noopener">in Adicionar ao LinkedIn</a>
        <a class="link-discreto" href="${escaparHtml(linkVerificacao(cert.codigo))}" target="_blank" rel="noopener">Verificar ↗</a>
      </div>
    </article>
  `;
}

// ------------------------------------------------------------
// Aluno: "Meus certificados"
// ------------------------------------------------------------
let meusCertificados = [];

export async function carregarMeusCertificados() {
  const [inscRes, semInscRes, certRes] = await Promise.all([
    supabase.rpc("minhas_inscricoes"),
    supabase.rpc("minhas_presencas_sem_inscricao"),
    supabase.from("certificados").select("*").order("emitido_em", { ascending: false })
  ]);

  const erro = inscRes.error || semInscRes.error || certRes.error;
  if (erro) {
    listaDisponiveis.innerHTML = `<div class="vazio">Erro ao carregar: ${escaparHtml(traduzirErro(erro))}</div>`;
    return;
  }

  meusCertificados = certRes.data;

  // Palestras já encerradas em que o aluno estava inscrito ou teve presença registrada
  const realizadas = [
    ...inscRes.data.filter((i) => i.status === "confirmada"),
    ...semInscRes.data.map((p) => ({ ...p, presenca_confirmada: true, sem_inscricao: true }))
  ].filter((s) => sessaoJaComecou(s.data, s.horario_fim))
    .sort((a, b) => (b.data + b.horario_inicio).localeCompare(a.data + a.horario_inicio));

  if (!realizadas.length) {
    listaDisponiveis.innerHTML = `<div class="vazio">Você ainda não tem palestras realizadas.</div>`;
  } else {
    listaDisponiveis.innerHTML = `
      <table>
        <thead><tr><th>PALESTRA</th><th>DATA</th><th>PRESENÇA</th><th>CERTIFICADO</th></tr></thead>
        <tbody>
          ${realizadas.map((s) => `
            <tr>
              <td><strong>${escaparHtml(s.titulo)}</strong><br><small class="texto-secundario">${escaparHtml(s.evento || "")}${s.sem_inscricao ? " · sem inscrição prévia" : ""}</small></td>
              <td>${formatarDataComDia(s.data)}<br><small class="texto-secundario">${formatarHorario(s.horario_inicio)} às ${formatarHorario(s.horario_fim)}</small></td>
              <td>${s.presenca_confirmada
                ? `<span class="situacao-ok">✔ Confirmada</span>`
                : `<span class="situacao-pendente">Não confirmada</span>`}</td>
              <td>${s.certificado_codigo
                ? `<button class="btn-red btn-pequeno" data-baixar-cert="${escaparHtml(s.certificado_codigo)}">Baixar PDF</button>`
                : s.presenca_confirmada
                  ? `<small class="situacao-andamento">Aguardando emissão pelo organizador</small>`
                  : `<small class="texto-secundario">Exige presença confirmada</small>`}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  listaMeus.innerHTML = meusCertificados.length
    ? meusCertificados.map(htmlCertificado).join("")
    : `<div class="vazio">Nenhum certificado emitido ainda.</div>`;
}

export async function baixarPorCodigo(codigo) {
  let cert = meusCertificados.find((c) => c.codigo === codigo);
  if (!cert) {
    const { data } = await supabase.from("certificados").select("*").eq("codigo", codigo).maybeSingle();
    cert = data;
  }
  if (cert) baixarPdf(cert);
}

// ------------------------------------------------------------
// Página pública de verificação (?certificado=CÓDIGO), sem login
// ------------------------------------------------------------
export async function mostrarVerificacao(codigo) {
  const tela = document.getElementById("tela-verificacao");
  const caixa = document.getElementById("verificacao-conteudo");
  document.getElementById("tela-carregando").hidden = true;
  tela.hidden = false;
  caixa.innerHTML = `<p>Verificando o certificado…</p>`;

  const { data, error } = await supabase.rpc("verificar_certificado", { p_codigo: codigo });

  const voltar = `<a class="btn-outline btn-bloco espaco-topo" href="${window.location.pathname}">Ir para o Auditório Inteligente</a>`;
  if (error || !data) {
    caixa.innerHTML = `
      <div class="resultado-checkin erro">
        <div class="resultado-icone">✕</div>
        <h2>Certificado não encontrado</h2>
        <p>Não existe certificado com o código <strong>${escaparHtml(codigo)}</strong>. Ele pode ter sido digitado errado ou não ser autêntico.</p>
      </div>${voltar}`;
    return;
  }

  caixa.innerHTML = `
    <div class="resultado-checkin ok">
      <div class="resultado-icone">✔</div>
      <h2>Certificado válido</h2>
    </div>
    <dl class="verificacao-dados">
      <div><dt>Nome</dt><dd>${escaparHtml(data.nome)}</dd></div>
      <div><dt>Tipo</dt><dd>${escaparHtml(TIPOS[data.tipo]?.rotulo || data.tipo)}</dd></div>
      <div><dt>Atividade</dt><dd>${escaparHtml(data.atividade)}</dd></div>
      <div><dt>Evento</dt><dd>${escaparHtml(data.evento || "—")}</dd></div>
      <div><dt>Data</dt><dd>${data.data ? formatarData(data.data) : "—"}</dd></div>
      <div><dt>Carga horária</dt><dd>${formatarMinutos(data.carga_minutos)}</dd></div>
      ${data.modalidade ? `<div><dt>Modalidade</dt><dd>${data.modalidade === "ead" ? "EaD (MackPlay)" : "Presencial"}</dd></div>` : ""}
      <div><dt>Código</dt><dd>${escaparHtml(data.codigo)}</dd></div>
    </dl>
    <p class="nota-pequena">Emitido pelo Auditório Inteligente — ${UNIDADE}, ${INSTITUICAO}.</p>
    ${voltar}`;
}

export function inicializarCertificados() {
  document.getElementById("atualizar-certificados").addEventListener("click", carregarMeusCertificados);
  document.getElementById("meus-certificados").addEventListener("click", (e) => {
    const baixarBtn = e.target.closest("[data-baixar-cert]");
    if (baixarBtn) baixarPorCodigo(baixarBtn.dataset.baixarCert);
  });
  aoAvisar("aba-ativada", ({ aba }) => { if (aba === "meus-certificados") carregarMeusCertificados(); });
  aoAvisar("inscricoes-alteradas", () => {
    if (document.getElementById("meus-certificados").classList.contains("active")) carregarMeusCertificados();
  });
}
