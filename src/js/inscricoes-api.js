// ============================================================
// OPERAÇÕES DE INSCRIÇÃO (usadas pelo catálogo, por "Minhas inscrições"
// e pelo gerenciamento do organizador).
// As regras (vagas, duplicidade, fila, promoção) são aplicadas no banco,
// nas funções inscrever_sessao e cancelar_inscricao.
// ============================================================
import { supabase } from "./config.js";
import { avisar } from "./estado.js";
import { mostrarMensagem, traduzirErro } from "./utils.js";

export async function inscreverEmSessao(sessaoId, tituloSessao = "a sessão") {
  const { data, error } = await supabase.rpc("inscrever_sessao", { p_sessao_id: Number(sessaoId) });

  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    avisar("inscricoes-alteradas");
    return null;
  }

  if (data?.status === "confirmada") {
    mostrarMensagem(`Inscrição confirmada em "${tituloSessao}".`);
  } else if (data?.status === "fila") {
    mostrarMensagem(
      `"${tituloSessao}" está lotada. Você entrou na fila de espera na posição ${data.posicao}º e será confirmado automaticamente se uma vaga for liberada.`,
      "aviso"
    );
  }

  avisar("inscricoes-alteradas");
  return data;
}

export async function cancelarInscricao(inscricaoId, { tituloSessao = "esta sessão", pelaOrganizacao = false } = {}) {
  const pergunta = pelaOrganizacao
    ? `Cancelar esta inscrição em "${tituloSessao}"? Se houver fila de espera, o próximo participante será confirmado.`
    : `Deseja cancelar sua inscrição em "${tituloSessao}"? A vaga será liberada para outro participante.`;

  if (!confirm(pergunta)) return null;

  const { data, error } = await supabase.rpc("cancelar_inscricao", { p_inscricao_id: Number(inscricaoId) });

  if (error) {
    mostrarMensagem(traduzirErro(error), "erro");
    avisar("inscricoes-alteradas");
    return null;
  }

  let texto = data?.status_anterior === "fila"
    ? "Você saiu da fila de espera."
    : "Inscrição cancelada.";

  if (pelaOrganizacao) texto = "Inscrição cancelada pela organização.";
  if (data?.promovidos > 0) texto += " O primeiro da fila de espera foi confirmado automaticamente.";

  mostrarMensagem(texto);
  avisar("inscricoes-alteradas");
  return data;
}
