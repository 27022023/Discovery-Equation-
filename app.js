/* ==========================================
   DISCOVERY LAB v5.0
   GALAXY RESEARCH ENGINE
========================================== */

const STORAGE_KEY = "discovery-lab-v5";

let history = [];


/* ==========================================
   UTILITIES
========================================== */

function $(id) {
    return document.getElementById(id);
}

function formatNumber(number) {
    return Number(number).toLocaleString(
        undefined,
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );
}

function todayKey(date = new Date()) {

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function previousDay(dateString) {

    const [year, month, day] =
        dateString.split("-").map(Number);

    return todayKey(
        new Date(year, month - 1, day - 1)
    );
}


/* ==========================================
   MATHEMATICAL ENGINE
========================================== */

function discoveryEquation(values) {

    if (values.a <= 0) {
        return null;
    }

    return (
        values.q *
        values.p *
        values.k
    ) / values.a;
}

function getValues() {

    return {
        q: Number($("q")?.value ?? 5),
        p: Number($("p")?.value ?? 5),
        k: Number($("k")?.value ?? 5),
        a: Number($("a")?.value ?? 5)
    };
}

function calculate() {

    if (!$("q")) return;

    const values = getValues();

    ["q", "p", "k", "a"].forEach(key => {

        $(key + "Value").textContent = values[key];

    });

    const score = discoveryEquation(values);

    $("score").textContent = formatNumber(score);

    $("calculation").textContent =
        `(${values.q} × ${values.p} × ${values.k}) / ${values.a} = ${formatNumber(score)}`;

    renderSensitivityGraph();
}

function resetSliders() {

    ["q", "p", "k", "a"].forEach(key => {
        $(key).value = 5;
    });

    calculate();
}


/* ==========================================
   DATA STORAGE
========================================== */

function loadHistory() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        if (Array.isArray(saved)) {
            history = saved.filter(
                item =>
                    item &&
                    typeof item.date === "string" &&
                    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
                    Number.isFinite(item.score)
            );
        }

    } catch (error) {

        history = [];

    }

    history.sort(
        (a, b) => a.date.localeCompare(b.date)
    );
}

function saveHistory() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(history)
        );

        return true;

    } catch (error) {

        return false;

    }
}


/* ==========================================
   DAILY RESEARCH TRACKING
========================================== */

function saveToday() {

    if (!$("q")) return;

    const values = getValues();

    const entry = {

        date: todayKey(),

        ...values,

        score: discoveryEquation(values),

        outcome: $("outcome").value,

        journal: $("journal").value.trim()

    };

    history = history.filter(
        item => item.date !== entry.date
    );

    history.push(entry);

    if (saveHistory()) {

        $("saveStatus").textContent =
            "Research entry saved successfully!";

        updateDashboard();

    } else {

        $("saveStatus").textContent =
            "Unable to save data in this browser.";

    }
}


/* ==========================================
   RESEARCH DASHBOARD
========================================== */

function updateDashboard() {

    history.sort(
        (a, b) => a.date.localeCompare(b.date)
    );

    if ($("daysRecorded")) {
        $("daysRecorded").textContent = history.length;
    }

    if ($("bestScore")) {

        $("bestScore").textContent = history.length
            ? formatNumber(
                Math.max(...history.map(item => item.score))
              )
            : "—";
    }

    if ($("averageScore")) {

        const average = history.length
            ? history.reduce(
                (sum, item) => sum + item.score,
                0
              ) / history.length
            : null;

        $("averageScore").textContent =
            average === null
                ? "—"
                : formatNumber(average);
    }

    if ($("insightCount")) {

        $("insightCount").textContent =
            history.filter(
                item => item.outcome === "yes"
            ).length;
    }

    if ($("noInsightCount")) {

        $("noInsightCount").textContent =
            history.filter(
                item => item.outcome === "no"
            ).length;
    }

    updateStreak();
    renderHistoryGraph();
    renderJournal();
}


/* ==========================================
   STREAK SYSTEM
========================================== */

