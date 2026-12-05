const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");
const { calculate, modulo, power, squareRoot } = require("../calculator");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

test("calculates the examples shown in the basic operations image", () => {
  assert.equal(calculate(2, "+", 3), 5);
  assert.equal(calculate(10, "-", 4), 6);
  assert.equal(calculate(45, "*", 2), 90);
  assert.equal(calculate(20, "/", 5), 4);
});

test("supports multiplication and division symbols from the calculator image", () => {
  assert.equal(calculate(7, "×", 8), 56);
  assert.equal(calculate(20, "÷", 5), 4);
});

test("handles decimal and negative operands", () => {
  assert.equal(calculate(-2.5, "+", 1), -1.5);
  assert.equal(calculate(-10, "-", -4), -6);
  assert.equal(calculate(-4.5, "*", 2), -9);
  assert.equal(calculate(7.5, "/", -2.5), -3);
});

test("rejects division by zero", () => {
  assert.throws(() => calculate(20, "/", 0), {
    name: "RangeError",
    message: "Cannot divide by zero.",
  });
  assert.throws(() => calculate(20, "÷", -0), /Cannot divide by zero/);
});

test("rejects non-finite operands", () => {
  assert.throws(() => calculate(Number.NaN, "+", 1), /finite numbers/);
  assert.throws(() => calculate(1, "*", Number.POSITIVE_INFINITY), /finite numbers/);
});

test("rejects unsupported operators", () => {
  assert.throws(() => calculate(2, "^", 3), /Unsupported operator: \^/);
});

test("calculates modulo and rejects a zero divisor", () => {
  assert.equal(modulo(20, 6), 2);
  assert.equal(modulo(-20, 6), -2);
  assert.throws(() => modulo(20, 0), {
    name: "RangeError",
    message: "Cannot take modulo by zero.",
  });
  assert.throws(() => calculate(20, "%", 0), /Cannot take modulo by zero/);
});

test("matches the extended operations image examples", () => {
  assert.equal(modulo(5, 2), 1);
  assert.equal(power(2, 3), 8);
  assert.equal(squareRoot(16), 4);
});

test("calculates powers, including fractional and negative exponents", () => {
  assert.equal(power(2, 3), 8);
  assert.equal(power(2, -1), 0.5);
  assert.equal(power(9, 0.5), 3);
  assert.equal(calculate(3, "**", 2), 9);
});

test("rejects power results that are not finite real numbers", () => {
  assert.throws(() => power(-2, 0.5), /finite real number/);
  assert.throws(() => power(10, 1000), /finite real number/);
});

test("calculates square roots and rejects negative inputs", () => {
  assert.equal(squareRoot(0), 0);
  assert.equal(squareRoot(9), 3);
  assert.ok(Math.abs(squareRoot(2) ** 2 - 2) < 1e-12);
  assert.throws(() => squareRoot(-1), {
    name: "RangeError",
    message: "Cannot calculate the square root of a negative number.",
  });
});

test("new operations reject non-finite operands", () => {
  assert.throws(() => modulo(Number.NaN, 2), /finite numbers/);
  assert.throws(() => power(2, Number.POSITIVE_INFINITY), /finite numbers/);
  assert.throws(() => squareRoot(Number.NaN), /finite numbers/);
});

test("CLI prints each example result", () => {
  const examples = [
    ["2", "+", "3", "5"],
    ["10", "-", "4", "6"],
    ["45", "*", "2", "90"],
    ["20", "/", "5", "4"],
  ];

  for (const [left, operator, right, expected] of examples) {
    const result = spawnSync(
      process.execPath,
      [calculatorPath, left, operator, right],
      { encoding: "utf8" },
    );

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI exposes modulo, exponentiation, and square root", () => {
  const examples = [
    [["5", "%", "2"], "1"],
    [["2", "**", "3"], "8"],
    [["sqrt", "16"], "4"],
  ];

  for (const [args, expected] of examples) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout.trim(), expected);
    assert.equal(result.stderr, "");
  }
});

test("CLI reports division by zero and exits unsuccessfully", () => {
  const result = spawnSync(
    process.execPath,
    [calculatorPath, "20", "/", "0"],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /Cannot divide by zero/);
});

test("CLI reports errors for modulo by zero and negative square roots", () => {
  const moduloByZero = spawnSync(
    process.execPath,
    [calculatorPath, "20", "%", "0"],
    { encoding: "utf8" },
  );
  assert.equal(moduloByZero.status, 1);
  assert.match(moduloByZero.stderr, /Cannot take modulo by zero/);

  const negativeSquareRoot = spawnSync(
    process.execPath,
    [calculatorPath, "sqrt", "-1"],
    { encoding: "utf8" },
  );
  assert.equal(negativeSquareRoot.status, 1);
  assert.match(negativeSquareRoot.stderr, /square root of a negative number/);
});

test("CLI rejects missing and invalid operands", () => {
  const missingOperand = spawnSync(process.execPath, [calculatorPath, "2", "+"], {
    encoding: "utf8",
  });
  assert.equal(missingOperand.status, 1);
  assert.match(missingOperand.stderr, /Usage:/);

  const invalidOperand = spawnSync(
    process.execPath,
    [calculatorPath, "not-a-number", "+", "3"],
    { encoding: "utf8" },
  );
  assert.equal(invalidOperand.status, 1);
  assert.match(invalidOperand.stderr, /finite numbers/);
});
