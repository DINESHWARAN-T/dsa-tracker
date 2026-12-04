
let problems = JSON.parse(localStorage.getItem("dsaProblems")) || [];

function saveProblems() {
localStorage.setItem("dsaProblems", JSON.stringify(problems));
}

function generateId() {
return Date.now().toString() + Math.random().toString(16).slice(2);
}

function openModal(title, fields, saveFunction) {
document.getElementById("modalTitle").textContent = title;
document.getElementById("modalFields").innerHTML = fields;
document.getElementById("modalSave").onclick = saveFunction;
document.getElementById("modal").style.display = "flex";
}

function closeModal() {
document.getElementById("modal").style.display = "none";
}

function getPositionIndex(list, position) {
if (position === "top") return 0;
if (position === "middle") return Math.ceil(list.length / 2);
return list.length;
}

function insertProblem(problem, difficulty, position) {
problems = problems.filter(p => p.id !== problem.id);

const targetList = problems.filter(
p => p.difficulty === difficulty
);

const otherProblems = problems.filter(
p => p.difficulty !== difficulty
);

problem.difficulty = difficulty;

targetList.splice(
getPositionIndex(targetList, position),
0,
problem
);

problems = [...otherProblems, ...targetList];

saveProblems();
renderProblems();
}

function addProblem(defaultDifficulty = "Easy") {
const fields = `
<label>LeetCode Number</label>
<input id="problemNumber" type="number" placeholder="Example: 1">

<label>Problem Name</label>
<input id="problemName" placeholder="Example: Two Sum">

<label>Difficulty</label>
<select id="problemDifficulty">
<option value="Easy">Easy</option>
<option value="Medium">Medium</option>
<option value="Hard">Hard</option>
</select>

<label>Insert Position</label>
<select id="problemPosition">
<option value="top">Top</option>
<option value="middle">Middle</option>
<option value="bottom">Bottom</option>
</select>
`;

openModal("Add Problem", fields, () => {
const number = document.getElementById("problemNumber").value.trim();
const name = document.getElementById("problemName").value.trim();
const difficulty = document.getElementById("problemDifficulty").value;
const position = document.getElementById("problemPosition").value;

if (!number || !name) {
alert("Enter problem number and name.");
return;
}

if (problems.some(p => String(p.number) === number)) {
alert("Problem already exists!");
return;
}

const problem = {
id: generateId(),
number,
name,
difficulty,
completed: false
};

insertProblem(problem, difficulty, position);
closeModal();
});

document.getElementById("problemDifficulty").value = defaultDifficulty;
}

function toggleComplete(id) {
const problem = problems.find(p => p.id === id);
if (!problem) return;

if (problem.completed) {
problem.completed = false;
saveProblems();
renderProblems();
return;
}

const fields = `
<label>Next Priority Difficulty</label>
<select id="nextDifficulty">
<option value="Easy">Easy</option>
<option value="Medium">Medium</option>
<option value="Hard">Hard</option>
</select>

<label>Move Position</label>
<select id="nextPosition">
<option value="top">Top</option>
<option value="middle">Middle</option>
<option value="bottom">Bottom</option>
</select>
`;

openModal("Complete Problem", fields, () => {
const difficulty = document.getElementById("nextDifficulty").value;
const position = document.getElementById("nextPosition").value;

problem.completed = true;
insertProblem(problem, difficulty, position);
closeModal();
});
}

function moveProblem(id) {
const problem = problems.find(p => p.id === id);
if (!problem) return;

const fields = `
<label>Difficulty</label>
<select id="moveDifficulty">
<option value="Easy">Easy</option>
<option value="Medium">Medium</option>
<option value="Hard">Hard</option>
</select>

<label>Position</label>
<select id="movePosition">
<option value="top">Top</option>
<option value="middle">Middle</option>
<option value="bottom">Bottom</option>
</select>
`;

openModal("Move Problem", fields, () => {
const difficulty = document.getElementById("moveDifficulty").value;
const position = document.getElementById("movePosition").value;

insertProblem(problem, difficulty, position);
closeModal();
});

document.getElementById("moveDifficulty").value = problem.difficulty;
}