function updateStreak() {

    if (!$("streak")) return;

    const dates = new Set(
        history.map(item => item.date)
    );

    let currentDate = todayKey();

    let streak = 0;

    if (!dates.has(currentDate)) {
        currentDate = previousDay(currentDate);
    }

    while (dates.has(currentDate) && streak < 1500) {

        streak++;

        currentDate = previousDay(currentDate);
    }

    $("streak").textContent =
        `${streak} ${streak === 1 ? "day" : "days"}`;
}


/* ==========================================
   SCIENTIFIC GRAPH ENGINE
========================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

function svgElement(parent, type, attributes, text) {

    const element = document.createElementNS(
        SVG_NS,
        type
    );

    Object.entries(attributes).forEach(
        ([name, value]) => {
            element.setAttribute(name, value);
        }
    );

    if (text !== undefined) {
        element.textContent = text;
    }

    parent.appendChild(element);

    return element;
}

function drawGraph(id, values, labels) {

    const svg = $(id);

    if (!svg) return;

    svg.replaceChildren();

    if (!values.length) {

        svgElement(
            svg,
            "text",
            {x: 25, y: 120},
            "Save a daily entry to display your graph."
        );

        return;
    }

    const maximum = Math.max(1, ...values);

    const x = index =>
        values.length === 1
            ? 260
            : 55 + index * 435 / (values.length - 1);

    const y = value =>
        205 - value / maximum * 165;

    for (let i = 0; i <= 4; i++) {

        const lineY = 205 - i * 41.25;

        svgElement(
            svg,
            "line",
            {
                x1: 55,
                y1: lineY,
                x2: 490,
                y2: lineY,
                stroke: "#655f91"
            }
        );

        svgElement(
            svg,
            "text",
            {
                x: 5,
                y: lineY + 4
            },
            formatNumber(maximum * i / 4)
        );
    }

    const points = values.map(
        (value, index) =>
            `${x(index)},${y(value)}`
    ).join(" ");

    svgElement(
        svg,
        "polyline",
        {
            points: points,
            fill: "none",
            stroke: "#87f1db",
            "stroke-width": 3
        }
    );

    values.forEach((value, index) => {

        svgElement(
            svg,
            "circle",
            {
                cx: x(index),
                cy: y(value),
                r: 4,
                fill: "#dab5ff"
            }
        );

        if (
            values.length <= 5 ||
            index === 0 ||
            index === values.length - 1
        ) {

            svgElement(
                svg,
                "text",
                {
                    x: x(index),
                    y: 235,
                    "text-anchor": "middle"
                },
                labels[index]
            );
        }
    });
}

function renderHistoryGraph() {

    if (!$("historyGraph")) return;

    const entries = history.slice(-16);

    drawGraph(
        "historyGraph",
        entries.map(item => item.score),
        entries.map(item => item.date.slice(5))
    );
}

function renderSensitivityGraph() {

    if (!$("sensitivityGraph")) return;

    const values = getValues();

    const scores = [];

    const labels = [];

    for (let assumptions = 1; assumptions <= 10; assumptions++) {

        scores.push(
            values.q *
            values.p *
            values.k /
            assumptions
        );

        labels.push(String(assumptions));
    }

    drawGraph(
        "sensitivityGraph",
        scores,
        labels
    );
}


/* ==========================================
   JOURNAL SYSTEM
========================================== */

function renderJournal() {

    if (!$("journalEntries")) return;

    const container = $("journalEntries");

    container.replaceChildren();

    if (!history.length) {

        container.textContent =
            "No research entries recorded yet.";

        return;
    }

    history.slice(-30).reverse().forEach(entry => {

        const card = document.createElement("div");

        card.className = "entry";

        const title = document.createElement("strong");

        title.textContent =
            `${entry.date} | Score: ${formatNumber(entry.score)}`;

        const outcome = document.createElement("p");

        outcome.textContent =
            `Observed insight: ${entry.outcome || "unassessed"}`;

        const notes = document.createElement("p");

        notes.textContent =
            entry.journal || "No notes recorded.";

        card.append(title, outcome, notes);

        container.appendChild(card);
    });
}


/* ==========================================
   THOUGHT LAB
========================================== */

