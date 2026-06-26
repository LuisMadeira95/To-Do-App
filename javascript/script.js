// =========================================================
// ELEMENTOS
// =========================================================
const input = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");
const list = document.getElementById("todoList");
const filterBtns = document.querySelectorAll(".filter-btn");
const taskCounter = document.getElementById("taskCounter");
const clearCompletedBtn = document.getElementById("clearCompleted");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

// =========================================================
// ESTADO + LOCALSTORAGE
// =========================================================
const STORAGE_TASKS = "tarefas";
const STORAGE_FILTER = "filtro_tarefas";
const STORAGE_THEME = "tema_todo";

let tarefas = JSON.parse(localStorage.getItem(STORAGE_TASKS)) || [];
let filtroAtivo = localStorage.getItem(STORAGE_FILTER) || "all";
let temaAtual = localStorage.getItem(STORAGE_THEME) || "dark"; // default

// aplicar tema inicial
if (temaAtual === "dark") {
    document.body.classList.add("dark-theme");
    themeIcon.textContent = "🌙";
} else {
    document.body.classList.remove("dark-theme");
    themeIcon.textContent = "☀️";
}

// ativar filtro inicial
filterBtns.forEach(btn => {
    if (btn.dataset.filter === filtroAtivo) {
        btn.classList.add("active");
    } else {
        btn.classList.remove("active");
    }
});

// =========================================================
// FUNÇÕES DE APOIO
// =========================================================
function guardarTarefas() {
    localStorage.setItem(STORAGE_TASKS, JSON.stringify(tarefas));
}

function guardarFiltro() {
    localStorage.setItem(STORAGE_FILTER, filtroAtivo);
}

function guardarTema() {
    localStorage.setItem(STORAGE_THEME, temaAtual);
}

// contador
function atualizarContador() {
    const ativas = tarefas.filter(t => !t.completed).length;
    const concluidas = tarefas.filter(t => t.completed).length;

    if (tarefas.length === 0) {
        taskCounter.textContent = "Nenhuma tarefa";
    } else if (concluidas === 0) {
        taskCounter.textContent = `${ativas} tarefa(s) ativa(s)`;
    } else {
        taskCounter.textContent = `${ativas} ativa(s) · ${concluidas} concluída(s)`;
    }
}

// =========================================================
// RENDERIZAR LISTA
// =========================================================
function renderTarefas() {
    list.innerHTML = "";

    tarefas.forEach((tarefa, index) => {
        if (filtroAtivo === "active" && tarefa.completed) return;
        if (filtroAtivo === "completed" && !tarefa.completed) return;

        const li = document.createElement("li");
        li.classList.add("todo-item");
        if (tarefa.completed) li.classList.add("completed");

        const left = document.createElement("div");
        left.classList.add("todo-left");

        const check = document.createElement("div");
        check.classList.add("check-circle");

        const textSpan = document.createElement("span");
        textSpan.classList.add("todo-text");
        textSpan.textContent = tarefa.text;

        left.appendChild(check);
        left.appendChild(textSpan);

        const removeBtn = document.createElement("button");
        removeBtn.classList.add("remove-btn");
        removeBtn.innerHTML = "&times;";

        // marcar como concluída
        const toggleComplete = () => {
            tarefa.completed = !tarefa.completed;
            guardarTarefas();

            // animação de check
            if (tarefa.completed) {
                li.classList.add("just-completed");
                setTimeout(() => li.classList.remove("just-completed"), 250);
            }

            renderTarefas();
        };

        check.addEventListener("click", toggleComplete);
        textSpan.addEventListener("click", toggleComplete);

        // remover tarefa
        removeBtn.addEventListener("click", () => {
            li.classList.add("remove-animation");
            setTimeout(() => {
                tarefas.splice(index, 1);
                guardarTarefas();
                renderTarefas();
            }, 250);
        });

        li.appendChild(left);
        li.appendChild(removeBtn);
        list.appendChild(li);
    });

    atualizarContador();
}

// =========================================================
// ADICIONAR TAREFA
// =========================================================
function adicionarTarefa() {
    const texto = input.value.trim();
    if (texto === "") return;

    tarefas.push({
        text: texto,
        completed: false
    });

    input.value = "";
    guardarTarefas();
    renderTarefas();
}

// =========================================================
// LIMPAR CONCLUÍDAS
// =========================================================
function limparConcluidas() {
    const tinhaConcluidas = tarefas.some(t => t.completed);
    if (!tinhaConcluidas) return;

    tarefas = tarefas.filter(t => !t.completed);
    guardarTarefas();
    renderTarefas();
}

// =========================================================
// FILTROS
// =========================================================
filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        filtroAtivo = btn.dataset.filter;
        guardarFiltro();
        renderTarefas();
    });
});

// =========================================================
// TEMA
// =========================================================
themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark-theme");
    temaAtual = isDark ? "dark" : "light";
    themeIcon.textContent = isDark ? "🌙" : "☀️";
    guardarTema();
});

// =========================================================
// EVENTOS
// =========================================================
addBtn.addEventListener("click", adicionarTarefa);

input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") adicionarTarefa();
});

clearCompletedBtn.addEventListener("click", limparConcluidas);

// =========================================================
// INICIALIZAR
// =========================================================
renderTarefas();
