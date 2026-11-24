// ============================================================
// AUTENTICAÇÃO E PERFIS (Supabase Auth)
// - Entrar com e-mail e senha
// - Criar conta (todo novo usuário é "participante")
// - Recuperar senha
// - Carregar o perfil (participante ou organizador) e sair
// ============================================================
import { supabase } from "./config.js";
import { estado } from "./estado.js";
import { mostrarMensagem } from "./utils.js";

const telaAutenticacao = document.getElementById("tela-autenticacao");
const authMensagem = document.getElementById("auth-mensagem");
const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");
const loginEmail = document.getElementById("login-email");
const loginSenha = document.getElementById("login-senha");
const cadastroNome = document.getElementById("cadastro-nome");
const cadastroRa = document.getElementById("cadastro-ra");
const cadastroEmail = document.getElementById("cadastro-email");
const cadastroSenha = document.getElementById("cadastro-senha");
const cadastroSenha2 = document.getElementById("cadastro-senha2");
const botaoEsqueci = document.getElementById("esqueci-senha");
const botaoSair = document.getElementById("botao-sair");

let aoEntrarCallback = async () => {};
let aoSairCallback = () => {};
let usuarioAtualId = null;

function avisoAuth(texto, tipo = "erro") {
  mostrarMensagem(texto, tipo, authMensagem);
}

function traduzirErroAuth(error) {
  const msg = error?.message || "";
  if (/Invalid login credentials/i.test(msg)) return "E-mail ou senha inválidos.";
  if (/Email not confirmed/i.test(msg)) return "Confirme seu e-mail (verifique a caixa de entrada) antes de entrar.";
  if (/User already registered|already been registered/i.test(msg)) return "Já existe uma conta com este e-mail.";
  if (/Password should be at least/i.test(msg)) return "A senha precisa ter pelo menos 6 caracteres.";
  if (/rate limit|too many/i.test(msg)) return "Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.";
  if (/invalid.*email|Unable to validate email/i.test(msg)) return "Informe um e-mail válido.";
  if (/Failed to fetch|NetworkError/i.test(msg)) return "Não foi possível conectar ao servidor. Verifique sua conexão.";
  return msg || "Não foi possível concluir a operação.";
}

function alternarAbaAuth(aba) {
  document.querySelectorAll(".auth-aba").forEach((b) => {
    b.classList.toggle("active", b.dataset.auth === aba);
  });
  formLogin.hidden = aba !== "entrar";
  formCadastro.hidden = aba !== "cadastrar";
  authMensagem.hidden = true;
}

function definirCarregando(form, carregando) {
  form.querySelectorAll("button, input").forEach((el) => {
    el.disabled = carregando;
  });
}

// Busca o perfil na tabela perfis. Logo após o cadastro, o perfil pode
// levar alguns instantes para ser criado pelo trigger, então tenta de novo.
async function carregarPerfil(usuario) {
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    const { data, error } = await supabase
      .from("perfis")
      .select("id, nome, email, ra, tipo, modalidade")
      .eq("id", usuario.id)
      .maybeSingle();

    if (error) throw error;
    if (data) return data;
    await new Promise((r) => setTimeout(r, 600));
  }
  throw new Error("Perfil não encontrado. Execute o supabase.sql atualizado no Supabase.");
}

async function tratarSessao(session) {
  const usuario = session?.user || null;

  if (!usuario) {
    if (usuarioAtualId !== null || estado.usuario) {
      usuarioAtualId = null;
      estado.usuario = null;
      estado.perfil = null;
      aoSairCallback();
    }
    mostrarTelaAutenticacao();
    return;
  }

  // Evita recarregar tudo quando o token é apenas renovado
  if (usuario.id === usuarioAtualId) return;
  usuarioAtualId = usuario.id;

  try {
    estado.usuario = usuario;
    estado.perfil = await carregarPerfil(usuario);
    telaAutenticacao.hidden = true;
    await aoEntrarCallback(estado.perfil);
  } catch (err) {
    console.error(err);
    usuarioAtualId = null;
    await supabase.auth.signOut();
    mostrarTelaAutenticacao();
    avisoAuth(`Não foi possível carregar seu perfil: ${err.message}`);
  }
}

