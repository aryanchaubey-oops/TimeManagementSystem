function mapImportanceToNumber(val) {
    if (!isNaN(Number(val)) && String(val).trim() !== "") return Number(val);
    switch (String(val || "").trim().toLowerCase()) {
        case "critical": return 5;
        case "high": return 4;
        case "medium": return 3;
        case "low": return 1;
        default: return 2;
    }
}

const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) {
    window.location.href = "login.html";
}

const tasksUserName = document.getElementById("tasksUserName");
if (tasksUserName && currentUser) {
    tasksUserName.textContent = currentUser.name;
}

async function fetchUserTasks() {
    try {
        const response = await fetch(`/api/tasks?email=${encodeURIComponent(currentUser.email)}`);
        if (!response.ok) throw new Error("Failed to fetch tasks");
        return await response.json();
    } catch (error) {
        console.error("Error fetching tasks:", error);
        return [];
    }
}

function formatTime(totalSeconds) {
    totalSeconds = Math.floor(totalSeconds || 0);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return String(hours).padStart(2, "0") + ":" +
           String(minutes).padStart(2, "0") + ":" +
           String(seconds).padStart(2, "0");
}

function populateCategoryFilter() {
    const categoryFilter = document.getElementById("categoryFilter");
    if (!categoryFilter) return;

    const currentValue = categoryFilter.value || "ALL";
    const defaults = ["Study", "Coding", "NSS", "Travel", "Work", "Personal", "Health"];
    const saved = JSON.parse(localStorage.getItem("categories")) || [];
    const all = [...defaults];

    saved.forEach(c => {
        const name = typeof c === "string" ? c : c.name;
        if (name && !all.some(x => x.toLowerCase() === name.toLowerCase())) {
            all.push(name);
        }
    });

    categoryFilter.innerHTML = `<option value="ALL">All Categories</option>`;
    all.forEach(name => {
        const opt = document.createElement("option");
        opt.value = name;
        opt.textContent = name;
        categoryFilter.appendChild(opt);
    });
    categoryFilter.value = currentValue;
}

async function displayTasks() {
    const taskList = document.getElementById("taskList");
    if (!taskList) return;

    let userTasks = await fetchUserTasks();

    const searchInput = document.getElementById("searchTask");
    const priorityFilter = document.getElementById("priorityFilter");
    const statusFilter = document.getElementById("statusFilter");
    const categoryFilter = document.getElementById("categoryFilter");

    const searchText = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const selectedPriority = priorityFilter ? priorityFilter.value : "ALL";
    const selectedStatus = statusFilter ? statusFilter.value : "ALL";
    const selectedCategory = categoryFilter ? categoryFilter.value : "ALL";

    userTasks = userTasks.filter(task => {
        const matchesSearch = !searchText || (task.name && task.name.toLowerCase().includes(searchText));
        const matchesPriority = selectedPriority === "ALL" || (task.priority && task.priority.toLowerCase() === selectedPriority.toLowerCase());
        const matchesStatus = selectedStatus === "ALL" || (task.status && task.status.toLowerCase() === selectedStatus.toLowerCase());
        const matchesCategory = selectedCategory === "ALL" || (task.category && task.category.toLowerCase() === selectedCategory.toLowerCase());
        return matchesSearch && matchesPriority && matchesStatus && matchesCategory;
    });

    const taskCount = document.getElementById("taskCount");
    if (taskCount) {
        taskCount.textContent = userTasks.length + (userTasks.length === 1 ? " task" : " tasks");
    }

    if (userTasks.length === 0) {
        taskList.innerHTML = `<tr><td colspan="7" class="empty-task-message">No tasks found.</td></tr>`;
        return;
    }

    taskList.innerHTML = "";

    userTasks.forEach(task => {
        const row = document.createElement("tr");
        const priorityVal = (task.priority || "LOW").toLowerCase();
        const priorityClass = "priority-" + priorityVal;
        const currentTime = (task.timeSpentMinutes || 0) * 60;

        row.innerHTML = `
            <td>
                <strong>${task.name}</strong>
                ${task.description ? `<br><small class="task-description">${task.description}</small>` : ""}
            </td>
            <td>${task.category || "General"}</td>
            <td><span class="priority-badge ${priorityClass}">${task.priority || "LOW"}</span></td>
            <td>${task.deadline || "-"}</td>
            <td><span class="status-badge">${task.status || "PENDING"}</span></td>
            <td>
                <div class="time-tracking">
                    <strong>${formatTime(currentTime)}</strong>
                    <div>
                        <button class="action-button start-button" onclick="addTime(${task.id})">+ 10m</button>
                    </div>
                </div>
            </td>
            <td>
                <div class="task-actions">
                    <button class="action-button edit-button" onclick="editTask(${task.id})">Edit</button>
                    <button class="action-button delete-button" onclick="deleteTask(${task.id})">Delete</button>
                </div>
            </td>
        `;
        taskList.appendChild(row);
    });
}

