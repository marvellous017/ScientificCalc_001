import test from "node:test";
import assert from "node:assert/strict";
import { evaluateExpression, formatResult } from "../calculator.mjs";

test("evaluates arithmetic with conventional precedence and right-associative powers", () => {
  assert.equal(evaluateExpression("2+3*4"), 14);
  assert.equal(evaluateExpression("2^3^2"), 512);
  assert.equal(evaluateExpression("-2^2"), -4);
  assert.equal(evaluateExpression("(2+3)*4"), 20);
});

test("supports scientific functions, constants, implicit multiplication and angle modes", () => {
  assert.ok(Math.abs(evaluateExpression("sin(30)") - 0.5) < 1e-12);
  assert.ok(Math.abs(evaluateExpression("sin(pi/2)", { angleMode: "RAD" }) - 1) < 1e-12);
  assert.equal(evaluateExpression("2pi"), Math.PI * 2);
  assert.equal(evaluateExpression("sqrt(81)+log(100)"), 11);
  assert.equal(evaluateExpression("asin(1)"), 90);
  assert.equal(evaluateExpression("Ans*2", { answer: 7 }), 14);
});

test("supports postfix factorial and percentage", () => {
  assert.equal(evaluateExpression("5!"), 120);
  assert.equal(evaluateExpression("200*10%"), 20);
  assert.equal(evaluateExpression("(2+3)!"), 120);
});

test("reports invalid expressions and domain errors", () => {
  for (const expression of ["1/0", "sqrt(-1)", "ln(0)", "asin(2)", "3.5!", "2+"]) {
    assert.throws(() => evaluateExpression(expression));
  }
  assert.throws(() => evaluateExpression("window.alert(1)"), /Unexpected character/);
});

test("formats results without unnecessary trailing zeros", () => {
  assert.equal(formatResult(12.5), "12.5");
  assert.equal(formatResult(1e-10), "1e-10");
  assert.equal(formatResult(-0), "0");
});
