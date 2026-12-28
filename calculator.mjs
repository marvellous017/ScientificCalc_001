const FUNCTIONS = new Set([
  "sin", "cos", "tan", "asin", "acos", "atan", "sqrt", "ln", "log",
  "abs", "exp",
]);

function tokenize(source) {
  const tokens = [];
  let index = 0;
  while (index < source.length) {
    const rest = source.slice(index);
    if (/^\s/.test(rest)) {
      index += 1;
      continue;
    }
    const number = rest.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
    if (number) {
      tokens.push({ type: "number", value: Number(number[0]) });
      index += number[0].length;
      continue;
    }
    const identifier = rest.match(/^[a-zA-Z]+/);
    if (identifier) {
      tokens.push({ type: "identifier", value: identifier[0].toLowerCase() });
      index += identifier[0].length;
      continue;
    }
    const char = source[index];
    if ("+-*/^()%!".includes(char)) {
      tokens.push({ type: "operator", value: char });
      index += 1;
      continue;
    }
    throw new Error(`Unexpected character: ${char}`);
  }

  const expanded = [];
  for (const token of tokens) {
    const previous = expanded.at(-1);
    const previousEndsValue = previous && (
      previous.type === "number" ||
      (previous.type === "identifier" && !FUNCTIONS.has(previous.value)) ||
      (previous.type === "operator" && [")", "!", "%"].includes(previous.value))
    );
    const nextStartsValue = token.type === "number" ||
      token.type === "identifier" ||
      (token.type === "operator" && token.value === "(");
    const isFunctionCall = previous?.type === "identifier" &&
      FUNCTIONS.has(previous.value) && token.type === "operator" && token.value === "(";
    if (previousEndsValue && nextStartsValue && !isFunctionCall) {
      expanded.push({ type: "operator", value: "*" });
    }
    expanded.push(token);
  }
  return expanded;
}

function factorial(value) {
  if (!Number.isInteger(value) || value < 0 || value > 170) {
    throw new Error("Factorial needs a whole number from 0 to 170");
  }
  let result = 1;
  for (let factor = 2; factor <= value; factor += 1) result *= factor;
  return result;
}

function evaluateFunction(name, value, angleMode) {
  const radians = angleMode === "DEG" ? value * Math.PI / 180 : value;
  switch (name) {
    case "sin": return Math.sin(radians);
    case "cos": return Math.cos(radians);
    case "tan": return Math.tan(radians);
    case "asin":
      if (value < -1 || value > 1) throw new Error("sin⁻¹ input must be between −1 and 1");
      return angleMode === "DEG" ? Math.asin(value) * 180 / Math.PI : Math.asin(value);
    case "acos":
      if (value < -1 || value > 1) throw new Error("cos⁻¹ input must be between −1 and 1");
      return angleMode === "DEG" ? Math.acos(value) * 180 / Math.PI : Math.acos(value);
    case "atan": {
      const result = Math.atan(value);
      return angleMode === "DEG" ? result * 180 / Math.PI : result;
    }
    case "sqrt":
      if (value < 0) throw new Error("Square root needs a non-negative number");
      return Math.sqrt(value);
    case "ln":
    case "log":
      if (value <= 0) throw new Error("Logarithm needs a positive number");
      return name === "ln" ? Math.log(value) : Math.log10(value);
    case "abs": return Math.abs(value);
    case "exp": return Math.exp(value);
    default: throw new Error(`Unknown function: ${name}`);
  }
}

export function evaluateExpression(source, { angleMode = "DEG", answer = 0 } = {}) {
  if (typeof source !== "string" || source.trim() === "") throw new Error("Enter an expression");
  const tokens = tokenize(source);
  let cursor = 0;
  const peek = () => tokens[cursor];
  const consume = () => tokens[cursor++];

  function parsePrimary() {
    const token = consume();
    if (!token) throw new Error("Expression is incomplete");
    let value;
    if (token.type === "number") {
      value = token.value;
    } else if (token.type === "identifier") {
      if (FUNCTIONS.has(token.value)) {
        if (peek()?.value !== "(") throw new Error(`${token.value} needs parentheses`);
        consume();
        value = evaluateFunction(token.value, parseExpression(0), angleMode);
        if (consume()?.value !== ")") throw new Error("Missing closing parenthesis");
      } else if (token.value === "pi") {
        value = Math.PI;
      } else if (token.value === "e") {
        value = Math.E;
      } else if (token.value === "ans") {
        value = answer;
      } else {
        throw new Error(`Unknown value: ${token.value}`);
      }
    } else if (token.value === "(") {
      value = parseExpression(0);
      if (consume()?.value !== ")") throw new Error("Missing closing parenthesis");
    } else if (token.value === "+" || token.value === "-") {
      value = parseExpression(25);
      if (token.value === "-") value = -value;
    } else {
      throw new Error(`Unexpected ${token.value}`);
    }

    while (peek()?.value === "!" || peek()?.value === "%") {
      const postfix = consume().value;
      value = postfix === "!" ? factorial(value) : value / 100;
    }
    return value;
  }

  function parseExpression(minPrecedence) {
    let left = parsePrimary();
    const precedence = { "+": 10, "-": 10, "*": 20, "/": 20, "^": 30 };
    while (peek() && precedence[peek().value] >= minPrecedence) {
      const operator = consume().value;
      const level = precedence[operator];
      const right = parseExpression(operator === "^" ? level : level + 1);
      switch (operator) {
        case "+": left += right; break;
        case "-": left -= right; break;
        case "*": left *= right; break;
        case "/":
          if (right === 0) throw new Error("Cannot divide by zero");
          left /= right;
          break;
        case "^": left **= right; break;
        default: throw new Error(`Unexpected operator: ${operator}`);
      }
    }
    if (!Number.isFinite(left)) throw new Error("Result is outside the supported range");
    return left;
  }

  const result = parseExpression(0);
  if (cursor < tokens.length) throw new Error(`Unexpected ${tokens[cursor].value}`);
  if (!Number.isFinite(result)) throw new Error("Result is outside the supported range");
  return Object.is(result, -0) ? 0 : result;
}

export function formatResult(value) {
  if (!Number.isFinite(value)) return "Error";
  if (Object.is(value, -0)) return "0";
  if (Math.abs(value) >= 1e12 || (value !== 0 && Math.abs(value) < 1e-8)) {
    return value.toExponential(8).replace(/\.?0+e/, "e").replace("e+", "e");
  }
  return Number(value.toPrecision(12)).toString();
}
