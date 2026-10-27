// ============================================================
// PONTO DE ENTRADA DA APLICAÇÃO
// - Inicializa as telas
// - Controla o menu lateral de acordo com o perfil (participante / organizador)
// - Reage ao login e ao logout
// ============================================================
import { configuracaoValida } from "./config.js";
import { estado, ehOrganizador, aoAvisar } from "./estado.js";
import { mostrarMensagem } from "./utils.js";
import { iniciarAutenticacao } from "./auth.js";
import { inicializarCampus, carregarCampus, limparFormCampus } from "./campus.js";
import { inicializarEspacos, carregarEspacos, limparFormEspaco } from "./espacos.js";
import { inicializarEventos, carregarEventos } from "./eventos.js";
import { inicializarSessoes, carregarSessoes } from "./sessoes.js";
import { inicializarCatalogo, carregarCatalogo } from "./catalogo.js";
import { inicializarMinhasInscricoes, carregarMinhasInscricoes } from "./minhas-inscricoes.js";
import { inicializarGestao, carregarGestao, abrirGestao } from "./gestao-inscricoes.js";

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
  "gestao-inscricoes": "GESTÃO DE INSCRIÇÕES"
};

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
// Telas (cada item do menu abre uma seção)
// ------------------------------------------------------------
function abaPermitida(nomeAba) {
  const botao = document.querySelector(`.nav-item[data-tab="${nomeAba}"]`);
  if (!botao) return false;
  return botao.dataset.perfil !== "organizador" || ehOrganizador();
}

function ativarAba(nomeAba) {
  if (!abaPermitida(nomeAba)) nomeAba = "catalogo";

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
}

// Mostra ou esconde os itens do menu e as seções exclusivas do organizador
function aplicarPermissoes() {
  const organizador = ehOrganizador();

  document.querySelectorAll(".sidebar [data-perfil='organizador']").forEach((elemento) => {
    elemento.hidden = !organizador;
    const secao = elemento.dataset.tab && document.getElementById(elemento.dataset.tab);
    if (secao && !organizador) secao.classList.remove("active");
  });

  usuarioNome.textContent = estado.perfil?.nome || "";
  usuarioPerfil.textContent = organizador ? "Organizador" : "Participante";
  usuarioPerfil.classList.toggle("organizador", organizador);
}

// ------------------------------------------------------------
// Login e logout
// ------------------------------------------------------------
async function aoEntrar() {
  aplicarPermissoes();

  telaCarregando.hidden = true;
  app.hidden = false;

  let abaInicial = ehOrganizador() ? "sessoes" : "catalogo";
  try { abaInicial = sessionStorage.getItem("aba-atual") || abaInicial; } catch { /* sem armazenamento */ }
  ativarAba(abaInicial);

  // Dados usados por todos os perfis (campus antes dos espaços, que dependem dele)
  await carregarCampus();
  await Promise.all([carregarEspacos(), carregarEventos()]);
  await Promise.all([carregarCatalogo(), carregarMinhasInscricoes()]);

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

  inicializarCampus();
  inicializarEspacos();
  inicializarEventos();
  inicializarSessoes();
  inicializarCatalogo();
  inicializarMinhasInscricoes();
  inicializarGestao();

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
