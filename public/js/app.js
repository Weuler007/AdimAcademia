const state = {
  // Estado em memoria usado para renderizar cards, selects e tabelas.
  students: [],
  teachers: [],
  modalities: [],
  enrollments: []
};

const selectors = {
  // Seletores opcionais: cada pagina possui apenas os elementos que usa.
  stats: document.querySelector("#stats"),
  toast: document.querySelector("#toast"),
  studentsTable: document.querySelector("#studentsTable"),
  teachersTable: document.querySelector("#teachersTable"),
  modalitiesTable: document.querySelector("#modalitiesTable"),
  enrollmentsTable: document.querySelector("#enrollmentsTable"),
  modalityTeacherSelect: document.querySelector("#modalityTeacherSelect"),
  enrollmentStudentSelect: document.querySelector("#enrollmentStudentSelect"),
  enrollmentModalitySelect: document.querySelector("#enrollmentModalitySelect")
};

function formToObject(form) {
  // Converte campos do formulario para um objeto pronto para JSON.
  return Object.fromEntries(new FormData(form).entries());
}

function escapeHtml(value) {
  // Evita que texto vindo do banco seja interpretado como HTML na tela.
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showToast(message, type = "success") {
  if (!selectors.toast) return;

  selectors.toast.textContent = message;
  selectors.toast.dataset.type = type;
  selectors.toast.classList.add("is-visible");

  window.setTimeout(() => selectors.toast.classList.remove("is-visible"), 3600);
}

function badge(value, isConfirmed) {
  // Gera etiquetas visuais para status e confirmacao de email.
  const label = isConfirmed ? "Confirmado" : "Pendente";
  const modifier = isConfirmed ? "success" : "warning";
  return `<span class="badge badge--${modifier}">${value || label}</span>`;
}

function renderStats() {
  if (!selectors.stats) return;

  const cards = [
    ["Alunos", state.students.length],
    ["Professores", state.teachers.length],
    ["Modalidades", state.modalities.length],
    ["Matriculas", state.enrollments.length]
  ];

  selectors.stats.innerHTML = cards
    .map(([label, value]) => `<article class="stat"><strong>${value}</strong><span>${label}</span></article>`)
    .join("");
}

function renderSelect(select, rows, placeholder, labelKey = "full_name") {
  if (!select) return;

  select.innerHTML = [
    `<option value="">${placeholder}</option>`,
    ...rows.map((row) => `<option value="${row.id}">${escapeHtml(row[labelKey])}</option>`)
  ].join("");
}

function renderTables() {
  // Cada bloco so roda quando a tabela existe na pagina atual.
  if (selectors.studentsTable) {
    selectors.studentsTable.innerHTML = state.students.map((student) => `
    <tr>
      <td data-label="Nome">${escapeHtml(student.full_name)}</td>
      <td data-label="Email">${escapeHtml(student.email)}</td>
      <td data-label="Status">${badge(escapeHtml(student.status), true)}</td>
      <td data-label="Confirmacao">${badge(null, Boolean(student.email_confirmed))}</td>
    </tr>
  `).join("");
  }

  if (selectors.teachersTable) {
    selectors.teachersTable.innerHTML = state.teachers.map((teacher) => `
    <tr>
      <td data-label="Nome">${escapeHtml(teacher.full_name)}</td>
      <td data-label="Email">${escapeHtml(teacher.email)}</td>
      <td data-label="Especialidade">${escapeHtml(teacher.specialty)}</td>
      <td data-label="Confirmacao">${badge(null, Boolean(teacher.email_confirmed))}</td>
    </tr>
  `).join("");
  }

  if (selectors.modalitiesTable) {
    selectors.modalitiesTable.innerHTML = state.modalities.map((modality) => `
    <tr>
      <td data-label="Modalidade">${escapeHtml(modality.name)}</td>
      <td data-label="Professor">${escapeHtml(modality.teacher_name || "Sem professor")}</td>
      <td data-label="Horario">${escapeHtml(modality.weekly_schedule || "A definir")}</td>
      <td data-label="Limite">${modality.max_students}</td>
    </tr>
  `).join("");
  }

  if (selectors.enrollmentsTable) {
    selectors.enrollmentsTable.innerHTML = state.enrollments.map((enrollment) => `
    <tr>
      <td data-label="Aluno">${escapeHtml(enrollment.student_name)}</td>
      <td data-label="Modalidade">${escapeHtml(enrollment.modality_name)}</td>
      <td data-label="Status">${badge(escapeHtml(enrollment.status), true)}</td>
      <td data-label="Entrada">${new Date(enrollment.created_at).toLocaleDateString("pt-BR")}</td>
    </tr>
  `).join("");
  }
}

function render() {
  // Atualiza todos os componentes dependentes dos dados carregados.
  renderStats();
  renderSelect(selectors.modalityTeacherSelect, state.teachers, "Professor responsavel");
  renderSelect(selectors.enrollmentStudentSelect, state.students, "Selecione o aluno");
  renderSelect(selectors.enrollmentModalitySelect, state.modalities, "Selecione a modalidade", "name");
  renderTables();
}

async function loadDashboard() {
  // Carrega os recursos REST em paralelo para deixar a interface responsiva.
  const [students, teachers, modalities, enrollments] = await Promise.all([
    api.get("/students"),
    api.get("/teachers"),
    api.get("/modalities"),
    api.get("/enrollments")
  ]);

  state.students = students;
  state.teachers = teachers;
  state.modalities = modalities;
  state.enrollments = enrollments;
  render();
}

function bindNavigation() {
  // Usa o data-page do body para destacar a pagina atual no menu.
  const currentPage = document.body.dataset.page;
  document.querySelector(`[data-page-link="${currentPage}"]`)?.classList.add("is-active");
}

function bindForm(formId, endpoint, successMessage, options = {}) {
  // Liga formularios somente quando eles existem na pagina atual.
  const form = document.querySelector(formId);
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      await api.post(endpoint, formToObject(event.currentTarget));
      event.currentTarget.reset();

      if (options.redirectTo) {
        window.location.href = options.redirectTo;
        return;
      }

      showToast(successMessage);
      await loadDashboard();
    } catch (error) {
      showToast(error.message, "error");
    }
  });
}

bindNavigation();
bindForm("#studentForm", "/students", "Aluno cadastrado e email enviado.", {
  redirectTo: "/cadastro-sucesso.html"
});
bindForm("#teacherForm", "/teachers", "Professor cadastrado e email enviado.");
bindForm("#modalityForm", "/modalities", "Modalidade cadastrada.");
bindForm("#enrollmentForm", "/enrollments", "Matricula cadastrada.");

loadDashboard().catch((error) => showToast(error.message, "error"));
