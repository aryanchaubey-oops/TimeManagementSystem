document.addEventListener("DOMContentLoaded", function () {
    const categorySelect = document.getElementById("category");
    if (!categorySelect) return;

    const defaultCategories = ["Study", "Coding", "NSS", "Travel", "Work", "Personal", "Health"];
    const savedCategories = JSON.parse(localStorage.getItem("categories")) || [];

    const allCategories = [...defaultCategories];
    savedCategories.forEach((cat) => {
        const name = typeof cat === "string" ? cat : cat.name;
        if (name && !allCategories.some((item) => item.toLowerCase() === name.toLowerCase())) {
            allCategories.push(name);
        }
    });

    allCategories.forEach((catName) => {
        const option = document.createElement("option");
        option.value = catName;
        option.textContent = catName;
        categorySelect.appendChild(option);
    });

    const nameInput = document.getElementById("taskName");
    const descInput = document.getElementById("description");
    const deadlineInput = document.getElementById("deadline");
    const importanceInput = document.getElementById("importance");
    const smartPlanBox = document.getElementById("smartPlanBox");
    const reminderTextEl = document.getElementById("suggestedReminderText");
    const planTypeEl = document.getElementById("smartPlanTypeLabel");
    const stepsListEl = document.getElementById("smartPlanStepsList");

    async function refreshSmartPlanPreview() {
        if (!smartPlanBox || !reminderTextEl || !stepsListEl) return;

        const payload = {
            name: nameInput ? nameInput.value.trim() : "",
            description: descInput ? descInput.value.trim() : "",
            category: categorySelect.value,
            deadline: deadlineInput ? deadlineInput.value : "",
            importance: importanceInput ? (Number(importanceInput.value) || ({critical:5,high:4,medium:3,low:1}[String(importanceInput.value||"").toLowerCase()] ?? 2)) : 2
        };

        if (!payload.category && !payload.deadline && !payload.name) {
            smartPlanBox.style.display = "none";
            return;
        }

        try {
            const res = await fetch("http://localhost:8080/api/tasks/smart-plan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!res.ok) return;

            const data = await res.json();
            reminderTextEl.textContent = data.suggestedReminder || "";
            if (planTypeEl) {
                planTypeEl.textContent = data.planType ? "Plan Type: " + data.planType : "";
            }

            stepsListEl.innerHTML = "";
            (data.steps || []).forEach((step) => {
                const li = document.createElement("li");
                li.textContent = step;
                stepsListEl.appendChild(li);
            });

            smartPlanBox.style.display = "block";
        } catch (err) {
            // Backend offline ho toh silently skip karein
        }
    }

    [categorySelect, nameInput, descInput, deadlineInput, importanceInput].forEach((el) => {
        if (el) {
            el.addEventListener("change", refreshSmartPlanPreview);
            el.addEventListener("input", refreshSmartPlanPreview);
        }
    });
});

