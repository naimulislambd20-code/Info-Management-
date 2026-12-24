
// My Notes Workspace

let notes = JSON.parse(localStorage.getItem("myNotes")) || [];
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];
let trash = JSON.parse(localStorage.getItem("myTrash")) || [];

function saveData() {
    localStorage.setItem("myNotes", JSON.stringify(notes));
    localStorage.setItem("myTasks", JSON.stringify(tasks));
    localStorage.setItem("myTrash", JSON.stringify(trash));
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.add("hidden");
    });

    document.getElementById(pageId).classList.remove("hidden");
    renderAll();
}

function toggleTheme() {
    document.body.classList.toggle("dark");

    localStorage.setItem(
        "darkMode",
        document.body.classList.contains("dark")
    );
}

function addNote() {
    const title = document.getElementById("noteTitle").value.trim();
    const body = document.getElementById("noteBody").value.trim();

    if (!title || !body) {
        alert("Please enter both title and note.");
        return;
    }

    notes.unshift({
        id: Date.now(),
        title: title,
        body: body,
        date: new Date().toLocaleString()
    });

    saveData();

    document.getElementById("noteTitle").value = "";
    document.getElementById("noteBody").value = "";

    renderAll();
    alert("Note saved successfully!");
}

function addTask() {
    const title = document.getElementById("taskTitle").value.trim();
    const date = document.getElementById("taskDate").value;

    if (!title) {
        alert("Please enter a task.");
        return;
    }

    tasks.unshift({
        id: Date.now(),
        title: title,
        date: date,
        completed: false
    });

    saveData();

    document.getElementById("taskTitle").value = "";
    document.getElementById("taskDate").value = "";

    renderAll();
    alert("Task added successfully!");
}

function deleteNote(id) {
    const note = notes.find(item => item.id === id);
    if (!note) return;

    trash.unshift({
        ...note,
        type: "note"
    });

    notes = notes.filter(item => item.id !== id);
    saveData();
    renderAll();
}

function deleteTask(id) {
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    trash.unshift({
        ...task,
        type: "task"
    });

    tasks = tasks.filter(item => item.id !== id);
    saveData();
    renderAll();
}

function restoreItem(id) {
    const item = trash.find(entry => entry.id === id);
    if (!item) return;

    if (item.type === "note") {
        const { type, ...note } = item;
        notes.unshift(note);
    } else {
        const { type, ...task } = item;
        tasks.unshift(task);
    }

    trash = trash.filter(entry => entry.id !== id);
    saveData();
    renderAll();
}

function permanentlyDelete(id) {
    if (!confirm("Permanently delete this item?")) return;

    trash = trash.filter(item => item.id !== id);
    saveData();
    renderAll();
}

function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveData();
    renderAll();
}

function renderAll() {
    const notesList = document.getElementById("notesList");
    const tasksList = document.getElementById("tasksList");
    const trashList = document.getElementById("trashList");

    notesList.innerHTML = notes.map(note => `
        <div class="item-card">
            <h3>${escapeHTML(note.title)}</h3>
            <p>${escapeHTML(note.body).replace(/\n/g, "<br>")}</p>
            <small>${escapeHTML(note.date)}</small><br>
            <button onclick="deleteNote(${note.id})">Move to Trash</button>
        </div>
    `).join("") || "<p>No notes yet.</p>";

    tasksList.innerHTML = tasks.map(task => `
        <div class="item-card">
            <h3>${escapeHTML(task.title)}</h3>
            <p>Due: ${escapeHTML(task.date || "No deadline")}</p>
            <p>${task.completed ? "Completed" : "Pending"}</p>
            <button onclick="toggleTask(${task.id})">
                ${task.completed ? "Undo" : "Complete"}
            </button>
            <button onclick="deleteTask(${task.id})">Move to Trash</button>
        </div>
    `).join("") || "<p>No tasks yet.</p>";

    trashList.innerHTML = trash.map(item => `
        <div class="item-card">
            <h3>${escapeHTML(item.title)}</h3>
            <p>Type: ${item.type}</p>
            <button onclick="restoreItem(${item.id})">Restore</button>
            <button onclick="permanentlyDelete(${item.id})">Delete Forever</button>
        </div>
    `).join("") || "<p>Trash is empty.</p>";

    document.getElementById("totalNotes").textContent = notes.length;
    document.getElementById("totalTasks").textContent = tasks.length;
    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.completed).length;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Restore theme and show dashboard
if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

renderAll();
