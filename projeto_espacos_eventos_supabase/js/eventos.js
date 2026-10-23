// ============================================================
// EVENTOS — CRUD (organizador)
// O evento (ex.: Semana da FCI) define o período; as sessões ficam em sessoes.js
// ============================================================
import { supabase } from "./config.js";
import { estado, avisar, buscarEvento } from "./estado.js";
import {
  mostrarMensagem, traduzirErro, escaparHtml, formatarData, formatarPeriodo, dataHojeLocal
} from "./utils.js";

const formEvento = document.getElementById("form-evento");
const eventoId = document.getElementById("evento-id");
const nomeEvento = document.getElementById("nome-evento");
const dataInicioEvento = document.getElementById("data-inicio-evento");
const dataFimEvento = document.getElementById("data-fim-evento");
const descricaoEvento = document.getElementById("descricao-evento");
const listaEventos = document.getElementById("lista-eventos");
const cancelarEvento = document.getElementById("cancelar-evento");
const tituloFormEvento = document.getElementById("titulo-form-evento");

// Data mínima do evento: hoje (ou a data original, ao editar um evento antigo)
function configurarDatasEvento(dataExistente = null) {
  const hoje = dataHojeLocal();
  dataInicioEvento.min = dataExistente && dataExistente < hoje ? dataExistente : hoje;
  dataFimEvento.min = dataInicioEvento.value || dataInicioEvento.min;
}

