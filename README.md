# Orbit Scientific Calculator

A responsive, dependency-free scientific calculator that runs in any modern browser.

## Run

Open `index.html` in a browser, or start a local web server from this directory:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Features

- Arithmetic, parentheses, powers, factorials, percentages, and implicit multiplication
- Trigonometric and inverse trigonometric functions, square roots, logarithms, absolute value, and exponentials
- Degree/radian modes, π, e, and the previous answer (`Ans`)
- Memory controls and a clickable calculation history
- Keyboard input, responsive layout, and accessible labels

Expressions are parsed by the included calculator engine; they are never executed as JavaScript.

## Tests

Run the calculator engine tests with Node.js:

```sh
node --test
```
