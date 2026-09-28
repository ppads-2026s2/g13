import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// ============================================================
// 1. CONFIGURAÇÕES DO SUPABASE
// ============================================================
const SUPABASE_URL = "https://euywtotjyvclkegmcaew.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_SXMELnx_EMbk30nztxY6AA_zETK_VlE";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos da Interface
const mensagem = document.getElementById("mensagem");

const formEspaco = document.getElementById("form-espaco");
const espacoId = document.getElementById("espaco-id");
const endereco = document.getElementById("endereco");
const numeroPredio = document.getElementById("numero-predio");
const sala = document.getElementById("sala");
const capacidade = document.getElementById("capacidade");
const listaEspacos = document.getElementById("lista-espacos");
const cancelarEspaco = document.getElementById("cancelar-espaco");
const tituloFormEspaco = document.getElementById("titulo-form-espaco");

const formEvento = document.getElementById("form-evento");
const eventoId = document.getElementById("evento-id");
const nomeEvento = document.getElementById("nome-evento");
const descricaoEvento = document.getElementById("descricao-evento");
const dataEvento = document.getElementById("data-evento");
const inicioEvento = document.getElementById("inicio-evento");
const fimEvento = document.getElementById("fim-evento");
const espacoEvento = document.getElementById("espaco-evento");
const listaEventos = document.getElementById("lista-eventos");
const cancelarEvento = document.getElementById("cancelar-evento");
const tituloFormEvento = document.getElementById("titulo-form-evento");

// Notificações e utilitários
let timeoutMensagem;
function mostrarMensagem(texto, tipo = "sucesso") {
  clearTimeout(timeoutMensagem);
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
  mensagem.hidden = false;

  timeoutMensagem = setTimeout(() => {
    mensagem.hidden = true;
  }, 5000);
}

function escaparHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatarData(data) {
  if (!data) return "";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarHorario(hora) {
  return hora ? hora.substring(0, 5) : "";
}

// Garante formato HH:mm:ss para comunicação com o PostgreSQL
function normalizarHorarioEnvio(hora) {
  if (!hora) return "";
  return hora.length === 5 ? `${hora}:00` : hora;
}

function verificarConfiguracao() {
  if (
    SUPABASE_URL.includes("COLE_AQUI") ||
    SUPABASE_ANON_KEY.includes("COLE_AQUI")
  ) {
    mostrarMensagem(
      "Configure a URL e a chave anon do Supabase no arquivo app.js antes de usar o sistema.",
      "erro"
    );
    return false;
  }
  return true;
}

// Bloqueia datas anteriores ao dia atual no seletor de data
function configurarDataMinima() {
  if (dataEvento) {
    const hoje = new Date().toISOString().split("T")[0];
    dataEvento.min = hoje;
  }
}

// ============================================================
// 2. ESPAÇOS FÍSICOS — CRUD
// ============================================================

async function carregarEspacos() {
  const { data, error } = await supabase
    .from("espacos")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error(error);
    listaEspacos.innerHTML = `<div class="vazio">Erro ao carregar os espaços.</div>`;
    mostrarMensagem(`Erro ao carregar espaços: ${error.message}`, "erro");
    return;
  }

  if (!data.length) {
    listaEspacos.innerHTML = `<div class="vazio">Nenhum espaço cadastrado.</div>`;
    preencherSelectEspacos([]);
    return;
  }

  listaEspacos.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>ENDEREÇO</th>
          <th>PRÉDIO</th>
          <th>SALA</th>
          <th>CAPACIDADE</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${data.map((espaco) => `
          <tr>
            <td>${escaparHtml(espaco.endereco)}</td>
            <td>${escaparHtml(espaco.numero_predio)}</td>
            <td>${escaparHtml(espaco.sala)}</td>
            <td>${escaparHtml(espaco.capacidade)} pessoas</td>
            <td class="actions-cell">
              <button class="small" data-editar-espaco="${espaco.id}">Editar</button>
              <button class="danger" data-excluir-espaco="${espaco.id}">Excluir</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;

  preencherSelectEspacos(data);
}

function preencherSelectEspacos(espacos) {
  const valorAtual = espacoEvento.value;
  espacoEvento.innerHTML = `<option value="">Selecione um espaço</option>`;

  espacos.forEach((espaco) => {
    const option = document.createElement("option");
    option.value = espaco.id;
    option.textContent =
      `Prédio ${espaco.numero_predio} — Sala ${espaco.sala} (cap. ${espaco.capacidade})`;
    espacoEvento.appendChild(option);
  });

  if (valorAtual) {
    espacoEvento.value = valorAtual;
  }
}

async function editarEspaco(id) {
  const { data, error } = await supabase
    .from("espacos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    mostrarMensagem(`Erro ao buscar espaço: ${error.message}`, "erro");
    return;
  }

  espacoId.value = data.id;
  endereco.value = data.endereco;
  numeroPredio.value = data.numero_predio;
  sala.value = data.sala;
  capacidade.value = data.capacidade;

  tituloFormEspaco.textContent = "EDITAR ESPAÇO";
  cancelarEspaco.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function limparFormEspaco() {
  formEspaco.reset();
  espacoId.value = "";
  tituloFormEspaco.textContent = "CADASTRAR ESPAÇO";
  cancelarEspaco.hidden = true;
}

async function excluirEspaco(id) {
  const { count, error: countError } = await supabase
    .from("eventos")
    .select("id", { count: "exact", head: true })
    .eq("espaco_id", id);

  if (countError) {
    mostrarMensagem(`Erro ao verificar eventos: ${countError.message}`, "erro");
    return;
  }

  if (count > 0) {
    mostrarMensagem(
      "Este espaço possui sessões/eventos vinculados e não pode ser excluído.",
      "erro"
    );
    return;
  }

  if (!confirm("Deseja realmente excluir este espaço?")) return;

  const { error } = await supabase
    .from("espacos")
    .delete()
    .eq("id", id);

  if (error) {
    mostrarMensagem(`Erro ao excluir espaço: ${error.message}`, "erro");
    return;
  }

  mostrarMensagem("Espaço excluído com sucesso.");
  limparFormEspaco();
  await carregarEspacos();
}

formEspaco.addEventListener("submit", async (event) => {
  event.preventDefault();

  const dados = {
    endereco: endereco.value.trim(),
    numero_predio: numeroPredio.value.trim(),
    sala: sala.value.trim(),
    capacidade: Number(capacidade.value)
  };

  if (dados.capacidade < 1) {
    mostrarMensagem("A capacidade máxima deve ser maior que zero.", "erro");
    return;
  }

  let error;

  if (espacoId.value) {
    ({ error } = await supabase
      .from("espacos")
      .update(dados)
      .eq("id", espacoId.value));
  } else {
    ({ error } = await supabase
      .from("espacos")
      .insert(dados));
  }

  if (error) {
    mostrarMensagem(`Erro ao salvar espaço: ${error.message}`, "erro");
    return;
  }

  mostrarMensagem(
    espacoId.value ? "Espaço atualizado com sucesso." : "Espaço cadastrado com sucesso."
  );

  limparFormEspaco();
  await carregarEspacos();
});

cancelarEspaco.addEventListener("click", limparFormEspaco);

listaEspacos.addEventListener("click", async (event) => {
  const editar = event.target.closest("[data-editar-espaco]");
  const excluir = event.target.closest("[data-excluir-espaco]");

  if (editar) await editarEspaco(editar.dataset.editarEspaco);
  if (excluir) await excluirEspaco(excluir.dataset.excluirEspaco);
});

// ============================================================
// 3. EVENTOS / SESSÕES — CRUD E VALIDAÇÃO DE CONFLITO
// ============================================================

async function carregarEventos() {
  const { data, error } = await supabase
    .from("eventos")
    .select(`
      id,
      nome,
      descricao,
      data,
      horario_inicio,
      horario_fim,
      espaco_id,
      espacos (
        endereco,
        numero_predio,
        sala,
        capacidade
      )
    `)
    .order("data", { ascending: true })
    .order("horario_inicio", { ascending: true });

  if (error) {
    console.error(error);
    listaEventos.innerHTML = `<div class="vazio">Erro ao carregar as sessões/eventos.</div>`;
    mostrarMensagem(`Erro ao carregar eventos: ${error.message}`, "erro");
    return;
  }

  if (!data.length) {
    listaEventos.innerHTML = `<div class="vazio">Nenhum evento agendado.</div>`;
    return;
  }

  listaEventos.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>EVENTO / SESSÃO</th>
          <th>DATA</th>
          <th>HORÁRIO</th>
          <th>ESPAÇO</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${data.map((evento) => {
          const espaco = evento.espacos;
          return `
            <tr>
              <td>
                <strong>${escaparHtml(evento.nome)}</strong><br>
                <small style="color: #666;">${escaparHtml(evento.descricao || "")}</small>
              </td>
              <td>${formatarData(evento.data)}</td>
              <td>${formatarHorario(evento.horario_inicio)} às ${formatarHorario(evento.horario_fim)}</td>
              <td>
                Prédio ${escaparHtml(espaco?.numero_predio)} — Sala${escaparHtml(espaco?.sala)}<br>
                <small style="color: #666;">${escaparHtml(espaco?.endereco)} (cap.:${escaparHtml(espaco?.capacidade)})</small>
              </td>
              <td class="actions-cell">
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

// Verifica no frontend se há sobreposição de horário no mesmo espaço e data
async function existeConflito(espacoIdAtual, dataAtual, inicioAtual, fimAtual, idIgnorar = null) {
  let query = supabase
    .from("eventos")
    .select("id, nome, horario_inicio, horario_fim")
    .eq("espaco_id", espacoIdAtual)
    .eq("data", dataAtual)
    .lt("horario_inicio", fimAtual)
    .gt("horario_fim", inicioAtual);

  if (idIgnorar) {
    query = query.neq("id", idIgnorar);
  }

  const { data, error } = await query;
  if (error) throw error;

  return data;
}

async function editarEvento(id) {
  const { data, error } = await supabase
    .from("eventos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    mostrarMensagem(`Erro ao buscar evento: ${error.message}`, "erro");
    return;
  }

  eventoId.value = data.id;
  nomeEvento.value = data.nome;
  descricaoEvento.value = data.descricao || "";
  dataEvento.value = data.data;
  inicioEvento.value = formatarHorario(data.horario_inicio);
  fimEvento.value = formatarHorario(data.horario_fim);
  espacoEvento.value = data.espaco_id;

  tituloFormEvento.textContent = "EDITAR EVENTO";
  cancelarEvento.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function limparFormEvento() {
  formEvento.reset();
  eventoId.value = "";
  tituloFormEvento.textContent = "CADASTRAR EVENTO";
  cancelarEvento.hidden = true;
  configurarDataMinima();
}

async function excluirEvento(id) {
  if (!confirm("Deseja realmente excluir este evento/sessão?")) return;

  const { error } = await supabase
    .from("eventos")
    .delete()
    .eq("id", id);

  if (error) {
    mostrarMensagem(`Erro ao excluir evento: ${error.message}`, "erro");
    return;
  }

  mostrarMensagem("Evento excluído com sucesso.");
  limparFormEvento();
  await carregarEventos();
}

formEvento.addEventListener("submit", async (event) => {
  event.preventDefault();

  const inicio = inicioEvento.value;
  const fim = fimEvento.value;

  if (fim <= inicio) {
    mostrarMensagem(
      "O horário de término deve ser posterior ao horário de início.",
      "erro"
    );
    return;
  }

  const inicioFormatado = normalizarHorarioEnvio(inicio);
  const fimFormatado = normalizarHorarioEnvio(fim);

  // 1ª Camada: Verificação de conflito prévia no cliente
  try {
    const conflitos = await existeConflito(
      espacoEvento.value,
      dataEvento.value,
      inicioFormatado,
      fimFormatado,
      eventoId.value || null
    );

    if (conflitos.length > 0) {
      const conflito = conflitos[0];
      mostrarMensagem(
        `Conflito de uso: o espaço físico já está alocado para "${conflito.nome}" das ${formatarHorario(conflito.horario_inicio)} às ${formatarHorario(conflito.horario_fim)} nesta data.`,
        "erro"
      );
      return;
    }
  } catch (err) {
    mostrarMensagem(`Erro ao verificar disponibilidade: ${err.message}`, "erro");
    return;
  }

  const dados = {
    nome: nomeEvento.value.trim(),
    descricao: descricaoEvento.value.trim() || null,
    data: dataEvento.value,
    horario_inicio: inicioFormatado,
    horario_fim: fimFormatado,
    espaco_id: Number(espacoEvento.value)
  };

  let error;

  if (eventoId.value) {
    ({ error } = await supabase
      .from("eventos")
      .update(dados)
      .eq("id", eventoId.value));
  } else {
    ({ error } = await supabase
      .from("eventos")
      .insert(dados));
  }

  // 2ª Camada: Se o banco disparar erro (ex: constraint de exclusão por conflito simultâneo)
  if (error) {
    if (error.message && error.message.includes("conflito_horario_espaco")) {
      mostrarMensagem(
        "Conflito detectado no banco de dados: outro evento acabou de reservar este espaço no mesmo horário.",
        "erro"
      );
    } else {
      mostrarMensagem(`Erro ao salvar evento: ${error.message}`, "erro");
    }
    return;
  }

  mostrarMensagem(
    eventoId.value ? "Evento atualizado com sucesso." : "Evento agendado com sucesso."
  );

  limparFormEvento();
  await carregarEventos();
});

cancelarEvento.addEventListener("click", limparFormEvento);

listaEventos.addEventListener("click", async (event) => {
  const editar = event.target.closest("[data-editar-evento]");
  const excluir = event.target.closest("[data-excluir-evento]");

  if (editar) await editarEvento(editar.dataset.editarEvento);
  if (excluir) await excluirEvento(excluir.dataset.excluirEvento);
});

// ============================================================
// 4. NAVEGAÇÃO ENTRE ABAS
// ============================================================

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((b) => {
      b.classList.remove("active");
    });

    document.querySelectorAll(".tab-content").forEach((section) => {
      section.classList.remove("active");
    });

    button.classList.add("active");
    document.getElementById(button.dataset.tab).classList.add("active");
  });
});

document.getElementById("atualizar-espacos").addEventListener("click", carregarEspacos);
document.getElementById("atualizar-eventos").addEventListener("click", carregarEventos);

// ============================================================
// 5. INICIALIZAÇÃO
// ============================================================

async function iniciar() {
  if (!verificarConfiguracao()) return;
  configurarDataMinima();
  await carregarEspacos();
  await carregarEventos();
}

iniciar();