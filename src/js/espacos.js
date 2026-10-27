// ============================================================
// ESPAÇOS FÍSICOS — CRUD (organizador)
// Cada espaço (prédio + sala) pertence a um campus.
// ============================================================
import { supabase } from "./config.js";
import { estado, avisar, aoAvisar, buscarCampus } from "./estado.js";
import { mostrarMensagem, traduzirErro, escaparHtml } from "./utils.js";

const formEspaco = document.getElementById("form-espaco");
const espacoId = document.getElementById("espaco-id");
const campusEspaco = document.getElementById("campus-espaco");
const dicaCampusEspaco = document.getElementById("dica-campus-espaco");
const nomeEspaco = document.getElementById("nome-espaco");
const numeroPredio = document.getElementById("numero-predio");
const sala = document.getElementById("sala");
const capacidade = document.getElementById("capacidade");
const listaEspacos = document.getElementById("lista-espacos");
const filtroCampusEspaco = document.getElementById("filtro-campus-espaco");
const cancelarEspaco = document.getElementById("cancelar-espaco");
const tituloFormEspaco = document.getElementById("titulo-form-espaco");

// ------------------------------------------------------------
// Selects de campus (formulário e filtro da lista)
// ------------------------------------------------------------
function preencherSelectsCampus() {
  const valorForm = campusEspaco.value;
  const valorFiltro = filtroCampusEspaco.value;

  campusEspaco.innerHTML = `<option value="">Selecione um campus</option>`;
  filtroCampusEspaco.innerHTML = `<option value="">Todos os campus</option>`;

  estado.campus.forEach((campus) => {
    const option = document.createElement("option");
    option.value = campus.id;
    option.textContent = campus.nome;
    campusEspaco.appendChild(option);
    filtroCampusEspaco.appendChild(option.cloneNode(true));
  });

  if (valorForm && buscarCampus(valorForm)) campusEspaco.value = valorForm;
  if (valorFiltro && buscarCampus(valorFiltro)) filtroCampusEspaco.value = valorFiltro;

  atualizarDicaCampus();
}

function atualizarDicaCampus() {
  const campus = buscarCampus(campusEspaco.value);
  if (!estado.campus.length) {
    dicaCampusEspaco.textContent = "Nenhum campus cadastrado. Cadastre um campus no menu Campus primeiro.";
    dicaCampusEspaco.classList.add("alerta");
    return;
  }
  dicaCampusEspaco.classList.remove("alerta");
  dicaCampusEspaco.textContent = campus ? `Endereço: ${campus.endereco}` : "";
}

// ------------------------------------------------------------
// Listagem
// ------------------------------------------------------------
export async function carregarEspacos() {
  const { data, error } = await supabase
    .from("espacos")
    .select("*, campus ( id, nome, endereco )")
    .order("id", { ascending: true });

  if (error) {
    console.error(error);
    listaEspacos.innerHTML = `<div class="vazio">Erro ao carregar os espaços.</div>`;
    mostrarMensagem(`Erro ao carregar espaços: ${traduzirErro(error)}`, "erro");
    return;
  }

  // Ordena por campus, prédio e sala
  data.sort((a, b) =>
    (a.campus?.nome || "").localeCompare(b.campus?.nome || "", "pt-BR") ||
    String(a.numero_predio).localeCompare(String(b.numero_predio), "pt-BR", { numeric: true }) ||
    String(a.sala).localeCompare(String(b.sala), "pt-BR", { numeric: true })
  );

  estado.espacos = data;
  avisar("espacos-carregados");
  renderizarEspacos();
}