function analyzeThought() {

    if (!$("thoughtInput")) return;

    const thought = $("thoughtInput").value.trim();

    const container = $("thoughtResult");

    container.replaceChildren();

    if (thought.length < 12) {

        container.textContent =
            "Please describe your idea in more detail.";

        return;
    }

    const questions = [];

    const lower = thought.toLowerCase();

    questions.push(
        "What exact observation would support this claim?"
    );

    questions.push(
        "What result would contradict your hypothesis?"
    );

    if (
        /\b(always|never|everyone|nobody|impossible)\b/i.test(thought)
    ) {

        questions.push(
            "Your statement contains an absolute claim. Can you identify a counterexample?"
        );
    }

    if (
        /\b(because|causes|makes|leads to)\b/i.test(thought)
    ) {

        questions.push(
            "Could another factor explain the relationship you are describing?"
        );
    }

    if (
        /\b(better|best|good|bad|important)\b/i.test(thought)
    ) {

        questions.push(
            "How would you objectively measure the value judgment in this statement?"
        );
    }

    if (
        /\b(will|if|predict|expect)\b/i.test(thought)
    ) {

        questions.push(
            "Can you define a specific timeframe for testing your prediction?"
        );
    }

    questions.push(
        "How could you compare observations fairly?"
    );

    questions.push(
        "What evidence would change your mind?"
    );

    const heading = document.createElement("h3");

    heading.textContent = "Your Hypothesis";

    const statement = document.createElement("p");

    statement.textContent = thought;

    const analysisHeading = document.createElement("h3");

    analysisHeading.textContent = "Questions to Investigate";

    const list = document.createElement("ol");

    questions.forEach(question => {

        const item = document.createElement("li");

        item.textContent = question;

        list.appendChild(item);
    });

    const conclusion = document.createElement("p");

    conclusion.className = "muted";

    conclusion.textContent =
        "This analysis suggests ways to test your thought. It does not establish whether your claim is true or false.";

    container.append(
        heading,
        statement,
        analysisHeading,
        list,
        conclusion
    );
}

function thoughtExample() {

    if (!$("thoughtInput")) return;

    $("thoughtInput").value =
        "If students ask more meaningful questions, will they learn faster?";

    analyzeThought();
}


/* ==========================================
   DATA EXPORT
========================================== */

