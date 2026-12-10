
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

let topics = JSON.parse(localStorage.getItem("dsaTopics")) || [
    ...DEFAULT_TOPICS
];

let problems = JSON.parse(localStorage.getItem("dsaProblems")) || [];

// Keep older problem records compatible.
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

function askPosition() {
    let answer = prompt(
        "Position: Top, Middle, or Bottom?",
        "Bottom"
    );

    if (!answer) return null;

    answer = answer.trim().toLowerCase();

    if (!["top", "middle", "bottom"].includes(answer)) {
        alert("Enter Top, Middle, or Bottom.");
        return null;
    }

    return answer;
}

function askDifficulty(defaultValue = "Easy") {
    let difficulty = prompt(
        "Difficulty: Easy, Medium, or Hard",
        defaultValue
    );

    if (!difficulty) return null;

    difficulty = difficulty.trim().toLowerCase();

    difficulty =
        difficulty.charAt(0).toUpperCase() +
        difficulty.slice(1);

    if (!["Easy", "Medium", "Hard"].includes(difficulty)) {
        alert("Invalid difficulty.");
        return null;
    }

    return difficulty;
}

function askTopic(defaultValue = null) {
    let message = "Choose a topic by entering its number:\n\n";

    topics.forEach((topic, index) => {
        message += `${index + 1}. ${topic}\n`;
    });

    let defaultNumber = defaultValue
        ? topics.indexOf(defaultValue) + 1
        : 1;

    let answer = prompt(
        message,
        String(defaultNumber)
    );

    if (answer === null) return null;

    let index = Number(answer) - 1;

    if (
        !Number.isInteger(Number(answer)) ||
        index < 0 ||
        index >= topics.length
    ) {
        alert("Invalid topic selection.");
        return null;
    }

    return topics[index];
}

// Insert at the selected position within a difficulty.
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

// Add problem
function addProblem() {
    let number = prompt("Enter LeetCode problem number:");

    if (number === null || !number.trim()) return;

    number = number.trim();

    if (problems.some(p => p.number === number)) {
        alert("This problem number already exists.");
        return;
    }

    let name = prompt("Enter problem name:");

    if (name === null || !name.trim()) return;

    let difficulty = askDifficulty();
    if (!difficulty) return;

    let topic = askTopic();
    if (!topic) return;

    let position = askPosition();
    if (!position) return;

    let problem = {
        id: Date.now(),
        number: number,
        name: name.trim(),
        difficulty: difficulty,
        topic: topic,
        completed: false
    };

    insertProblem(problem, position);
}

// Add a custom topic
function addTopic() {
    let topic = prompt("Enter your new DSA topic:");

    if (!topic || !topic.trim()) return;

    topic = topic.trim();

    if (topics.some(t => t.toLowerCase() === topic.toLowerCase())) {
        alert("This topic already exists.");
        return;
    }

    topics.splice(topics.length - 1, 0, topic);

    saveTopics();
    renderProblems();

    alert("Topic added successfully.");
}