const addTaskForm = document.getElementById("addTaskForm");
if (addTaskForm) {
    addTaskForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("taskName").value.trim();
        const description = (document.getElementById("taskDescription") || document.getElementById("description"))?.value.trim() || "";
        const category = document.getElementById("category").value;
        const deadline = document.getElementById("deadline").value;
        const importance = mapImportanceToNumber(document.getElementById("importance").value);
        const reminderEl = document.getElementById("reminderAt");
        const reminderAt = reminderEl ? reminderEl.value.trim() : "";

        const newTask = {
            name,
            description,
            category,
            deadline,
            importance,
            reminderAt,
            status: "PENDING",
            userEmail: currentUser.email
        };

        try {
            const response = await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newTask)
            });

            if (!response.ok) throw new Error("Failed to create task");

            alert("Task added successfully to Database!");
            window.location.href = "tasks.html";
        } catch (error) {
            alert("Error: " + error.message);
        }
    });
}

async function addTime(taskId) {
    try {
        const response = await fetch(`/api/tasks/${taskId}/add-time?minutes=10`, {
            method: "PUT"
        });
        if (!response.ok) throw new Error("Failed to add time");
        await displayTasks();
    } catch (error) {
        alert("Error: " + error.message);
    }
}

function editTask(taskId) {
    localStorage.setItem("editTaskId", taskId);
    window.location.href = "edit-task.html";
}

async function deleteTask(taskId) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
        const response = await fetch(`/api/tasks/${taskId}`, {
            method: "DELETE"
        });
        if (!response.ok) throw new Error("Failed to delete task");
        await displayTasks();
    } catch (error) {
        alert("Error: " + error.message);
    }
}

function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

["searchTask", "priorityFilter", "statusFilter", "categoryFilter"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
        el.addEventListener("input", displayTasks);
        el.addEventListener("change", displayTasks);
    }
});

const clearBtn = document.getElementById("clearFilters");
if (clearBtn) {
    clearBtn.addEventListener("click", () => {
        const s = document.getElementById("searchTask");
        const p = document.getElementById("priorityFilter");
        const st = document.getElementById("statusFilter");
        const c = document.getElementById("categoryFilter");
        if (s) s.value = "";
        if (p) p.value = "ALL";
        if (st) st.value = "ALL";
        if (c) c.value = "ALL";
        displayTasks();
    });
}

populateCategoryFilter();
displayTasks();
// ========================================
// EDIT TASK LOAD & UPDATE (PUT /api/tasks/{id})
// ========================================
function mapNumberToImportanceLabel(num) {
    const n = Number(num);
    if (n >= 5) return "Critical";
    if (n >= 4) return "High";
    if (n >= 2) return "Medium";
    return "Low";
}

async function initEditTaskPage() {
    const editForm = document.getElementById("editTaskForm");
    if (!editForm) return;

    const taskId = localStorage.getItem("editTaskId");
    if (!taskId) {
        window.location.href = "tasks.html";
        return;
    }

    const catSelect = document.getElementById("editCategory");
    if (catSelect) {
        const defaults = ["Study", "Coding", "NSS", "Travel", "Work", "Personal", "Health"];
        const saved = JSON.parse(localStorage.getItem("categories")) || [];
        const all = [...defaults];
        saved.forEach(c => {
            const name = typeof c === "string" ? c : c.name;
            if (name && !all.some(x => x.toLowerCase() === name.toLowerCase())) {
                all.push(name);
            }
        });
        catSelect.innerHTML = `<option value="">Select category</option>`;
        all.forEach(name => {
            const opt = document.createElement("option");
            opt.value = name;
            opt.textContent = name;
            catSelect.appendChild(opt);
        });
    }

    try {
        const res = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`);
        if (!res.ok) throw new Error("Task not found");
        const task = await res.json();

        const nameEl = document.getElementById("editTaskName");
        const descEl = document.getElementById("editDescription");
        const deadlineEl = document.getElementById("editDeadline");
        const impEl = document.getElementById("editImportance");
        const statusEl = document.getElementById("editStatus");

        if (nameEl) nameEl.value = task.name || "";
        if (descEl) descEl.value = task.description || "";
        if (catSelect && task.category) catSelect.value = task.category;
        if (deadlineEl && task.deadline) deadlineEl.value = task.deadline;
        if (impEl) impEl.value = mapNumberToImportanceLabel(task.importance);
        if (statusEl && task.status) {
            const matched = Array.from(statusEl.options).find(
                o => o.value.toUpperCase().replace(/\s+/g, "_") === String(task.status).toUpperCase().replace(/\s+/g, "_")
            );
            if (matched) statusEl.value = matched.value;
        }
    } catch (err) {
        alert("Error loading task: " + err.message);
        window.location.href = "tasks.html";
        return;
    }

    editForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const updatedTask = {
            name: document.getElementById("editTaskName").value.trim(),
            description: document.getElementById("editDescription").value.trim(),
            category: document.getElementById("editCategory").value,
            deadline: document.getElementById("editDeadline").value,
            importance: mapImportanceToNumber(document.getElementById("editImportance").value),
            status: document.getElementById("editStatus").value,
            userEmail: currentUser.email
        };

        try {
            const putRes = await fetch(`/api/tasks/${encodeURIComponent(taskId)}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updatedTask)
            });
            if (!putRes.ok) throw new Error("Failed to update task");

            localStorage.removeItem("editTaskId");
            alert("Task updated successfully!");
            window.location.href = "tasks.html";
        } catch (err) {
            alert("Error updating task: " + err.message);
        }
    });
}

initEditTaskPage();