const STORAGE_KEY = "focusflow_state_v1";

const defaultState = {
    displayName: "Barwaqo",
    profilePhoto: "",
    tasks: [
        { id: 1, title: "Plan today's top 3 priorities", category: "Personal", priority: "High", done: false },
        { id: 2, title: "Review study notes for 30 minutes", category: "Study", priority: "Medium", done: true }
    ],
    habits: [
        { id: 1, title: "Drink enough water", done: false },
        { id: 2, title: "Take a quiet evening reset", done: false }
    ],
    goals: [
        { id: 1, title: "Build a clean GitHub portfolio" },
        { id: 2, title: "Finish final-year university project" }
    ]
};

let state = loadState();
let currentFilter = "all";
let searchQuery = "";

function loadState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? { ...defaultState, ...JSON.parse(saved) } : structuredClone(defaultState);
    } catch {
        return structuredClone(defaultState);
    }
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function init() {
    setHeaderDate();
    setupTabs();
    setupProfilePhoto();
    setupForms();
    setupSearchAndFilters();
    setupCoach();
    renderAll();
}

function setHeaderDate() {
    const now = new Date();
    const dateEl = document.getElementById("todayDate");
    dateEl.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric"
    });
}

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
}

function setupTabs() {
    const buttons = document.querySelectorAll(".nav-btn");
    buttons.forEach((btn) => {
        btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => switchTab(btn.dataset.jump));
    });
}

function switchTab(tabName) {
    document.querySelectorAll(".nav-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.tab === tabName);
    });
    document.querySelectorAll(".tab-view").forEach((v) => {
        v.classList.toggle("active", v.id === `tab-${tabName}`);
    });
}

function setupProfilePhoto() {
    const uploadInput = document.getElementById("profileUpload");
    uploadInput.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            state.profilePhoto = reader.result;
            saveState();
            renderProfile();
        };
        reader.readAsDataURL(file);
    });
}

function renderProfile() {
    const img = document.getElementById("profilePreview");
    const fallback = document.getElementById("avatarFallback");
    const greeting = document.getElementById("greetingText");
    const nameInput = document.getElementById("displayNameInput");

    const name = (state.displayName || "Barwaqo").trim();
    greeting.textContent = `${getGreeting()}, ${name}`;
    fallback.textContent = name.charAt(0).toUpperCase();
    if (nameInput) nameInput.value = name;

    if (state.profilePhoto) {
        img.src = state.profilePhoto;
        img.classList.remove("hidden");
        fallback.classList.add("hidden");
    } else {
        img.classList.add("hidden");
        fallback.classList.remove("hidden");
    }
}

function setupForms() {
    document.getElementById("taskForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("taskInput");
        const title = input.value.trim();
        if (!title) return;
        state.tasks.unshift({
            id: Date.now(),
            title,
            category: document.getElementById("taskCategory").value,
            priority: document.getElementById("taskPriority").value,
            done: false
        });
        input.value = "";
        saveState();
        renderAll();
    });

    document.getElementById("habitForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("habitInput");
        const title = input.value.trim();
        if (!title) return;
        state.habits.push({ id: Date.now(), title, done: false });
        input.value = "";
        saveState();
        renderAll();
    });

    document.getElementById("goalForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("goalInput");
        const title = input.value.trim();
        if (!title) return;
        state.goals.push({ id: Date.now(), title });
        input.value = "";
        saveState();
        renderAll();
    });

    document.getElementById("nameForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const val = document.getElementById("displayNameInput").value.trim();
        if (!val) return;
        state.displayName = val;
        saveState();
        renderProfile();
    });

    document.getElementById("clearDataBtn").addEventListener("click", () => {
        state = structuredClone(defaultState);
        saveState();
        renderAll();
    });
}

function setupSearchAndFilters() {
    document.getElementById("taskSearch").addEventListener("input", (e) => {
        searchQuery = e.target.value.toLowerCase();
        renderTasks();
    });

    document.querySelectorAll("#taskFilters .pill").forEach((pill) => {
        pill.addEventListener("click", () => {
            document.querySelectorAll("#taskFilters .pill").forEach((p) => p.classList.remove("active"));
            pill.classList.add("active");
            currentFilter = pill.dataset.filter;
            renderTasks();
        });
    });
}

function renderAll() {
    renderProfile();
    renderStatsAndProgress();
    renderHomePreview();
    renderTasks();
    renderHabits();
    renderGoals();
}

function renderStatsAndProgress() {
    const totalTasks = state.tasks.length;
    const doneTasks = state.tasks.filter((t) => t.done).length;
    const totalHabits = state.habits.length;
    const doneHabits = state.habits.filter((h) => h.done).length;

    const taskRate = totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0;
    const habitRate = totalHabits ? Math.round((doneHabits / totalHabits) * 100) : 0;

    document.getElementById("statTasksDone").textContent = doneTasks;
    document.getElementById("statHabitsDone").textContent = doneHabits;
    document.getElementById("statGoalsCount").textContent = state.goals.length;

    document.getElementById("progressPercent").textContent = `${taskRate}%`;
    document.getElementById("progressBar").style.width = `${taskRate}%`;

    document.getElementById("insightTaskRate").textContent = `${taskRate}%`;
    document.getElementById("insightHabitRate").textContent = `${habitRate}%`;
    document.getElementById("insightGoalCount").textContent = state.goals.length;
}