function mostrarTelaAutenticacao() {
  document.getElementById("tela-carregando").hidden = true;
  document.getElementById("app").hidden = true;
  telaAutenticacao.hidden = false;
}

export function iniciarAutenticacao({ aoEntrar, aoSair }) {
  aoEntrarCallback = aoEntrar;
  aoSairCallback = aoSair;

  document.querySelectorAll(".auth-aba").forEach((botao) => {
    botao.addEventListener("click", () => alternarAbaAuth(botao.dataset.auth));
  });

  formLogin.addEventListener("submit", async (event) => {
    event.preventDefault();
    definirCarregando(formLogin, true);

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.value.trim(),
      password: loginSenha.value
    });

    definirCarregando(formLogin, false);

    if (error) {
      avisoAuth(traduzirErroAuth(error));
      return;
    }
    loginSenha.value = "";
  });

  formCadastro.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nome = cadastroNome.value.trim();
    const ra = cadastroRa.value.trim();
    const modalidade = formCadastro.querySelector("input[name='cadastro-modalidade']:checked")?.value;
    const email = cadastroEmail.value.trim();
    const senha = cadastroSenha.value;

    if (modalidade !== "presencial" && modalidade !== "ead") {
      avisoAuth("Escolha se você é aluno presencial ou EaD.");
      return;
    }
    if (!nome) {
      avisoAuth("Informe seu nome.");
      return;
    }
    if (ra && !/^\d{5,12}$/.test(ra)) {
      avisoAuth("O RA deve conter apenas números (5 a 12 dígitos).");
      return;
    }
    if (senha.length < 6) {
      avisoAuth("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== cadastroSenha2.value) {
      avisoAuth("As senhas não conferem.");
      return;
    }

    definirCarregando(formCadastro, true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: { nome, ra, modalidade },
        emailRedirectTo: `${window.location.origin}${window.location.pathname}`
      }
    });

    definirCarregando(formCadastro, false);

    if (error) {
      avisoAuth(traduzirErroAuth(error));
      return;
    }

    formCadastro.reset();

    // A conta já nasce com o e-mail confirmado (trigger trg_confirmar_email no banco).
    // Se o Supabase não devolveu uma sessão no cadastro, entra direto com a senha informada.
    if (!data.session) {
      const { error: erroLogin } = await supabase.auth.signInWithPassword({ email, password: senha });

      if (erroLogin) {
        alternarAbaAuth("entrar");
        loginEmail.value = email;
        avisoAuth(
          /Email not confirmed/i.test(erroLogin.message)
            ? "Conta criada, mas o banco ainda exige confirmação de e-mail. Execute o supabase.sql atualizado no Supabase e tente entrar."
            : `Conta criada! Entre com seu e-mail e senha. (${traduzirErroAuth(erroLogin)})`,
          "aviso"
        );
      }
    }
  });

  botaoEsqueci.addEventListener("click", async () => {
    const email = loginEmail.value.trim();
    if (!email) {
      avisoAuth("Digite seu e-mail no campo acima e clique novamente em \"Esqueci minha senha\".");
      loginEmail.focus();
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${window.location.pathname}`
    });

    if (error) {
      avisoAuth(traduzirErroAuth(error));
      return;
    }
    avisoAuth("Se existir uma conta com este e-mail, você receberá um link para redefinir a senha.", "sucesso");
  });

  botaoSair.addEventListener("click", async () => {
    await supabase.auth.signOut();
  });

  supabase.auth.onAuthStateChange((evento, session) => {
    if (evento === "PASSWORD_RECOVERY") {
      setTimeout(() => redefinirSenha(), 0);
      return;
    }
    // Executa fora do callback para não bloquear o cliente do Supabase
    setTimeout(() => tratarSessao(session), 0);
  });
}

// Chamado quando o usuário abre o link de recuperação de senha recebido por e-mail
async function redefinirSenha() {
  const novaSenha = prompt("Digite sua nova senha (mínimo 6 caracteres):");
  if (!novaSenha) return;
  if (novaSenha.length < 6) {
    alert("A senha precisa ter pelo menos 6 caracteres.");
    return;
  }
  const { error } = await supabase.auth.updateUser({ password: novaSenha });
  if (error) {
    alert(traduzirErroAuth(error));
  } else {
    alert("Senha alterada com sucesso.");
  }
}
