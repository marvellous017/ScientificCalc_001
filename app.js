import { evaluateExpression, formatResult } from "./calculator.mjs";

const expressionDisplay = document.querySelector("#expression-display");
const resultDisplay = document.querySelector("#result-display");
const errorDisplay = document.querySelector("#error-display");
const angleToggle = document.querySelector("#angle-toggle");
const angleLabel = document.querySelector("#angle-label");
const memoryIndicator = document.querySelector("#memory-indicator");
const historyList = document.querySelector("#history-list");

let expression = "";
let angleMode = "DEG";
let answer = 0;
let memory = null;
let justCalculated = false;
let history = [];

function currentValue() {
  if (expression) {
    try {
      return evaluateExpression(expression, { angleMode, answer });
    } catch {
      return null;
    }
  }
  return justCalculated ? answer : null;
}

function render() {
  expressionDisplay.textContent = expression
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("-", "−");
  errorDisplay.textContent = "";
  const value = currentValue();
  resultDisplay.textContent = value === null ? "0" : formatResult(value);
  resultDisplay.classList.toggle("result-error", value === null && expression !== "");
  memoryIndicator.classList.toggle("visible", memory !== null);
  memoryIndicator.setAttribute("aria-label", memory === null ? "Memory is empty" : "Memory contains a value");
}

function addHistory(source, value) {
  history.unshift({ expression: source, value });
  history = history.slice(0, 8);
  renderHistory();
}

function renderHistory() {
  historyList.replaceChildren();
  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-history";
    const icon = document.createElement("span");
    icon.className = "empty-history-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "↗";
    const message = document.createElement("p");
    message.append("Your calculations", document.createElement("br"), "will land here.");
    empty.append(icon, message);
    historyList.append(empty);
    return;
  }
  for (const item of history) {
    const button = document.createElement("button");
    button.className = "history-item";
    button.type = "button";
    button.setAttribute("aria-label", `${item.expression} equals ${formatResult(item.value)}. Use this result`);
    const source = document.createElement("span");
    source.className = "history-expression";
    source.textContent = item.expression;
    const result = document.createElement("span");
    result.className = "history-result";
    result.textContent = formatResult(item.value);
    button.append(source, result);
    button.addEventListener("click", () => {
      expression = String(item.value);
      answer = item.value;
      justCalculated = true;
      render();
    });
    historyList.append(button);
  }
}

function calculate() {
  if (!expression) return;
  try {
    const value = evaluateExpression(expression, { angleMode, answer });
    const source = expression;
    answer = value;
    expression = formatResult(value);
    justCalculated = true;
    addHistory(source, value);
    render();
  } catch (error) {
    errorDisplay.textContent = error instanceof Error ? error.message : "Unable to calculate";
    resultDisplay.textContent = "—";
    resultDisplay.classList.add("result-error");
  }
}

function insert(value) {
  if (justCalculated && /^(?:\d|\.)$/.test(value)) expression = "";
  if (justCalculated && /^[a-z(]/i.test(value)) expression = "";
  justCalculated = false;

  expression += value;
  render();
}

function clear() {
  expression = "";
  justCalculated = false;
  render();
}

function backspace() {
  if (justCalculated) {
    expression = "";
    justCalculated = false;
  } else if (/[a-z]+$/i.test(expression)) {
    expression = expression.slice(0, -expression.match(/[a-z]+$/i)[0].length);
  } else {
    expression = expression.slice(0, -1);
  }
  render();
}

document.querySelector(".keypad").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.action === "clear") clear();
  else if (button.dataset.action === "delete") backspace();
  else if (button.dataset.action === "equals") calculate();
  else if (button.dataset.value) insert(button.dataset.value);
});

document.querySelector(".memory-row").addEventListener("click", (event) => {
  const action = event.target.closest("button")?.dataset.action;
  if (!action) return;
  if (action === "clear-entry") {
    clear();
  } else if (action === "memory-clear") {
    memory = null;
  } else if (action === "memory-recall") {
    if (memory !== null) {
      if (justCalculated) expression = "";
      insert(formatResult(memory));
    }
  } else if (action === "memory-add" || action === "memory-subtract") {
    const value = currentValue();
    if (value !== null) memory = (memory ?? 0) + (action === "memory-add" ? value : -value);
  }
  render();
});

angleToggle.addEventListener("click", () => {
  angleMode = angleMode === "DEG" ? "RAD" : "DEG";
  angleLabel.textContent = angleMode;
  angleToggle.setAttribute("aria-label", `Angle mode: ${angleMode === "DEG" ? "degrees" : "radians"}. Click to switch`);
  render();
});

document.querySelector("#clear-history").addEventListener("click", () => {
  history = [];
  renderHistory();
});

const helpDialog = document.querySelector("#help-dialog");
document.querySelector("#help-button").addEventListener("click", () => {
  helpDialog.hidden = false;
  document.querySelector("#close-help").focus();
});
document.querySelector("#close-help").addEventListener("click", () => {
  helpDialog.hidden = true;
  document.querySelector("#help-button").focus();
});
helpDialog.addEventListener("click", (event) => {
  if (event.target === helpDialog) helpDialog.hidden = true;
});

document.addEventListener("keydown", (event) => {
  if (!helpDialog.hidden) {
    if (event.key === "Escape") {
      helpDialog.hidden = true;
      document.querySelector("#help-button").focus();
    }
    return;
  }
  if (/^[0-9.]$/.test(event.key)) insert(event.key);
  else if (["+", "-", "*", "/", "^", "%", "(", ")"].includes(event.key)) insert(event.key);
  else if (event.key === "!") insert("!");
  else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    backspace();
  } else if (event.key === "Escape") clear();
  else if (event.key.toLowerCase() === "p") insert("pi");
});

render();
renderHistory();
