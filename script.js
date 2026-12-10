const DEFAULT_TOPICS = [
    "Array / String",
    "Two Pointers",
    "Sliding Window",
    "Matrix",
    "Hashmap",
    "Intervals",
    "Stack",
    "Linked List",
    "Binary Tree General",
    "Binary Tree BFS",
    "Binary Search Tree",
    "Binary Tree DFS",
    "Graphs",
    "Advanced Graphs",
    "Heap / Priority Queue",
    "Backtracking",
    "Trie",
    "Divide and Conquer",
    "Kadane's Algorithm",
    "Binary Search",
    "Bit Manipulation",
    "Math",
    "1D DP",
    "Multidimensional DP",
    "Uncategorized"
];

// STORAGE

let topics = JSON.parse(localStorage.getItem("dsaTopics")) || [
    ...DEFAULT_TOPICS
];

let problems = JSON.parse(localStorage.getItem("dsaProblems")) || [];

problems.forEach(problem => {
    if (!problem.topic || !topics.includes(problem.topic)) {
        problem.topic = "Uncategorized";
    }
});

let activeFilters = {
    Easy: "All",
    Medium: "All",
    Hard: "All"
};

function saveProblems() {
    localStorage.setItem("dsaProblems", JSON.stringify(problems));
}

function saveTopics() {
    localStorage.setItem("dsaTopics", JSON.stringify(topics));
}

// HTML SAFETY

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// MODAL SYSTEM

function closeModal() {
    document.getElementById("modalRoot").innerHTML = "";
}

