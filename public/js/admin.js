const adminState = {
  students: [],
  teachers: [],
  modalities: [],
  enrollments: [],
  plans: [],
  accounting: []
};

const adminEls = {
  gate: document.querySelector("#adminGate"),
  area: document.querySelector("#adminArea"),
  toast: document.querySelector("#toast"),
  studentForm: document.querySelector("#adminStudentForm"),
  teacherForm: document.querySelector("#adminTeacherForm"),
  modalityForm: document.querySelector("#adminModalityForm"),
  enrollmentForm: document.querySelector("#adminEnrollmentForm"),
  studentsTable: document.querySelector("#adminStudentsTable"),
  teachersTable: document.querySelector("#adminTeachersTable"),
  modalitiesTable: document.querySelector("#adminModalitiesTable"),
  enrollmentsTable: document.querySelector("#adminEnrollmentsTable"),
  modalityTeacherSelect: document.querySelector("#adminModalityTeacherSelect"),
  enrollmentStudentSelect: document.querySelector("#adminEnrollmentStudentSelect"),
  enrollmentModalitySelect: document.querySelector("#adminEnrollmentModalitySelect"),
  enrollmentPlanSelect: document.querySelector("#adminEnrollmentPlanSelect"),
  accountingTable: document.querySelector("#adminAccountingTable")
};

function formToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showAdminToast(message, type = "success") {
  adminEls.toast.textContent = message;
  adminEls.toast.dataset.type = type;
  adminEls.toast.classList.add("is-visible");
  window.setTimeout(() => adminEls.toast.classList.remove("is-visible"), 3400);
}

function fillSelect(select, rows, placeholder, labelKey = "full_name") {
  select.innerHTML = [
    `<option value="">${placeholder}</option>`,
    ...rows.map((row) => `<option value="${row.id}">${escapeHtml(row[labelKey])}</option>`)
  ].join("");
}

async function loadAdminData() {
  const [students, teachers, modalities, enrollments, plans, accounting] = await Promise.all([
    api.get("/students"),
    api.get("/teachers"),
    api.get("/modalities"),
    api.get("/enrollments"),
    api.get("/plans"),
    api.get("/accounting")
  ]);

  adminState.students = students;
  adminState.teachers = teachers;
  adminState.modalities = modalities;
  adminState.enrollments = enrollments;
  adminState.plans = plans;
  adminState.accounting = accounting;
  renderAdmin();
}

