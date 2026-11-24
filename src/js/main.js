// ============================================================
// PONTO DE ENTRADA DA APLICAÇÃO
// - Inicializa as telas
// - Controla o menu lateral de acordo com o perfil
//   (participante / organizador / monitor-voluntário)
// - Reage ao login e ao logout
// ============================================================
import { configuracaoValida } from "./config.js";
import { estado, ehOrganizador, ehMonitor, aoAvisar, avisar } from "./estado.js";
import { mostrarMensagem } from "./utils.js";
import { iniciarAutenticacao } from "./auth.js";
import { inicializarCampus, carregarCampus, limparFormCampus } from "./campus.js";
import { inicializarEspacos, carregarEspacos, limparFormEspaco } from "./espacos.js";
import { inicializarEventos, carregarEventos } from "./eventos.js";
import { inicializarSessoes, carregarSessoes } from "./sessoes.js";
import { inicializarCatalogo, carregarCatalogo } from "./catalogo.js";
import { inicializarMinhasInscricoes, carregarMinhasInscricoes } from "./minhas-inscricoes.js";
import { inicializarGestao, carregarGestao, abrirGestao } from "./gestao-inscricoes.js";
// Sprint 4
import { inicializarPresenca } from "./presenca.js";
import { capturarFormularioDaUrl, formularioPendente, inicializarFormularioEad } from "./ead.js";
import { inicializarMateriais } from "./materiais.js";
import { inicializarCertificados, mostrarVerificacao } from "./certificados.js";
import { inicializarPessoas } from "./pessoas.js";
import { inicializarRelatorios } from "./relatorios.js";

const app = document.getElementById("app");
const telaCarregando = document.getElementById("tela-carregando");
const usuarioNome = document.getElementById("usuario-nome");
const usuarioPerfil = document.getElementById("usuario-perfil");
const tituloPagina = document.getElementById("titulo-pagina");

const TITULOS = {
  "catalogo": "CATÁLOGO DE EVENTOS",
  "minhas-inscricoes": "MINHAS INSCRIÇÕES",
  "campus": "GESTÃO DE CAMPUS",
  "espacos": "GESTÃO DE ESPAÇOS",
  "eventos": "GESTÃO DE EVENTOS",
  "sessoes": "GESTÃO DE SESSÕES",
  "gestao-inscricoes": "GESTÃO DE INSCRIÇÕES",
  "meus-certificados": "MEUS CERTIFICADOS",
  "presenca-ead": "CONFIRMAÇÃO DE PRESENÇA — EAD",
  "presenca": "REGISTRO DE PRESENÇA",
  "materiais": "MATERIAIS DAS SESSÕES",
  "pessoas": "CERTIFICADOS",
  "relatorios": "RELATÓRIOS"
};

// Telas abertas por links/botões (não aparecem no menu)
const ABAS_SEM_MENU = ["presenca-ead"];

const sidebar = document.getElementById("sidebar");
const sidebarFundo = document.getElementById("sidebar-fundo");
const telaPequena = window.matchMedia("(max-width: 850px)");

// ------------------------------------------------------------
// Menu lateral
// - Computador: o botão de menu recolhe (só ícones) ou expande (ícones + nomes)
// - Celular: o menu abre por cima da tela e fecha ao escolher uma opção
// ------------------------------------------------------------
function recolherMenu(recolhido) {
  document.body.classList.toggle("menu-recolhido", recolhido);
  try { localStorage.setItem("menu-recolhido", recolhido ? "1" : "0"); } catch { /* sem armazenamento */ }
}

function abrirMenuMobile(aberto) {
  sidebar.classList.toggle("aberta", aberto);
  sidebarFundo.classList.toggle("visivel", aberto);
}

