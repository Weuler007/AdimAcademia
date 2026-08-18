const state = {
  students: [],
  teachers: [],
  modalities: [],
  enrollments: []
};

const selectors = {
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
  return Object.fromEntries(new FormData(form).entries());
}

function showToast(message, type = "success") {
  selectors.toast.textContent = message;
  selectors.toast.dataset.type = type;
  selectors.toast.classList.add("is-visible");

  window.setTimeout(() => selectors.toast.classList.remove("is-visible"), 3600);
}

function badge(value, isConfirmed) {
  const label = isConfirmed ? "Confirmado" : "Pendente";
  const modifier = isConfirmed ? "success" : "warning";
  return `<span class="badge badge--${modifier}">${value || label}</span>`;
}

function renderStats() {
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
  select.innerHTML = [
    `<option value="">${placeholder}</option>`,
    ...rows.map((row) => `<option value="${row.id}">${row[labelKey]}</option>`)
  ].join("");
}

function renderTables() {
  selectors.studentsTable.innerHTML = state.students.map((student) => `
    <tr>
      <td>${student.full_name}</td>
      <td>${student.email}</td>
      <td>${badge(student.status, true)}</td>
      <td>${badge(null, Boolean(student.email_confirmed))}</td>
    </tr>
  `).join("");

  selectors.teachersTable.innerHTML = state.teachers.map((teacher) => `
    <tr>
      <td>${teacher.full_name}</td>
      <td>${teacher.email}</td>
      <td>${teacher.specialty}</td>
      <td>${badge(null, Boolean(teacher.email_confirmed))}</td>
    </tr>
  `).join("");

  selectors.modalitiesTable.innerHTML = state.modalities.map((modality) => `
    <tr>
      <td>${modality.name}</td>
      <td>${modality.teacher_name || "Sem professor"}</td>
      <td>${modality.weekly_schedule || "A definir"}</td>
      <td>${modality.max_students}</td>
    </tr>
  `).join("");

  selectors.enrollmentsTable.innerHTML = state.enrollments.map((enrollment) => `
    <tr>
      <td>${enrollment.student_name}</td>
      <td>${enrollment.modality_name}</td>
      <td>${badge(enrollment.status, true)}</td>
      <td>${new Date(enrollment.created_at).toLocaleDateString("pt-BR")}</td>
    </tr>
  `).join("");
}

function render() {
  renderStats();
  renderSelect(selectors.modalityTeacherSelect, state.teachers, "Professor responsavel");
  renderSelect(selectors.enrollmentStudentSelect, state.students, "Selecione o aluno");
  renderSelect(selectors.enrollmentModalitySelect, state.modalities, "Selecione a modalidade", "name");
  renderTables();
}

async function loadDashboard() {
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
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-view]").forEach((item) => item.classList.remove("is-active"));
      document.querySelectorAll("[data-panel]").forEach((panel) => panel.classList.remove("is-visible"));

      button.classList.add("is-active");
      document.querySelector(`[data-panel="${button.dataset.view}"]`).classList.add("is-visible");
    });
  });
}

function bindForm(formId, endpoint, successMessage) {
  document.querySelector(formId).addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      await api.post(endpoint, formToObject(event.currentTarget));
      event.currentTarget.reset();
      showToast(successMessage);
      await loadDashboard();
    } catch (error) {
      showToast(error.message, "error");
    }
  });
}

bindNavigation();
bindForm("#studentForm", "/students", "Aluno cadastrado e email enviado.");
bindForm("#teacherForm", "/teachers", "Professor cadastrado e email enviado.");
bindForm("#modalityForm", "/modalities", "Modalidade cadastrada.");
bindForm("#enrollmentForm", "/enrollments", "Matricula cadastrada.");

loadDashboard().catch((error) => showToast(error.message, "error"));