function editProblem(id) {
const problem = problems.find(p => p.id === id);
if (!problem) return;

const fields = `
<label>LeetCode Number</label>
<input id="editNumber" type="number" value="${problem.number}">

<label>Problem Name</label>
<input id="editName" value="${problem.name}">

<label>Difficulty</label>
<select id="editDifficulty">
<option value="Easy">Easy</option>
<option value="Medium">Medium</option>
<option value="Hard">Hard</option>
</select>
`;

openModal("Edit Problem", fields, () => {
const number = document.getElementById("editNumber").value.trim();
const name = document.getElementById("editName").value.trim();
const difficulty = document.getElementById("editDifficulty").value;

if (!number || !name) {
alert("Enter problem number and name.");
return;
}

if (problems.some(p => p.id !== id && String(p.number) === number)) {
alert("Problem already exists!");
return;
}

problem.number = number;
problem.name = name;

if (problem.difficulty !== difficulty) {
insertProblem(problem, difficulty, "bottom");
} else {
saveProblems();
renderProblems();
}

closeModal();
});

document.getElementById("editDifficulty").value = problem.difficulty;
}

function deleteProblem(id) {
if (!confirm("Delete this problem?")) return;

problems = problems.filter(p => p.id !== id);

saveProblems();
renderProblems();
}

function renderProblems() {
const difficulties = ["Easy", "Medium", "Hard"];

difficulties.forEach(difficulty => {
const container = document.getElementById(
difficulty.toLowerCase() + "List"
);

container.innerHTML = "";

const list = problems.filter(
p => p.difficulty === difficulty
);

list.forEach(problem => {
const card = document.createElement("div");
card.className = "problem-card";

const info = document.createElement("div");
info.className = "problem-info";

const title = document.createElement("strong");
title.textContent = `#${problem.number} - ${problem.name}`;

const status = document.createElement("span");
status.className = problem.completed ? "completed" : "pending";
status.textContent = problem.completed ? "Completed" : "Pending";

info.append(title, status);

const actions = document.createElement("div");
actions.className = "problem-actions";

const buttons = [
[problem.completed ? "Undo" : "Complete",
() => toggleComplete(problem.id)],
["Move", () => moveProblem(problem.id)],
["Edit", () => editProblem(problem.id)],
["Delete", () => deleteProblem(problem.id)]
];

buttons.forEach(([label, action]) => {
const button = document.createElement("button");
button.textContent = label;
button.onclick = action;
actions.appendChild(button);
});

card.append(info, actions);
container.appendChild(card);
});
});

updateSummary();
}

function updateSummary() {
const total = problems.length;
const completed = problems.filter(p => p.completed).length;

document.getElementById("totalCount").textContent = total;
document.getElementById("completedCount").textContent = completed;
document.getElementById("pendingCount").textContent = total - completed;
const easyCount = problems.filter(
            p => String(p.difficulty).toLowerCase() === "easy"
            ).length;

            const mediumCount = problems.filter(
                p => String(p.difficulty).toLowerCase() === "medium"
                ).length;

                const hardCount = problems.filter(
                    p => String(p.difficulty).toLowerCase() === "hard"
                    ).length;

                    document.getElementById("easyCount").textContent = easyCount;
                    document.getElementById("mediumCount").textContent = mediumCount;
                    document.getElementById("hardCount").textContent = hardCount;

}

document.addEventListener("DOMContentLoaded", () => {
document.querySelectorAll(".add-problem-btn").forEach(button => {
button.addEventListener("click", () => {
addProblem(button.dataset.difficulty);
});
});

document.getElementById("modalClose").addEventListener(
"click", closeModal
);

document.getElementById("modal").addEventListener("click", event => {
if (event.target.id === "modal") closeModal();
});

renderProblems();
});