function renderAdmin() {
  fillSelect(adminEls.modalityTeacherSelect, adminState.teachers, "Professor responsavel");
  fillSelect(adminEls.enrollmentStudentSelect, adminState.students, "Selecione o aluno");
  fillSelect(adminEls.enrollmentModalitySelect, adminState.modalities, "Selecione a modalidade", "name");
  fillSelect(adminEls.enrollmentPlanSelect, adminState.plans, "Selecione o plano", "name");

  adminEls.studentsTable.innerHTML = adminState.students.map((student) => `
    <tr>
      <td data-label="Nome">${escapeHtml(student.full_name)}</td>
      <td data-label="Email">${escapeHtml(student.email)}</td>
      <td data-label="Modalidade">${escapeHtml(student.modalities || "Sem matricula")}</td>
      <td data-label="Plano">${escapeHtml(student.plans || "Sem plano")}</td>
      <td data-label="Status">${escapeHtml(student.status)}</td>
      <td data-label="Acoes">${actionButtons("student", student.id)}</td>
    </tr>
  `).join("");

  adminEls.teachersTable.innerHTML = adminState.teachers.map((teacher) => `
    <tr>
      <td data-label="Nome">${escapeHtml(teacher.full_name)}</td>
      <td data-label="Email">${escapeHtml(teacher.email)}</td>
      <td data-label="Especialidade">${escapeHtml(teacher.specialty)}</td>
      <td data-label="Acoes">${actionButtons("teacher", teacher.id)}</td>
    </tr>
  `).join("");

  adminEls.modalitiesTable.innerHTML = adminState.modalities.map((modality) => `
    <tr>
      <td data-label="Modalidade">${escapeHtml(modality.name)}</td>
      <td data-label="Professor">${escapeHtml(modality.teacher_name || "Sem professor")}</td>
      <td data-label="Horario">${escapeHtml(modality.weekly_schedule || "A definir")}</td>
      <td data-label="Acoes">${actionButtons("modality", modality.id)}</td>
    </tr>
  `).join("");

  adminEls.enrollmentsTable.innerHTML = adminState.enrollments.map((enrollment) => `
    <tr>
      <td data-label="Aluno">${escapeHtml(enrollment.student_name)}</td>
      <td data-label="Modalidade">${escapeHtml(enrollment.modality_name)}</td>
      <td data-label="Plano">${escapeHtml(enrollment.plan_name || "Sem plano")}</td>
      <td data-label="Pago">R$ ${Number(enrollment.paid_amount || 0).toFixed(2)}</td>
      <td data-label="Status">
        ${enrollmentStatusLabel(enrollment.status)}
      </td>
      <td data-label="Acoes">${enrollmentActions(enrollment)}</td>
    </tr>
  `).join("");

  adminEls.accountingTable.innerHTML = adminState.accounting.map((entry) => `
    <tr>
      <td data-label="Aluno">${escapeHtml(entry.student_name)}</td>
      <td data-label="Plano">${escapeHtml(entry.plan_name || "Sem plano")}</td>
      <td data-label="Valor">R$ ${Number(entry.amount || 0).toFixed(2)}</td>
      <td data-label="Descricao">${escapeHtml(entry.description)}</td>
      <td data-label="Data">${new Date(entry.created_at).toLocaleDateString("pt-BR")}</td>
    </tr>
  `).join("");
}

function enrollmentStatusLabel(status) {
  const labels = {
    pending_release: "Aguardando liberacao",
    active: "Liberada",
    rejected: "Recusada",
    cancelled: "Cancelada"
  };

  return labels[status] || status;
}

function enrollmentActions(enrollment) {
  const approvalButtons = enrollment.status === "pending_release"
    ? `
      <button class="mini-button" type="button" data-status-update="active" data-id="${enrollment.id}">
        Liberar pagamento
      </button>
      <button class="mini-button" type="button" data-status-update="rejected" data-id="${enrollment.id}">
        Recusar
      </button>
    `
    : "";

  const cancelButton = enrollment.status !== "cancelled"
    ? `<button class="mini-button" type="button" data-status-update="cancelled" data-id="${enrollment.id}">Cancelar</button>`
    : "";

  return `
    <div class="action-row">
      ${approvalButtons}
      ${cancelButton}
      <button class="mini-button mini-button--danger" type="button" data-delete="enrollment" data-id="${enrollment.id}">
        Excluir
      </button>
    </div>
  `;
}

function actionButtons(type, id, canEdit = true) {
  const editButton = canEdit
    ? `<button class="mini-button" type="button" data-edit="${type}" data-id="${id}">Editar</button>`
    : "";

  return `
    <div class="action-row">
      ${editButton}
      <button class="mini-button mini-button--danger" type="button" data-delete="${type}" data-id="${id}">Excluir</button>
    </div>
  `;
}

function setFormValues(form, values) {
  Object.entries(values).forEach(([key, value]) => {
    const field = form.elements[key];
    if (!field) return;

    field.value = key === "birth_date" && value
      ? String(value).slice(0, 10)
      : value ?? "";
  });
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function bindAdminForms() {
  adminEls.studentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formToObject(event.currentTarget);
    const id = data.id;
    delete data.id;

    await saveRecord(id, "/students", data, "Aluno salvo");
    event.currentTarget.reset();
  });

  adminEls.teacherForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formToObject(event.currentTarget);
    const id = data.id;
    delete data.id;

    await saveRecord(id, "/teachers", data, "Professor salvo");
    event.currentTarget.reset();
  });

  adminEls.modalityForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formToObject(event.currentTarget);
    const id = data.id;
    delete data.id;

    await saveRecord(id, "/modalities", data, "Modalidade salva");
    event.currentTarget.reset();
  });

  adminEls.enrollmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await api.post("/enrollments", formToObject(event.currentTarget));
    event.currentTarget.reset();
    showAdminToast("Matricula criada");
    await loadAdminData();
  });
}

