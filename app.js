// Simple Supabase REST client (Student ID: 70407)

let appConfig = null;
let allCategories = [];
let visibleTasks = [];

const catForm = document.getElementById("newCategoryForm");
const catInput = document.getElementById("catInput");
const categoriesView = document.getElementById("categoriesView");

const taskForm = document.getElementById("taskEditorForm");
const formHeading = document.getElementById("formHeading");
const editingIdInput = document.getElementById("editingId");
const titleField = document.getElementById("titleField");
const descField = document.getElementById("descField");
const categoryField = document.getElementById("categoryField");
const submitTaskBtn = document.getElementById("submitTaskBtn");
const abortEditBtn = document.getElementById("abortEditBtn");

const catFilter = document.getElementById("catFilter");
const doneFilter = document.getElementById("doneFilter");
const tasksContainer = document.getElementById("tasksContainer");
const errorBox = document.getElementById("errorBox");

async function restRequest(path, method = "GET", payload = null) {
  const headers = {
    "apikey": appConfig.supabaseAnonKey,
    "Content-Type": "application/json",
    "Prefer": "return=representation"
  };
  if (appConfig.supabaseAnonKey && appConfig.supabaseAnonKey.startsWith("eyJ")) {
    headers["Authorization"] = "Bearer " + appConfig.supabaseAnonKey;
  }

  const opts = {
    method: method,
    headers: headers
  };
  if (payload !== null) {
    opts.body = JSON.stringify(payload);
  }

  const res = await fetch(appConfig.supabaseUrl + "/rest/v1/" + path, opts);
  const raw = await res.text();
  if (!res.ok) {
    throw new Error("API error " + res.status + ": " + raw);
  }
  return raw ? JSON.parse(raw) : null;
}

async function fetchCategories() {
  allCategories = await restRequest("categories?select=*&order=id.asc");
  drawCategories();
}

async function createCategory(e) {
  e.preventDefault();
  const name = catInput.value.trim();
  if (!name) return;

  await restRequest("categories", "POST", { name: name });
  catInput.value = "";
  await fetchCategories();
}

async function fetchTasks() {
  let path = "tasks?select=*,categories(name)";
  if (catFilter.value !== "all") {
    path += "&category_id=eq." + encodeURIComponent(catFilter.value);
  }
  if (doneFilter.value !== "all") {
    path += "&completed=eq." + encodeURIComponent(doneFilter.value);
  }
  path += "&order=id.asc";

  visibleTasks = await restRequest(path);
  drawTasks();
}

async function submitTask(e) {
  e.preventDefault();
  const title = titleField.value.trim();
  const description = descField.value.trim();
  const categoryId = Number(categoryField.value);
  const editId = editingIdInput.value;

  if (!title || !categoryId) return;

  const data = {
    title: title,
    description: description,
    category_id: categoryId
  };

  if (editId) {
    await restRequest("tasks?id=eq." + editId, "PATCH", data);
    clearEditMode();
  } else {
    await restRequest("tasks", "POST", data);
    taskForm.reset();
  }
  await fetchTasks();
}

async function flipCompletion(id, isDone) {
  await restRequest("tasks?id=eq." + id, "PATCH", { completed: !isDone });
  await fetchTasks();
}

async function removeTask(id) {
  await restRequest("tasks?id=eq." + id, "DELETE");
  if (editingIdInput.value === String(id)) {
    clearEditMode();
  }
  await fetchTasks();
}

function enterEditMode(task) {
  editingIdInput.value = task.id;
  titleField.value = task.title;
  descField.value = task.description || "";
  categoryField.value = String(task.category_id);
  formHeading.textContent = "Edit Task #" + task.id;
  submitTaskBtn.textContent = "Update Task";
  abortEditBtn.classList.remove("hidden");
}

function clearEditMode() {
  editingIdInput.value = "";
  taskForm.reset();
  formHeading.textContent = "Create Task";
  submitTaskBtn.textContent = "Save Task";
  abortEditBtn.classList.add("hidden");
}

function drawCategories() {
  const currentFilter = catFilter.value;
  categoriesView.innerHTML = "";
  categoryField.innerHTML = "";
  catFilter.innerHTML = '<option value="all">All Categories</option>';

  for (const cat of allCategories) {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = cat.name;
    categoriesView.appendChild(tag);

    const optForm = document.createElement("option");
    optForm.value = String(cat.id);
    optForm.textContent = cat.name;
    categoryField.appendChild(optForm);

    const optFilter = document.createElement("option");
    optFilter.value = String(cat.id);
    optFilter.textContent = cat.name;
    catFilter.appendChild(optFilter);
  }

  if (currentFilter && [...catFilter.options].some(o => o.value === currentFilter)) {
    catFilter.value = currentFilter;
  }
}

function drawTasks() {
  tasksContainer.innerHTML = "";
  if (visibleTasks.length === 0) {
    tasksContainer.innerHTML = "<li>No tasks match the selected filters.</li>";
    return;
  }

  for (const t of visibleTasks) {
    const li = document.createElement("li");
    li.className = "row-item" + (t.completed ? " completed" : "");

    const details = document.createElement("div");
    const titleSpan = document.createElement("span");
    titleSpan.className = "item-title";
    titleSpan.textContent = t.title;

    const pill = document.createElement("span");
    pill.className = "cat-pill";
    pill.textContent = t.categories ? t.categories.name : "None";

    details.append(titleSpan, pill);

    if (t.description) {
      const descDiv = document.createElement("div");
      descDiv.className = "item-desc";
      descDiv.textContent = t.description;
      details.appendChild(descDiv);
    }

    const buttons = document.createElement("div");
    buttons.className = "item-buttons";

    const doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.textContent = t.completed ? "Reopen" : "Complete";
    doneBtn.addEventListener("click", () => runSafely(() => flipCompletion(t.id, t.completed)));

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "muted";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => enterEditMode(t));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "remove";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => runSafely(() => removeTask(t.id)));

    buttons.append(doneBtn, editBtn, delBtn);
    li.append(details, buttons);
    tasksContainer.appendChild(li);
  }
}

async function runSafely(taskFn) {
  errorBox.textContent = "";
  try {
    await taskFn();
  } catch (err) {
    errorBox.textContent = err.message;
  }
}

async function start() {
  try {
    const res = await fetch("./config.json");
    appConfig = await res.json();
    await fetchCategories();
    await fetchTasks();
  } catch (err) {
    errorBox.textContent = "Initialization failed: " + err.message;
  }
}

catForm.addEventListener("submit", (e) => runSafely(() => createCategory(e)));
taskForm.addEventListener("submit", (e) => runSafely(() => submitTask(e)));
abortEditBtn.addEventListener("click", clearEditMode);
catFilter.addEventListener("change", () => runSafely(fetchTasks));
doneFilter.addEventListener("change", () => runSafely(fetchTasks));

start();