function openModal(title, body, onSubmit, submitText = "Save") {
    const root = document.getElementById("modalRoot");

    root.innerHTML = `
        <div class="modal-overlay">
            <div class="modal">
                <div class="modal-close">
                    <button type="button" id="closeModalBtn">✕</button>
                </div>

                <h2>${escapeHtml(title)}</h2>

                <form class="modal-form" id="modalForm">
                    ${body}

                    <div class="modal-actions">
                        <button type="button"
                            class="modal-cancel"
                            id="cancelModalBtn">
                            Cancel
                        </button>

                        <button type="submit" class="modal-save">
                            ${escapeHtml(submitText)}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    root.querySelector("#closeModalBtn").addEventListener(
        "click", closeModal
    );

    root.querySelector("#cancelModalBtn").addEventListener(
        "click", closeModal
    );

    root.querySelector(".modal-overlay").addEventListener(
        "click", event => {
            if (event.target.classList.contains("modal-overlay")) {
                closeModal();
            }
        }
    );

    root.querySelector("#modalForm").addEventListener(
        "submit", event => {
            event.preventDefault();

            if (onSubmit(event.currentTarget) !== false) {
                closeModal();
            }
        }
    );
}

// FORM HELPERS

function difficultyOptions(selected = "Easy") {
    return ["Easy", "Medium", "Hard"].map(value => `
        <option value="${value}"
            ${value === selected ? "selected" : ""}>
            ${value}
        </option>
    `).join("");
}

function topicOptions(selected = "Uncategorized") {
    return topics.map(topic => `
        <option value="${escapeHtml(topic)}"
            ${topic === selected ? "selected" : ""}>
            ${escapeHtml(topic)}
        </option>
    `).join("");
}

function positionOptions(selected = "bottom") {
    const positions = [
        ["top", "Top"],
        ["middle", "Middle"],
        ["bottom", "Bottom"]
    ];

    return positions.map(([value, label]) => `
        <label class="radio-option">
            <input type="radio" name="position"
                value="${value}"
                ${value === selected ? "checked" : ""}
                required>
            <span>${label}</span>
        </label>
    `).join("");
}

function problemFormFields(problem = {}) {
    const difficulty = problem.difficulty || "Easy";
    const topic = problem.topic || "Uncategorized";

    return `
        <div class="form-group">
            <label for="problemNumber">LeetCode Number</label>
            <input
                id="problemNumber"
                name="number"
                type="text"
                inputmode="numeric"
                placeholder="Example: 124"
                value="${escapeHtml(problem.number || "")}"
                required>
        </div>

        <div class="form-group">
            <label for="problemName">Problem Name</label>
            <input
                id="problemName"
                name="name"
                type="text"
                placeholder="Enter problem name"
                value="${escapeHtml(problem.name || "")}"
                required>
        </div>

        <div class="form-group">
            <label for="problemDifficulty">Difficulty</label>
            <select id="problemDifficulty" name="difficulty" required>
                ${difficultyOptions(difficulty)}
            </select>
        </div>

        <div class="form-group">
            <label for="problemTopic">Topic</label>
            <select id="problemTopic" name="topic" required>
                ${topicOptions(topic)}
            </select>
        </div>
    `;
}

function positionField(selected = "bottom") {
    return `
        <div class="form-group">
            <label>Position</label>
            <div class="radio-options">
                ${positionOptions(selected)}
            </div>
        </div>
    `;
}

// INSERT PROBLEM

function insertProblem(problem, position) {
    problems = problems.filter(p => p.id !== problem.id);

    let sameDifficulty = problems.filter(
        p => p.difficulty === problem.difficulty
    );

    let otherProblems = problems.filter(
        p => p.difficulty !== problem.difficulty
    );

    if (position === "top") {
        sameDifficulty.unshift(problem);
    } else if (position === "middle") {
        let middle = Math.ceil(sameDifficulty.length / 2);
        sameDifficulty.splice(middle, 0, problem);
    } else {
        sameDifficulty.push(problem);
    }

    problems = [...otherProblems, ...sameDifficulty];

    saveProblems();
    renderProblems();
}

// ADD PROBLEM

function addProblem() {
    openModal(
        "Add New Problem",
        problemFormFields() + positionField(),
        form => {
            const data = new FormData(form);

            const number = data.get("number").trim();
            const name = data.get("name").trim();
            const difficulty = data.get("difficulty");
            const topic = data.get("topic");
            const position = data.get("position");

            if (problems.some(p => p.number === number)) {
                alert("This problem number already exists.");
                return false;
            }

            if (!number || !name) {
                alert("Please fill in all fields.");
                return false;
            }

            const problem = {
                id: Date.now(),
                number,
                name,
                difficulty,
                topic,
                completed: false
            };

            insertProblem(problem, position);
        },
        "Add Problem"
    );
}

// ADD TOPIC

function addTopic() {
    openModal(
        "Add New Topic",
        `
            <div class="form-group">
                <label for="newTopic">Topic Name</label>
                <input
                    id="newTopic"
                    name="topic"
                    type="text"
                    placeholder="Example: Greedy"
                    required>
            </div>
        `,
        form => {
            const topic = new FormData(form).get("topic").trim();

            if (!topic) return false;

            if (topics.some(
                t => t.toLowerCase() === topic.toLowerCase()
            )) {
                alert("This topic already exists.");
                return false;
            }

            topics.splice(topics.length - 1, 0, topic);

            saveTopics();
            renderProblems();
        },
        "Add Topic"
    );
}

// MANAGE CUSTOM TOPICS

function manageTopics() {
    const customTopics = topics.filter(
        topic => !DEFAULT_TOPICS.includes(topic)
    );

    if (customTopics.length === 0) {
        alert("You have no custom topics yet.");
        return;
    }

    openModal(
        "Manage Custom Topics",
        `
            <div class="form-group">
                <label for="managedTopic">Select Topic</label>
                <select id="managedTopic" name="topic">
                    ${customTopics.map(topic => `
                        <option value="${escapeHtml(topic)}">
                            ${escapeHtml(topic)}
                        </option>
                    `).join("")}
                </select>
            </div>

            <div class="form-group">
                <label for="topicAction">Action</label>
                <select id="topicAction" name="action">
                    <option value="rename">Rename</option>
                    <option value="delete">Delete</option>
                </select>
            </div>

            <div class="form-group" id="renameGroup">
                <label for="renamedTopic">New Topic Name</label>
                <input
                    id="renamedTopic"
                    name="newTopic"
                    type="text"
                    placeholder="Enter new name">
            </div>
        `,
        form => {
            const data = new FormData(form);
            const oldTopic = data.get("topic");
            const action = data.get("action");
            const newTopic = data.get("newTopic").trim();

            if (action === "rename") {
                if (!newTopic) {
                    alert("Enter a new topic name.");
                    return false;
                }

                if (topics.some(
                    t => t.toLowerCase() === newTopic.toLowerCase()
                )) {
                    alert("This topic already exists.");
                    return false;
                }

                renameTopic(oldTopic, newTopic);
            } else {
                if (!confirm(
                    `Delete "${oldTopic}"? Its problems will move to Uncategorized.`
                )) {
                    return false;
                }

                deleteTopic(oldTopic);
            }
        },
        "Apply"
    );

    const actionSelect = document.getElementById("topicAction");
    const renameGroup = document.getElementById("renameGroup");

    actionSelect.addEventListener("change", () => {
        renameGroup.style.display =
            actionSelect.value === "rename" ? "flex" : "none";
    });
}

function renameTopic(oldTopic, newTopic) {
    topics = topics.map(t =>
        t === oldTopic ? newTopic : t
    );

    problems.forEach(problem => {
        if (problem.topic === oldTopic) {
            problem.topic = newTopic;
        }
    });

    Object.keys(activeFilters).forEach(difficulty => {
        if (activeFilters[difficulty] === oldTopic) {
            activeFilters[difficulty] = newTopic;
        }
    });

    saveTopics();
    saveProblems();
    renderProblems();
}

function deleteTopic(topic) {
    topics = topics.filter(t => t !== topic);

    problems.forEach(problem => {
        if (problem.topic === topic) {
            problem.topic = "Uncategorized";
        }
    });

    Object.keys(activeFilters).forEach(difficulty => {
        if (activeFilters[difficulty] === topic) {
            activeFilters[difficulty] = "All";
        }
    });

    saveTopics();
    saveProblems();
    renderProblems();
}

// COMPLETE / UNDO

function completeProblem(id) {
    const problem = problems.find(p => p.id === id);
    if (!problem) return;

    // Completed problem: clicking Undo changes it to pending.
    if (problem.completed) {
        problem.completed = false;
        saveProblems();
        renderProblems();
        return;
    }

    // Pending problem: ask for difficulty and position.
    openModal(
        "Complete Problem",
        `
            <div class="form-group">
                <label for="nextDifficulty">Difficulty</label>
                <select id="nextDifficulty" name="difficulty">
                    ${difficultyOptions(problem.difficulty)}
                </select>
            </div>

            ${positionField()}
        `,
        form => {
            const data = new FormData(form);

            problem.completed = true;
            problem.difficulty = data.get("difficulty");

            insertProblem(problem, data.get("position"));
        },
        "Mark as Completed"
    );
}

// MOVE PROBLEM

function moveProblem(id) {
    const problem = problems.find(p => p.id === id);
    if (!problem) return;

    openModal(
        "Move Problem",
        `
            <div class="form-group">
                <label for="moveDifficulty">Destination Difficulty</label>
                <select id="moveDifficulty" name="difficulty">
                    ${difficultyOptions(problem.difficulty)}
                </select>
            </div>

            ${positionField()}
        `,
        form => {
            const data = new FormData(form);

            problem.difficulty = data.get("difficulty");

            insertProblem(problem, data.get("position"));
        },
        "Move Problem"
    );
}

// EDIT PROBLEM

function editProblem(id) {
    const problem = problems.find(p => p.id === id);
    if (!problem) return;

    openModal(
        "Edit Problem",
        problemFormFields(problem),
        form => {
            const data = new FormData(form);

            const number = data.get("number").trim();
            const name = data.get("name").trim();

            if (!number || !name) {
                alert("Please fill in all fields.");
                return false;
            }

            if (problems.some(
                p => p.id !== id && p.number === number
            )) {
                alert("That problem number already exists.");
                return false;
            }

            const changedDifficulty =
                problem.difficulty !== data.get("difficulty");

            problem.number = number;
            problem.name = name;
            problem.difficulty = data.get("difficulty");
            problem.topic = data.get("topic");

            if (changedDifficulty) {
                insertProblem(problem, "bottom");
            } else {
                saveProblems();
                renderProblems();
            }
        },
        "Save Changes"
    );
}

// DELETE PROBLEM

function deleteProblem(id) {
    if (!confirm("Delete this problem?")) return;

    problems = problems.filter(p => p.id !== id);

    saveProblems();
    renderProblems();
}

// TOPIC FILTERS

function renderTopicFilters(difficulty) {
    const container = document.getElementById(
        difficulty.toLowerCase() + "Topics"
    );

    container.innerHTML = "";

    const allButton = document.createElement("button");

    allButton.className =
        "topic-chip" +
        (activeFilters[difficulty] === "All" ? " active" : "");

    allButton.textContent =
        `All (${problems.filter(
            p => p.difficulty === difficulty
        ).length})`;

    allButton.addEventListener("click", () => {
        activeFilters[difficulty] = "All";
        renderProblems();
    });

    container.appendChild(allButton);

    topics.forEach(topic => {
        const count = problems.filter(
            p => p.difficulty === difficulty && p.topic === topic
        ).length;

        const button = document.createElement("button");

        button.className =
            "topic-chip" +
            (activeFilters[difficulty] === topic ? " active" : "");

        button.textContent = `${topic} (${count})`;

        button.addEventListener("click", () => {
            activeFilters[difficulty] = topic;
            renderProblems();
        });

        container.appendChild(button);
    });
}

// PROBLEM CARDS

function createProblemCard(problem) {
    const card = document.createElement("div");

    card.className =
        "problem" + (problem.completed ? " done" : "");

    const title = document.createElement("div");
    title.className = "problem-title";
    title.textContent = problem.name;

    const number = document.createElement("div");
    number.className = "problem-number";
    number.textContent = "LeetCode #" + problem.number;

    const topic = document.createElement("div");
    topic.className = "problem-topic";
    topic.textContent = problem.topic;

    // Actual problem status
    const status = document.createElement("div");
    status.className = problem.completed
        ? "problem-status status-completed"
        : "problem-status status-pending";

    status.textContent = problem.completed
        ? "Completed"
        : "Pending";

    const actions = document.createElement("div");
    actions.className = "actions";

    // Completion action
    const completeBtn = document.createElement("button");
    completeBtn.className = "complete-btn";

    completeBtn.textContent = problem.completed
        ? "Undo"
        : "Mark Completed";

    completeBtn.addEventListener("click", () => {
        completeProblem(problem.id);
    });

    const moveBtn = document.createElement("button");
    moveBtn.textContent = "Move";

    moveBtn.addEventListener("click", () => {
        moveProblem(problem.id);
    });

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";

    editBtn.addEventListener("click", () => {
        editProblem(problem.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";

    deleteBtn.addEventListener("click", () => {
        deleteProblem(problem.id);
    });

    actions.append(
        completeBtn,
        moveBtn,
        editBtn,
        deleteBtn
    );

    card.append(
        title,
        number,
        topic,
        status,
        actions
    );

    return card;
}

// RENDER PROBLEMS

function renderProblems() {
    const difficulties = ["Easy", "Medium", "Hard"];

    difficulties.forEach(difficulty => {
        const container = document.getElementById(
            difficulty.toLowerCase() + "List"
        );

        const matching = problems.filter(
            p => p.difficulty === difficulty
        );

        const selectedTopic = activeFilters[difficulty];

        const filtered = selectedTopic === "All"
            ? matching
            : matching.filter(p => p.topic === selectedTopic);

        container.innerHTML = "";

        renderTopicFilters(difficulty);

        if (filtered.length === 0) {
            container.innerHTML =
                '<div class="empty">No problems in this category</div>';
        }

        filtered.forEach(problem => {
            container.appendChild(createProblemCard(problem));
        });
    });

    updateSummary();
}

// COUNTERS

function updateSummary() {
    const total = problems.length;

    const completed = problems.filter(
        p => p.completed
    ).length;

    const pending = total - completed;

    document.getElementById("totalCount").textContent = total;
    document.getElementById("completedCount").textContent = completed;
    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("easyCount").textContent =
        problems.filter(p => p.difficulty === "Easy").length;

    document.getElementById("mediumCount").textContent =
        problems.filter(p => p.difficulty === "Medium").length;

    document.getElementById("hardCount").textContent =
        problems.filter(p => p.difficulty === "Hard").length;
}

// INITIALIZE

saveTopics();
saveProblems();
renderProblems();