function renderHomePreview() {
    const container = document.getElementById("homeTasksPreview");
    const pending = state.tasks.filter((t) => !t.done).slice(0, 3);
    if (!pending.length) {
        container.innerHTML = `<p class="empty-state">All caught up for today.</p>`;
        return;
    }
    container.innerHTML = pending
        .map(
            (t) => `
      <div class="item-card">
        <div class="item-left">
          <button class="check-circle" onclick="toggleTask(${t.id})"></button>
          <div>
            <div class="item-title">${escapeHtml(t.title)}</div>
            <div class="item-meta">${t.category} • ${t.priority}</div>
          </div>
        </div>
      </div>`
        )
        .join("");
}

function renderTasks() {
    const container = document.getElementById("taskList");
    const filtered = state.tasks.filter((t) => {
        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "active" && !t.done) ||
            (currentFilter === "done" && t.done);
        const matchesSearch = t.title.toLowerCase().includes(searchQuery);
        return matchesFilter && matchesSearch;
    });

    if (!filtered.length) {
        container.innerHTML = `<p class="empty-state">No tasks here yet.</p>`;
        return;
    }

    container.innerHTML = filtered
        .map(
            (t) => `
      <div class="item-card">
        <div class="item-left">
          <button class="check-circle ${t.done ? "done" : ""}" onclick="toggleTask(${t.id})">${t.done ? "✓" : ""}</button>
          <div>
            <div class="item-title ${t.done ? "done" : ""}">${escapeHtml(t.title)}</div>
            <div class="item-meta">${t.category} • ${t.priority}</div>
          </div>
        </div>
        <button class="delete-btn" onclick="deleteTask(${t.id})" aria-label="Delete task">×</button>
      </div>`
        )
        .join("");
}

function renderHabits() {
    const container = document.getElementById("habitList");
    if (!state.habits.length) {
        container.innerHTML = `<p class="empty-state">Add one small daily habit to start.</p>`;
        return;
    }
    container.innerHTML = state.habits
        .map(
            (h) => `
      <div class="item-card">
        <div class="item-left">
          <button class="check-circle ${h.done ? "done" : ""}" onclick="toggleHabit(${h.id})">${h.done ? "✓" : ""}</button>
          <span class="item-title ${h.done ? "done" : ""}">${escapeHtml(h.title)}</span>
        </div>
        <button class="delete-btn" onclick="deleteHabit(${h.id})" aria-label="Delete habit">×</button>
      </div>`
        )
        .join("");
}

function renderGoals() {
    const container = document.getElementById("goalList");
    if (!state.goals.length) {
        container.innerHTML = `<p class="empty-state">No goals added yet.</p>`;
        return;
    }
    container.innerHTML = state.goals
        .map(
            (g) => `
      <div class="item-card">
        <div class="item-left">
          <span class="item-title">✦ ${escapeHtml(g.title)}</span>
        </div>
        <button class="delete-btn" onclick="deleteGoal(${g.id})" aria-label="Delete goal">×</button>
      </div>`
        )
        .join("");
}

window.toggleTask = (id) => {
    const task = state.tasks.find((t) => t.id === id);
    if (task) task.done = !task.done;
    saveState();
    renderAll();
};

window.deleteTask = (id) => {
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveState();
    renderAll();
};

window.toggleHabit = (id) => {
    const habit = state.habits.find((h) => h.id === id);
    if (habit) habit.done = !habit.done;
    saveState();
    renderAll();
};

window.deleteHabit = (id) => {
    state.habits = state.habits.filter((h) => h.id !== id);
    saveState();
    renderAll();
};

window.deleteGoal = (id) => {
    state.goals = state.goals.filter((g) => g.id !== id);
    saveState();
    renderAll();
};

function setupCoach() {
    const form = document.getElementById("chatForm");
    const input = document.getElementById("chatInput");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        handleCoachMessage(text);
        input.value = "";
    });

    document.querySelectorAll(".chip").forEach((chip) => {
        chip.addEventListener("click", () => handleCoachMessage(chip.dataset.prompt));
    });
}

function handleCoachMessage(text) {
    const box = document.getElementById("chatMessages");
    box.innerHTML += `<div class="msg user">${escapeHtml(text)}</div>`;

    const lower = text.toLowerCase();
    const doneCount = state.tasks.filter((t) => t.done).length;
    const openCount = state.tasks.filter((t) => !t.done).length;
    let reply = "Take it one step at a time—pick just one small task and give it 15 calm minutes.";

    if (lower.includes("overwhelm")) {
        reply = `You have ${openCount} open task(s). Pick the single most important one, pause the rest for later, and breathe.`;
    } else if (lower.includes("focus")) {
        reply = "Silence notifications, set a 25-minute timer, and finish one small item before checking anything else.";
    } else if (lower.includes("progress")) {
        reply = `So far you've completed ${doneCount} task(s) and kept ${state.habits.filter((h) => h.done).length} habit(s) today. Keep going!`;
    }

    box.innerHTML += `<div class="msg bot">${reply}</div>`;
    box.scrollTop = box.scrollHeight;
}

function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[m]));
}

init();