async function saveRecord(id, endpoint, data, message) {
  if (id) {
    await api.put(`${endpoint}/${id}`, data);
  } else {
    await api.post(endpoint, data);
  }

  showAdminToast(message);
  await loadAdminData();
}

function bindAdminActions() {
  document.addEventListener("click", async (event) => {
    const editType = event.target.dataset.edit;
    const deleteType = event.target.dataset.delete;
    const statusUpdate = event.target.dataset.statusUpdate;
    const id = event.target.dataset.id;

    try {
      if (editType) fillEditForm(editType, id);
      if (statusUpdate) await updateEnrollmentStatus(id, statusUpdate);
      if (deleteType) await deleteRecord(deleteType, id);
    } catch (error) {
      showAdminToast(error.message, "error");
    }
  });

  document.addEventListener("change", async (event) => {
    const id = event.target.dataset.statusId;
    if (!id) return;

    try {
      await api.patch(`/enrollments/${id}/status`, { status: event.target.value });
      showAdminToast("Status da matricula atualizado");
      await loadAdminData();
    } catch (error) {
      showAdminToast(error.message, "error");
    }
  });
}

async function updateEnrollmentStatus(id, status) {
  await api.patch(`/enrollments/${id}/status`, { status });

  const messages = {
    active: "Pagamento liberado e enviado para contabilidade",
    rejected: "Pagamento recusado",
    cancelled: "Matricula cancelada"
  };

  showAdminToast(messages[status] || "Status atualizado");
  await loadAdminData();
}

function fillEditForm(type, id) {
  if (type === "student") {
    const student = adminState.students.find((item) => String(item.id) === String(id));
    setFormValues(adminEls.studentForm, student);
  }

  if (type === "teacher") {
    const teacher = adminState.teachers.find((item) => String(item.id) === String(id));
    setFormValues(adminEls.teacherForm, teacher);
  }

  if (type === "modality") {
    const modality = adminState.modalities.find((item) => String(item.id) === String(id));
    setFormValues(adminEls.modalityForm, modality);
  }
}

async function deleteRecord(type, id) {
  const endpoints = {
    student: "/students",
    teacher: "/teachers",
    modality: "/modalities",
    enrollment: "/enrollments"
  };

  if (!confirm("Confirmar exclusao deste registro?")) return;

  await api.delete(`${endpoints[type]}/${id}`);
  showAdminToast("Registro excluido");
  await loadAdminData();
}

document.querySelector("#adminLoginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const { password } = formToObject(event.currentTarget);

  sessionStorage.setItem("gymforce_admin_password", password);

  try {
    await api.get("/admin/check");
    adminEls.gate.hidden = true;
    adminEls.area.hidden = false;
    await loadAdminData();
    showAdminToast("Acesso liberado");
  } catch (error) {
    sessionStorage.removeItem("gymforce_admin_password");
    adminEls.gate.hidden = false;
    adminEls.area.hidden = true;
    showAdminToast(error.message, "error");
  }
});

document.querySelector("#adminLogout").addEventListener("click", () => {
  sessionStorage.removeItem("gymforce_admin_password");
  adminEls.gate.hidden = false;
  adminEls.area.hidden = true;
});

bindAdminForms();
bindAdminActions();

if (sessionStorage.getItem("gymforce_admin_password")) {
  api.get("/admin/check")
    .then(async () => {
      adminEls.gate.hidden = true;
      adminEls.area.hidden = false;
      await loadAdminData();
    })
    .catch(() => {
      sessionStorage.removeItem("gymforce_admin_password");
    });
}