// Rename a custom topic
function renameTopic(oldTopic) {
    if (DEFAULT_TOPICS.includes(oldTopic)) {
        alert("Default topics cannot be renamed.");
        return;
    }

    let newTopic = prompt("Enter new topic name:", oldTopic);

    if (!newTopic || !newTopic.trim()) return;

    newTopic = newTopic.trim();

    if (topics.some(
        t => t.toLowerCase() === newTopic.toLowerCase()
    )) {
        alert("This topic already exists.");
        return;
    }

    topics = topics.map(t =>
        t === oldTopic ? newTopic : t
    );

    problems.forEach(p => {
        if (p.topic === oldTopic) {
            p.topic = newTopic;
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

// Delete a custom topic
function deleteTopic(topic) {
    if (DEFAULT_TOPICS.includes(topic)) {
        alert("Default topics cannot be deleted.");
        return;
    }

    if (!confirm(
        `Delete "${topic}"? Its problems will move to Uncategorized.`
    )) return;

    topics = topics.filter(t => t !== topic);

    problems.forEach(p => {
        if (p.topic === topic) {
            p.topic = "Uncategorized";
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

// Manage topics
function manageTopics() {
    let customTopics = topics.filter(
        t => !DEFAULT_TOPICS.includes(t)
    );

    if (customTopics.length === 0) {
        alert("You have no custom topics yet. Use Add Topic first.");
        return;
    }

    let message = "Your custom topics:\n\n";

    customTopics.forEach((topic, index) => {
        message += `${index + 1}. ${topic}\n`;
    });

    let choice = prompt(
        message +
        "\nEnter a topic number to rename it, or Cancel to exit."
    );

    if (choice === null || !choice.trim()) return;

    let index = Number(choice) - 1;

    if (
        !Number.isInteger(Number(choice)) ||
        index < 0 ||
        index >= customTopics.length
    ) {
        alert("Invalid selection.");
        return;
    }

    let selectedTopic = customTopics[index];

    let action = prompt(
        `Selected: ${selectedTopic}\nEnter R to rename or D to delete.`
    );

    if (!action) return;

    action = action.trim().toLowerCase();

    if (action === "r") {
        renameTopic(selectedTopic);
    } else if (action === "d") {
        deleteTopic(selectedTopic);
    } else {
        alert("Enter R or D.");
    }
}

// Complete / Undo
function completeProblem(id) {
    let problem = problems.find(p => p.id === id);
    if (!problem) return;

    if (problem.completed) {
        problem.completed = false;
        saveProblems();
        renderProblems();
        return;
    }

    let nextDifficulty = askDifficulty(problem.difficulty);
    if (!nextDifficulty) return;

    let position = askPosition();
    if (!position) return;

    problem.completed = true;
    problem.difficulty = nextDifficulty;

    insertProblem(problem, position);
}

// Move problem
function moveProblem(id) {
    let problem = problems.find(p => p.id === id);
    if (!problem) return;

    let difficulty = askDifficulty(problem.difficulty);
    if (!difficulty) return;

    let position = askPosition();
    if (!position) return;

    problem.difficulty = difficulty;

    insertProblem(problem, position);
}

// Edit problem
function editProblem(id) {
    let problem = problems.find(p => p.id === id);
    if (!problem) return;

    let number = prompt(
        "Problem number:",
        problem.number
    );

    if (number === null || !number.trim()) return;

    number = number.trim();

    if (problems.some(
        p => p.id !== id && p.number === number
    )) {
        alert("That problem number already exists.");
        return;
    }

    let name = prompt(
        "Problem name:",
        problem.name
    );

    if (name === null || !name.trim()) return;

    let difficulty = askDifficulty(problem.difficulty);
    if (!difficulty) return;

    let topic = askTopic(problem.topic);
    if (!topic) return;

    let changedDifficulty =
        difficulty !== problem.difficulty;

    problem.number = number;
    problem.name = name.trim();
    problem.difficulty = difficulty;
    problem.topic = topic;

    if (changedDifficulty) {
        problems = problems.filter(p => p.id !== id);
        problems.push(problem);
    }

    saveProblems();
    renderProblems();
}

// Delete problem
function deleteProblem(id) {
    if (!confirm("Delete this problem?")) return;

    problems = problems.filter(p => p.id !== id);

    saveProblems();
    renderProblems();
}

// Create topic filter buttons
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
        `All (${problems.filter(p => p.difficulty === difficulty).length})`;

    allButton.addEventListener("click", () => {
        activeFilters[difficulty] = "All";
        renderProblems();
    });

    container.appendChild(allButton);

    topics.forEach(topic => {
        let count = problems.filter(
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

// Create problem cards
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

    const actions = document.createElement("div");
    actions.className = "actions";

    const completeBtn = document.createElement("button");
    completeBtn.className = "complete-btn";
    completeBtn.textContent =
        problem.completed ? "Undo" : "Completed";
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
        actions
    );

    return card;
}

// Render all problems and filters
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
            container.appendChild(
                createProblemCard(problem)
            );
        });
    });

    updateSummary();
}

// Update counters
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

// Initialize
saveTopics();
saveProblems();
renderProblems();