export async function carregarEventos() {
  const { data, error } = await supabase
    .from("eventos")
    .select(`
      id,
      nome,
      descricao,
      data_inicio,
      data_fim,
      sessoes ( id, vagas_totais )
    `)
    .order("data_inicio", { ascending: true })
    .order("nome", { ascending: true });

  if (error) {
    console.error(error);
    listaEventos.innerHTML = `<div class="vazio">Erro ao carregar os eventos.</div>`;
    mostrarMensagem(`Erro ao carregar eventos: ${traduzirErro(error)}`, "erro");
    return;
  }

  estado.eventos = data;
  avisar("eventos-carregados");

  if (!data.length) {
    listaEventos.innerHTML = `<div class="vazio">Nenhum evento cadastrado.</div>`;
    return;
  }

  listaEventos.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>EVENTO</th>
          <th>PERÍODO</th>
          <th>SESSÕES</th>
          <th>VAGAS</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${data.map((evento) => {
          const qtd = evento.sessoes?.length || 0;
          const vagas = (evento.sessoes || []).reduce((soma, s) => soma + (s.vagas_totais || 0), 0);
          return `
            <tr>
              <td>
                <strong>${escaparHtml(evento.nome)}</strong><br>
                <small class="texto-secundario">${escaparHtml(evento.descricao || "")}</small>
              </td>
              <td>${formatarPeriodo(evento.data_inicio, evento.data_fim)}</td>
              <td><span class="badge ${qtd === 0 ? "vazio-badge" : ""}">${qtd}</span></td>
              <td>${qtd ? `${vagas}` : "—"}</td>
              <td class="actions-cell">
                <button class="primary" data-sessoes-evento="${evento.id}">Sessões</button>
                <button class="small" data-inscricoes-evento="${evento.id}">Inscrições</button>
                <button class="small" data-editar-evento="${evento.id}">Editar</button>
                <button class="danger" data-excluir-evento="${evento.id}">Excluir</button>
              </td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
}

async function editarEvento(id) {
  const { data, error } = await supabase
    .from("eventos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    mostrarMensagem(`Erro ao buscar evento: ${traduzirErro(error)}`, "erro");
    return;
  }

  eventoId.value = data.id;
  nomeEvento.value = data.nome;
  dataInicioEvento.value = data.data_inicio;
  dataFimEvento.value = data.data_fim;
  descricaoEvento.value = data.descricao || "";
  configurarDatasEvento(data.data_inicio);

  tituloFormEvento.textContent = "EDITAR EVENTO";
  cancelarEvento.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function limparFormEvento() {
  formEvento.reset();
  eventoId.value = "";
  tituloFormEvento.textContent = "CADASTRAR EVENTO";
  cancelarEvento.hidden = true;
  configurarDatasEvento();
}

async function excluirEvento(id) {
  const evento = buscarEvento(id);
  const qtd = evento?.sessoes?.length || 0;

  const pergunta = qtd > 0
    ? `Este evento possui ${qtd} sessão(ões). Ao excluí-lo, todas as sessões e suas inscrições também serão excluídas. Deseja continuar?`
    : "Deseja realmente excluir este evento?";

  if (!confirm(pergunta)) return;

  // Sessões e inscrições são removidas automaticamente (on delete cascade no banco)
  const { error } = await supabase
    .from("eventos")
    .delete()
    .eq("id", id);

  if (error) {
    mostrarMensagem(`Erro ao excluir evento: ${traduzirErro(error)}`, "erro");
    return;
  }

  mostrarMensagem("Evento excluído com sucesso.");
  limparFormEvento();
  await carregarEventos();
  avisar("evento-excluido", { eventoId: id });
  avisar("sessoes-alteradas");
}

async function salvarEvento(event) {
  event.preventDefault();

  const dados = {
    nome: nomeEvento.value.trim(),
    descricao: descricaoEvento.value.trim() || null,
    data_inicio: dataInicioEvento.value,
    data_fim: dataFimEvento.value
  };

  if (!dados.nome || !dados.data_inicio || !dados.data_fim) {
    mostrarMensagem("Preencha o título e o período do evento.", "erro");
    return;
  }

  if (dados.data_fim < dados.data_inicio) {
    mostrarMensagem("A data de término deve ser igual ou posterior à data de início.", "erro");
    return;
  }

  const editando = Boolean(eventoId.value);

  // Ao editar, não permite que o novo período deixe sessões de fora
  if (editando) {
    const { data: fora, error: foraError } = await supabase
      .from("sessoes")
      .select("id, titulo, data")
      .eq("evento_id", eventoId.value)
      .or(`data.lt.${dados.data_inicio},data.gt.${dados.data_fim}`);

    if (foraError) {
      mostrarMensagem(`Erro ao verificar sessões: ${traduzirErro(foraError)}`, "erro");
      return;
    }

    if (fora.length > 0) {
      mostrarMensagem(
        `O novo período deixa de fora ${fora.length} sessão(ões), por exemplo "${fora[0].titulo}" em ${formatarData(fora[0].data)}. Ajuste ou exclua essas sessões antes.`,
        "erro"
      );
      return;
    }
  }

  let error;
  let novoEvento = null;

  if (editando) {
    ({ error } = await supabase.from("eventos").update(dados).eq("id", eventoId.value));
  } else {
    ({ data: novoEvento, error } = await supabase.from("eventos").insert(dados).select("id").single());
  }

  if (error) {
    mostrarMensagem(`Erro ao salvar evento: ${traduzirErro(error)}`, "erro");
    return;
  }

  mostrarMensagem(
    editando
      ? "Evento atualizado com sucesso."
      : "Evento cadastrado com sucesso. Agora cadastre as sessões dele no menu Sessões."
  );

  limparFormEvento();
  await carregarEventos();

  if (editando) {
    avisar("sessoes-alteradas");
  } else if (novoEvento) {
    avisar("evento-criado", { eventoId: novoEvento.id });
  }
}

export function inicializarEventos() {
  configurarDatasEvento();

  formEvento.addEventListener("submit", salvarEvento);
  cancelarEvento.addEventListener("click", limparFormEvento);
  document.getElementById("atualizar-eventos").addEventListener("click", () => carregarEventos());

  dataInicioEvento.addEventListener("change", () => {
    dataFimEvento.min = dataInicioEvento.value || dataInicioEvento.min;
    if (dataFimEvento.value && dataFimEvento.value < dataInicioEvento.value) {
      dataFimEvento.value = dataInicioEvento.value;
    }
  });

  listaEventos.addEventListener("click", async (event) => {
    const sessoes = event.target.closest("[data-sessoes-evento]");
    const inscricoes = event.target.closest("[data-inscricoes-evento]");
    const editar = event.target.closest("[data-editar-evento]");
    const excluir = event.target.closest("[data-excluir-evento]");

    if (sessoes) avisar("abrir-sessoes-evento", { eventoId: sessoes.dataset.sessoesEvento });
    if (inscricoes) avisar("abrir-inscricoes-evento", { eventoId: inscricoes.dataset.inscricoesEvento });
    if (editar) await editarEvento(editar.dataset.editarEvento);
    if (excluir) await excluirEvento(excluir.dataset.excluirEvento);
  });
}