function inicializarMenu() {
  let recolhido = false;
  try { recolhido = localStorage.getItem("menu-recolhido") === "1"; } catch { /* sem armazenamento */ }
  document.body.classList.toggle("menu-recolhido", recolhido);

  document.getElementById("sidebar-toggle").addEventListener("click", () => {
    if (telaPequena.matches) {
      abrirMenuMobile(false);
    } else {
      recolherMenu(!document.body.classList.contains("menu-recolhido"));
    }
  });

  document.getElementById("menu-mobile").addEventListener("click", () => abrirMenuMobile(true));
  sidebarFundo.addEventListener("click", () => abrirMenuMobile(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") abrirMenuMobile(false);
  });
  telaPequena.addEventListener("change", () => abrirMenuMobile(false));
}

// ------------------------------------------------------------
// Perfis e permissões
//   data-perfil="organizador" -> só organizadores
//   data-perfil="monitor"     -> só monitores/voluntários
//   data-perfil="geral"       -> alunos e organizadores (não aparece para o monitor)
// ------------------------------------------------------------
function perfilPodeVer(perfilDoItem) {
  if (perfilDoItem === "organizador") return ehOrganizador();
  if (perfilDoItem === "monitor") return ehMonitor();
  if (perfilDoItem === "geral") return !ehMonitor();
  return true;
}

function abaInicialDoPerfil() {
  if (ehMonitor()) return "presenca";
  if (ehOrganizador()) return "sessoes";
  return "catalogo";
}

// ------------------------------------------------------------
// Telas (cada item do menu abre uma seção)
// ------------------------------------------------------------
function abaPermitida(nomeAba) {
  if (ABAS_SEM_MENU.includes(nomeAba)) return !ehMonitor();
  const botao = document.querySelector(`.nav-item[data-tab="${nomeAba}"]`);
  if (!botao) return false;
  return perfilPodeVer(botao.dataset.perfil);
}