function downloadFile(content, filename, type) {

    const blob = new Blob(
        [content],
        {type}
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(
        () => URL.revokeObjectURL(url),
        3000
    );
}

function exportJSON() {

    downloadFile(
        JSON.stringify(
            {
                equation: "D = Q * P * K / A",
                status: "Experimental hypothesis",
                entries: history
            },
            null,
            2
        ),
        "discovery-lab-data.json",
        "application/json"
    );
}

function exportCSV() {

    const columns = [
        "date", "q", "p", "k", "a",
        "score", "outcome", "journal"
    ];

    const escapeCSV = value =>
        '"' +
        String(value ?? "").replace(/"/g, '""') +
        '"';

    const rows = [

        columns.join(","),

        ...history.map(entry =>
            columns.map(
                column => escapeCSV(entry[column])
            ).join(",")
        )
    ];

    downloadFile(
        rows.join("\r\n"),
        "discovery-lab-data.csv",
        "text/csv;charset=utf-8"
    );
}

function clearHistory() {

    if (!confirm(
        "Delete all locally saved research data? Export a backup first."
    )) return;

    history = [];

    saveHistory();

    updateDashboard();
}


/* ==========================================
   GALAXY CHATBOT
========================================== */

function initializeGalaxy() {

    const button = document.createElement("button");

    button.className = "robot-button";

    button.textContent = "🤖";

    button.title = "Chat with Galaxy";

    button.setAttribute(
        "aria-label",
        "Open Galaxy assistant"
    );

    const chat = document.createElement("div");

    chat.className = "chat-window";

    chat.hidden = true;

    chat.innerHTML = `
        <div class="chat-header">
            <strong>✦ GALAXY</strong>
            <button id="closeGalaxy" type="button" aria-label="Close Galaxy">×</button>
        </div>

        <div class="chat-messages" id="galaxyMessages" role="log" aria-live="polite"></div>

        <form class="chat-form" id="galaxyForm">
            <input
                type="text"
                id="galaxyInput"
                placeholder="Ask Galaxy about the equation..."
                maxlength="500"
                required
                aria-label="Message Galaxy"
            >

            <button type="submit">Send</button>
        </form>
    `;

    document.body.append(button, chat);

    button.addEventListener("click", () => {

        chat.hidden = !chat.hidden;

        if (!chat.hidden) {
            $("galaxyInput").focus();
        }
    });

    $("closeGalaxy").addEventListener("click", () => {
        chat.hidden = true;
        button.focus();
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            chat.hidden = true;
        }
    });

    $("galaxyForm").addEventListener("submit", event => {

        event.preventDefault();

        const input = $("galaxyInput");

        const message = input.value.trim();

        if (!message) return;

        addGalaxyMessage(message, "user");

        addGalaxyMessage(
            galaxyResponse(message),
            "bot"
        );

        input.value = "";
    });

    addGalaxyMessage(
        "Hello, researcher! 🌌\n\nI'm Galaxy, your mathematical research assistant.\n\nI can explain the Discovery Equation, solve for variables, discuss limitations and suggest ways to investigate hypotheses.\n\nTry: Q=8 P=9 K=7 A=2",
        "bot"
    );
}

function addGalaxyMessage(text, sender) {

    const container = $("galaxyMessages");

    const bubble = document.createElement("div");

    bubble.className =
        "chat-bubble " +
        (sender === "user"
            ? "user-message"
            : "bot-message");

    bubble.textContent = text;

    container.appendChild(bubble);

    container.scrollTop = container.scrollHeight;
}


/* ==========================================
   GALAXY REASONING ENGINE
========================================== */

function galaxyResponse(message) {

    const text = message.toLowerCase().trim();

    const values = {};

    const pattern =
        /\b([qpkad])\s*(?:=|:)\s*(-?\d+(?:\.\d+)?)/gi;

    for (const match of message.matchAll(pattern)) {

        values[match[1].toLowerCase()] =
            Number(match[2]);
    }

    const keys = Object.keys(values);

    if (keys.length > 0) {

        if (
            Object.values(values).some(
                value =>
                    !Number.isFinite(value) ||
                    value < 0 ||
                    value > 1000000
            )
        ) {

            return "Please enter valid nonnegative numbers no larger than 1,000,000.";
        }

        const required = ["q", "p", "k", "a"];

        if (
            required.every(key => key in values)
        ) {

            if (values.a === 0) {

                return "A cannot equal zero because division by zero is undefined.";
            }

            const result = discoveryEquation(values);

            return (
                "Let's calculate!\n\n" +
                `D = (${values.q} × ${values.p} × ${values.k}) / ${values.a}\n\n` +
                `D = ${formatNumber(result)}\n\n` +
                "This is an experimental model score, not a verified prediction."
            );
        }

        if ("d" in values) {

            const missing = required.filter(
                key => !(key in values)
            );

            if (missing.length === 1) {

                const variable = missing[0];

                if (variable === "a") {

                    if (values.d === 0) {
                        return "A cannot be uniquely determined from D = 0.";
                    }

                    const answer =
                        values.q *
                        values.p *
                        values.k /
                        values.d;

                    return `A = ${formatNumber(answer)}`;
                }

                if (!values.a) {
                    return "A must be positive.";
                }

                const otherVariables =
                    ["q", "p", "k"].filter(
                        key => key !== variable
                    );

                const denominator =
                    values[otherVariables[0]] *
                    values[otherVariables[1]];

                if (denominator === 0) {

                    return "The missing variable cannot be uniquely determined.";
                }

                const answer =
                    values.d *
                    values.a /
                    denominator;

                return (
                    `Solving for ${variable.toUpperCase()}:\n\n` +
                    `${variable.toUpperCase()} = ${formatNumber(answer)}`
                );
            }
        }

        return (
            "Please provide Q, P, K and A.\n\n" +
            "Example: Q=8 P=9 K=7 A=2\n\n" +
            "Or provide D and three variables to solve for the fourth."
        );
    }


    /* SCIENTIFIC REASONING */

    if (
        text.includes("test") ||
        text.includes("experiment") ||
        text.includes("research")
    ) {

        return (
            "Let's design an experiment! 🔬\n\n" +
            "1. Define what you want to investigate.\n" +
            "2. Identify measurable variables.\n" +
            "3. Make a prediction.\n" +
            "4. Collect observations.\n" +
            "5. Compare against alternative explanations.\n" +
            "6. Look for evidence that contradicts your hypothesis.\n\n" +
            "A strong scientific model must survive critical testing."
        );
    }

    if (
        text.includes("assumption") ||
        text.includes("thought") ||
        text.includes("belief") ||
        text.includes("challenge")
    ) {

        return (
            "Let's challenge your thinking! 🧠\n\n" +
            "Ask yourself:\n\n" +
            "• What evidence supports this idea?\n" +
            "• What evidence contradicts it?\n" +
            "• Could another explanation be correct?\n" +
            "• How could I test it?\n" +
            "• What would change my mind?\n\n" +
            "You can also visit Thought Lab to investigate a written hypothesis."
        );
    }

    if (
        text.includes("limitation") ||
        text.includes("scientific") ||
        text.includes("prove") ||
        text.includes("valid")
    ) {

        return (
            "Scientific limitations:\n\n" +
            "1. The variables need standardized definitions.\n" +
            "2. The mathematical relationships are hypothetical.\n" +
            "3. Self-reported scores can be biased.\n" +
            "4. The model requires independent evidence.\n" +
            "5. Simpler competing equations should be tested.\n\n" +
            "The Discovery Equation is not yet a validated scientific law."
        );
    }

    if (
        text.includes("explain") ||
        text.includes("equation") ||
        text.includes("formula")
    ) {

        return (
            "The Discovery Equation:\n\n" +
            "D = (Q × P × K) / A\n\n" +
            "Q = Questions / curiosity\n" +
            "P = Persistence\n" +
            "K = Knowledge\n" +
            "A = Unquestioned assumptions\n\n" +
            "Increasing Q, P or K increases the mathematical score.\n" +
            "Increasing A decreases the score.\n\n" +
            "These relationships are assumptions that need testing."
        );
    }

    if (
        text.includes("calculate") ||
        text.includes("solve") ||
        text.includes("example")
    ) {

        const values = getValues();

        return (
            "Using the current calculator settings:\n\n" +
            `Q = ${values.q}\n` +
            `P = ${values.p}\n` +
            `K = ${values.k}\n` +
            `A = ${values.a}\n\n` +
            `D = ${formatNumber(discoveryEquation(values))}\n\n` +
            "For custom calculations, type:\n" +
            "Q=8 P=9 K=7 A=2"
        );
    }

    if (
        text.includes("hello") ||
        text === "hi" ||
        text.includes("hey")
    ) {

        return (
            "Hello, future researcher! 🌌\n\n" +
            "I'm Galaxy, your Discovery Lab assistant.\n\n" +
            "Ask me to explain the equation, solve a problem or suggest an experiment!"
        );
    }

    return (
        "I'm Galaxy! 🌌\n\n" +
        "I can help with:\n" +
        "• Equation calculations\n" +
        "• Mathematical explanations\n" +
        "• Scientific hypothesis testing\n" +
        "• Research limitations\n" +
        "• Critical-thinking questions\n\n" +
        "Try asking me to explain the equation!"
    );
}


/* ==========================================
   INITIALIZE WEBSITE
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadHistory();

    if ($("q")) {

        const todayEntry = history.find(
            item => item.date === todayKey()
        );

        if (todayEntry) {

            ["q", "p", "k", "a"].forEach(key => {

                const value = todayEntry[key];

                if (
                    Number.isFinite(value) &&
                    value >= 1 &&
                    value <= 10
                ) {

                    $(key).value = value;
                }
            });

            $("journal").value =
                todayEntry.journal || "";

            $("outcome").value =
                todayEntry.outcome || "unassessed";
        }

        ["q", "p", "k", "a"].forEach(key => {

            $(key).addEventListener(
                "input",
                calculate
            );
        });

        calculate();
    }

    updateDashboard();

    initializeGalaxy();
});
