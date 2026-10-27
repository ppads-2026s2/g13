// ============================================================
// CAMPUS — CRUD (organizador)
// Cada campus reúne vários espaços físicos (prédio + sala).
// ============================================================
import { supabase } from "./config.js";
import { estado, avisar } from "./estado.js";
import { mostrarMensagem, traduzirErro, escaparHtml } from "./utils.js";

const formCampus = document.getElementById("form-campus");
const campusId = document.getElementById("campus-id");
const nomeCampus = document.getElementById("nome-campus");
const enderecoCampus = document.getElementById("endereco-campus");
const listaCampus = document.getElementById("lista-campus");
const cancelarCampus = document.getElementById("cancelar-campus");
const tituloFormCampus = document.getElementById("titulo-form-campus");

export async function carregarCampus() {
  const { data, error } = await supabase
    .from("campus")
    .select("*, espacos ( count )")
    .order("nome", { ascending: true });

  if (error) {
    console.error(error);
    listaCampus.innerHTML = `<div class="vazio">Erro ao carregar os campus.</div>`;
    mostrarMensagem(`Erro ao carregar campus: ${traduzirErro(error)}`, "erro");
    return;
  }

  estado.campus = data.map((c) => ({ ...c, total_espacos: c.espacos?.[0]?.count || 0 }));
  avisar("campus-carregados");

  if (!data.length) {
    listaCampus.innerHTML = `<div class="vazio">Nenhum campus cadastrado. Cadastre um campus para depois cadastrar os espaços dele.</div>`;
    return;
  }

  listaCampus.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>CAMPUS</th>
          <th>ENDEREÇO</th>
          <th>ESPAÇOS</th>
          <th>AÇÕES</th>
        </tr>
      </thead>
      <tbody>
        ${estado.campus.map((campus) => `
          <tr>
            <td><strong>${escaparHtml(campus.nome)}</strong></td>
            <td>${escaparHtml(campus.endereco)}</td>
            <td>${campus.total_espacos} ${campus.total_espacos === 1 ? "espaço" : "espaços"}</td>
            <td class="actions-cell">
              <button class="primary" data-espacos-campus="${campus.id}">Espaços</button>
              <button class="small" data-editar-campus="${campus.id}">Editar</button>
              <button class="danger" data-excluir-campus="${campus.id}">Excluir</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function editarCampus(id) {
  const campus = estado.campus.find((c) => String(c.id) === String(id));
  if (!campus) return;

  campusId.value = campus.id;
  nomeCampus.value = campus.nome;
  enderecoCampus.value = campus.endereco;

  tituloFormCampus.textContent = "EDITAR CAMPUS";
  cancelarCampus.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function limparFormCampus() {
  formCampus.reset();
  campusId.value = "";
  tituloFormCampus.textContent = "CADASTRAR CAMPUS";
  cancelarCampus.hidden = true;
}

async function excluirCampus(id) {
  const { count, error: countError } = await supabase
    .from("espacos")
    .select("id", { count: "exact", head: true })
    .eq("campus_id", id);

  if (countError) {
    mostrarMensagem(`Erro ao verificar espaços: ${traduzirErro(countError)}`, "erro");
    return;
  }

  if (count > 0) {
    mostrarMensagem(
      `Este campus possui ${count} espaço(s) cadastrado(s) e não pode ser excluído. Exclua ou mova os espaços antes.`,
      "erro"
    );
    return;
  }

  if (!confirm("Deseja realmente excluir este campus?")) return;

  const { error } = await supabase.from("campus").delete().eq("id", id);

  if (error) {
    mostrarMensagem(`Erro ao excluir campus: ${traduzirErro(error)}`, "erro");
    return;
  }

  mostrarMensagem("Campus excluído com sucesso.");
  limparFormCampus();
  await carregarCampus();
}

async function salvarCampus(event) {
  event.preventDefault();

  const dados = {
    nome: nomeCampus.value.trim(),
    endereco: enderecoCampus.value.trim()
  };

  if (!dados.nome || !dados.endereco) {
    mostrarMensagem("Informe o nome e o endereço do campus.", "erro");
    return;
  }

  // Não permite dois campus com o mesmo nome
  const repetido = estado.campus.some(
    (c) => c.nome.toLowerCase() === dados.nome.toLowerCase() && String(c.id) !== campusId.value
  );
  if (repetido) {
    mostrarMensagem(`Já existe um campus chamado "${dados.nome}".`, "erro");
    return;
  }

  const editando = Boolean(campusId.value);

  const { data, error } = editando
    ? await supabase.from("campus").update(dados).eq("id", campusId.value).select("id").single()
    : await supabase.from("campus").insert(dados).select("id").single();

  if (error) {
    const mensagem = error.code === "23505"
      ? `Já existe um campus chamado "${dados.nome}".`
      : `Erro ao salvar campus: ${traduzirErro(error)}`;
    mostrarMensagem(mensagem, "erro");
    return;
  }

  mostrarMensagem(
    editando
      ? "Campus atualizado com sucesso."
      : "Campus cadastrado com sucesso. Agora cadastre os espaços (prédio e sala) dele no menu Espaços."
  );

  limparFormCampus();
  await carregarCampus();

  if (editando) {
    // O nome do campus aparece nos espaços e nas sessões
    avisar("espacos-alterados");
  } else {
    avisar("campus-criado", { campusId: data.id });
  }
}

export function inicializarCampus() {
  formCampus.addEventListener("submit", salvarCampus);
  cancelarCampus.addEventListener("click", limparFormCampus);
  document.getElementById("atualizar-campus").addEventListener("click", () => carregarCampus());

  listaCampus.addEventListener("click", async (event) => {
    const espacos = event.target.closest("[data-espacos-campus]");
    const editar = event.target.closest("[data-editar-campus]");
    const excluir = event.target.closest("[data-excluir-campus]");

    if (espacos) avisar("abrir-espacos-campus", { campusId: espacos.dataset.espacosCampus });
    if (editar) editarCampus(editar.dataset.editarCampus);
    if (excluir) await excluirCampus(excluir.dataset.excluirCampus);
  });
}
