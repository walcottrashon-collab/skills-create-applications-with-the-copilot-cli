const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");
const { calculate } = require("../calculator");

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