function ativarAba(nomeAba) {
  if (!abaPermitida(nomeAba)) nomeAba = abaInicialDoPerfil();

  document.querySelectorAll(".nav-item").forEach((b) => {
    const ativo = b.dataset.tab === nomeAba;
    b.classList.toggle("active", ativo);
    if (ativo) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
  document.querySelectorAll(".tab-content").forEach((section) => {
    section.classList.toggle("active", section.id === nomeAba);
  });

  tituloPagina.textContent = TITULOS[nomeAba] || "EVENTOS DA FCI";
  try { sessionStorage.setItem("aba-atual", nomeAba); } catch { /* armazenamento indisponível */ }

  abrirMenuMobile(false);
  window.scrollTo({ top: 0, behavior: "instant" });

  // Avisa as telas (cada uma carrega seus dados quando é aberta)
  avisar("aba-ativada", { aba: nomeAba });
}

// Mostra ou esconde os itens do menu conforme o perfil
function aplicarPermissoes() {
  document.querySelectorAll(".sidebar [data-perfil]").forEach((elemento) => {
    const pode = perfilPodeVer(elemento.dataset.perfil);
    elemento.hidden = !pode;
    const secao = elemento.dataset.tab && document.getElementById(elemento.dataset.tab);
    if (secao && !pode) secao.classList.remove("active");
  });

  usuarioNome.textContent = estado.perfil?.nome || "";
  let rotulo = estado.perfil?.modalidade === "ead" ? "Aluno EaD" : "Aluno presencial";
  if (ehOrganizador()) rotulo = "Organizador";
  if (ehMonitor()) rotulo = "Monitor / Voluntário";
  usuarioPerfil.textContent = rotulo;
  usuarioPerfil.classList.toggle("organizador", ehOrganizador());
  usuarioPerfil.classList.toggle("monitor", ehMonitor());
}

// ------------------------------------------------------------
// Login e logout
// ------------------------------------------------------------
async function aoEntrar() {
  aplicarPermissoes();

  telaCarregando.hidden = true;
  app.hidden = false;

  // Veio pelo link do formulário de presença EaD? Abre o formulário.
  const sessaoFormulario = formularioPendente();
  let abaInicial = abaInicialDoPerfil();
  try { abaInicial = sessionStorage.getItem("aba-atual") || abaInicial; } catch { /* sem armazenamento */ }
  if (ABAS_SEM_MENU.includes(abaInicial)) abaInicial = "minhas-inscricoes";

  if (sessaoFormulario && !ehMonitor()) {
    ativarAba("presenca-ead");
    avisar("abrir-formulario-ead", { sessaoId: sessaoFormulario });
  } else {
    ativarAba(abaInicial);
  }

  // O monitor usa só a tela de registro de presença
  if (!ehMonitor()) {
    // Dados usados por alunos e organizadores (campus antes dos espaços, que dependem dele)
    await carregarCampus();
    await Promise.all([carregarEspacos(), carregarEventos()]);
    await Promise.all([carregarCatalogo(), carregarMinhasInscricoes()]);
  }

  // Dados exclusivos do organizador
  if (ehOrganizador()) {
    await Promise.all([carregarSessoes(), carregarGestao()]);
  }

  // Primeiro nome, ignorando títulos como "Prof." ou "Profª"
  const primeiroNome = estado.perfil.nome
    .split(/\s+/)
    .find((parte) => !/^(prof|profª|profa|dr|dra)\.?$/i.test(parte)) || estado.perfil.nome;
  mostrarMensagem(`Bem-vindo(a), ${primeiroNome}!`);
}

function aoSair() {
  app.hidden = true;
  estado.campus = [];
  estado.espacos = [];
  estado.eventos = [];
  limparFormCampus();
  limparFormEspaco();
  try { sessionStorage.removeItem("aba-atual"); } catch { /* sem armazenamento */ }
}

// ------------------------------------------------------------
// Inicialização
// ------------------------------------------------------------
function iniciar() {
  if (!configuracaoValida()) {
    telaCarregando.textContent = "Configure a URL e a chave do Supabase no arquivo js/config.js.";
    return;
  }

  // Página pública de verificação de certificado (não exige login)
  const codigoCertificado = new URLSearchParams(window.location.search).get("certificado");
  if (codigoCertificado) {
    mostrarVerificacao(codigoCertificado);
    return;
  }

  // Link do formulário de presença EaD: guarda a sessão até o aluno entrar
  capturarFormularioDaUrl();

  inicializarCampus();
  inicializarEspacos();
  inicializarEventos();
  inicializarSessoes();
  inicializarCatalogo();
  inicializarMinhasInscricoes();
  inicializarGestao();
  inicializarPresenca();
  inicializarFormularioEad();
  inicializarMateriais();
  inicializarCertificados();
  inicializarPessoas();
  inicializarRelatorios();

  inicializarMenu();
  document.querySelectorAll(".nav-item").forEach((botao) => {
    botao.addEventListener("click", () => ativarAba(botao.dataset.tab));
  });

  // Comunicação entre as telas
  aoAvisar("navegar", ({ aba }) => ativarAba(aba));

  aoAvisar("sessoes-alteradas", async () => {
    await carregarEventos();
    await carregarCatalogo();
    if (ehOrganizador()) await carregarSessoes();
  });

  // Campus ou espaços mudaram: atualiza contagens, listas, selects e o catálogo
  aoAvisar("espacos-alterados", async () => {
    await carregarCampus();
    await carregarEspacos();
    await carregarCatalogo();
    if (ehOrganizador()) await carregarSessoes();
  });

  aoAvisar("abrir-espacos-campus", () => {
    ativarAba("espacos");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  aoAvisar("abrir-sessoes-evento", () => {
    ativarAba("sessoes");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  aoAvisar("abrir-inscricoes-evento", async ({ eventoId, sessaoId }) => {
    ativarAba("gestao-inscricoes");
    await abrirGestao(eventoId, sessaoId || "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  iniciarAutenticacao({ aoEntrar, aoSair });
}

iniciar();