function renderizarEspacos() {
  const filtro = filtroCampusEspaco.value;
  const espacos = filtro
    ? estado.espacos.filter((e) => String(e.campus_id) === filtro)
    : estado.espacos;

  if (!espacos.length) {
    listaEspacos.innerHTML = filtro
      ? `<div class="vazio">Este campus ainda não possui espaços cadastrados.</div>`
      : `<div class="vazio">Nenhum espaço cadastrado.</div>`;
    return;
  }

  listaEspacos.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>CAMPUS</th>
          <th>ESPAÇO</th>
          <th>PRÉDIO</th>
          <th>SALA</th>
          <th>CAPACIDADE</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${espacos.map((espaco) => `
          <tr>
            <td>
              <strong>${escaparHtml(espaco.campus?.nome || "—")}</strong><br>
              <small class="texto-secundario">${escaparHtml(espaco.campus?.endereco || "")}</small>
            </td>
            <td>${escaparHtml(espaco.nome || "—")}</td>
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
}

// ------------------------------------------------------------
// Editar, limpar, excluir
// ------------------------------------------------------------
async function editarEspaco(id) {
  const { data, error } = await supabase
    .from("espacos")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    mostrarMensagem(`Erro ao buscar espaço: ${traduzirErro(error)}`, "erro");
    return;
  }

  espacoId.value = data.id;
  campusEspaco.value = String(data.campus_id);
  nomeEspaco.value = data.nome || "";
  numeroPredio.value = data.numero_predio;
  sala.value = data.sala;
  capacidade.value = data.capacidade;
  atualizarDicaCampus();

  tituloFormEspaco.textContent = "EDITAR ESPAÇO";
  cancelarEspaco.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// manterCampus: após cadastrar, mantém o campus selecionado para agilizar
// o cadastro de vários espaços seguidos no mesmo campus
export function limparFormEspaco(manterCampus = false) {
  const campusAtual = campusEspaco.value;

  formEspaco.reset();
  espacoId.value = "";
  tituloFormEspaco.textContent = "CADASTRAR ESPAÇO";
  cancelarEspaco.hidden = true;

  if (manterCampus && campusAtual) campusEspaco.value = campusAtual;
  atualizarDicaCampus();
}

async function excluirEspaco(id) {
  const { count, error: countError } = await supabase
    .from("sessoes")
    .select("id", { count: "exact", head: true })
    .eq("espaco_id", id);

  if (countError) {
    mostrarMensagem(`Erro ao verificar sessões: ${traduzirErro(countError)}`, "erro");
    return;
  }

  if (count > 0) {
    mostrarMensagem(
      `Este espaço possui ${count} sessão(ões) vinculada(s) e não pode ser excluído.`,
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
    mostrarMensagem(`Erro ao excluir espaço: ${traduzirErro(error)}`, "erro");
    return;
  }

  mostrarMensagem("Espaço excluído com sucesso.");
  limparFormEspaco(true);
  await carregarEspacos();
  avisar("espacos-alterados");
}

// ------------------------------------------------------------
// Salvar
// ------------------------------------------------------------
async function salvarEspaco(event) {
  event.preventDefault();

  const campus = buscarCampus(campusEspaco.value);

  if (!campus) {
    mostrarMensagem("Selecione o campus do espaço.", "erro");
    return;
  }

  const dados = {
    campus_id: campus.id,
    nome: nomeEspaco.value.trim() || null,
    numero_predio: numeroPredio.value.trim(),
    sala: sala.value.trim(),
    capacidade: Number(capacidade.value)
  };

  if (!dados.numero_predio || !dados.sala) {
    mostrarMensagem("Informe o prédio e a sala do espaço.", "erro");
    return;
  }

  if (!Number.isInteger(dados.capacidade) || dados.capacidade < 1) {
    mostrarMensagem("A capacidade máxima deve ser um número inteiro maior que zero.", "erro");
    return;
  }

  const editando = Boolean(espacoId.value);

  // Não permite cadastrar a mesma sala do mesmo prédio duas vezes no campus
  const repetido = estado.espacos.some((e) =>
    String(e.campus_id) === String(dados.campus_id) &&
    String(e.numero_predio).toLowerCase() === dados.numero_predio.toLowerCase() &&
    String(e.sala).toLowerCase() === dados.sala.toLowerCase() &&
    String(e.id) !== espacoId.value
  );
  if (repetido) {
    mostrarMensagem(
      `O ${campus.nome} já possui a sala ${dados.sala} no prédio ${dados.numero_predio}.`,
      "erro"
    );
    return;
  }

  // Não deixa a capacidade ficar menor que as vagas já definidas nas sessões
  if (editando) {
    const { count, error: countError } = await supabase
      .from("sessoes")
      .select("id", { count: "exact", head: true })
      .eq("espaco_id", espacoId.value)
      .gt("vagas_totais", dados.capacidade);

    if (countError) {
      mostrarMensagem(`Erro ao verificar sessões: ${traduzirErro(countError)}`, "erro");
      return;
    }

    if (count > 0) {
      mostrarMensagem(
        `Existem ${count} sessão(ões) neste espaço com mais de ${dados.capacidade} vagas. Reduza as vagas dessas sessões antes de diminuir a capacidade.`,
        "erro"
      );
      return;
    }
  }

  const { error } = editando
    ? await supabase.from("espacos").update(dados).eq("id", espacoId.value)
    : await supabase.from("espacos").insert(dados);

  if (error) {
    mostrarMensagem(`Erro ao salvar espaço: ${traduzirErro(error)}`, "erro");
    return;
  }

  mostrarMensagem(
    editando
      ? "Espaço atualizado com sucesso."
      : `Espaço cadastrado com sucesso no ${campus.nome}.`
  );

  limparFormEspaco(true);
  await carregarEspacos();
  avisar("espacos-alterados");
}

// ------------------------------------------------------------
// Inicialização
// ------------------------------------------------------------
export function inicializarEspacos() {
  formEspaco.addEventListener("submit", salvarEspaco);
  cancelarEspaco.addEventListener("click", () => limparFormEspaco(true));
  campusEspaco.addEventListener("change", atualizarDicaCampus);
  filtroCampusEspaco.addEventListener("change", renderizarEspacos);
  document.getElementById("atualizar-espacos").addEventListener("click", () => carregarEspacos());

  listaEspacos.addEventListener("click", async (event) => {
    const editar = event.target.closest("[data-editar-espaco]");
    const excluir = event.target.closest("[data-excluir-espaco]");

    if (editar) await editarEspaco(editar.dataset.editarEspaco);
    if (excluir) await excluirEspaco(excluir.dataset.excluirEspaco);
  });

  aoAvisar("campus-carregados", preencherSelectsCampus);

  // Campus recém-criado já fica selecionado para cadastrar os espaços dele
  aoAvisar("campus-criado", ({ campusId }) => {
    if (!espacoId.value) {
      campusEspaco.value = String(campusId);
      atualizarDicaCampus();
    }
  });

  // Botão "Espaços" na lista de campus: filtra a lista e prepara o cadastro
  aoAvisar("abrir-espacos-campus", ({ campusId }) => {
    filtroCampusEspaco.value = String(campusId);
    if (!espacoId.value) {
      campusEspaco.value = String(campusId);
      atualizarDicaCampus();
    }
    renderizarEspacos();
  });
}
