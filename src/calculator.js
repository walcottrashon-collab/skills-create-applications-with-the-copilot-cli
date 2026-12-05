#!/usr/bin/env node

// Supports addition (+), subtraction (-), multiplication (× or *), division (÷ or /),
// modulo (%), exponentiation (**), and square root (sqrt <number>).
function validateFiniteOperands(...operands) {
  if (!operands.every(Number.isFinite)) {
    throw new TypeError("Operands must be finite numbers.");
  }
}

function modulo(a, b) {
  validateFiniteOperands(a, b);
  if (b === 0) {
    throw new RangeError("Cannot take modulo by zero.");
  }
  return a % b;
}

function power(base, exponent) {
  validateFiniteOperands(base, exponent);
  const result = base ** exponent;
  if (!Number.isFinite(result)) {
    throw new RangeError("Power result must be a finite real number.");
  }
  return result;
}

function squareRoot(n) {
  validateFiniteOperands(n);
  if (n < 0) {
    throw new RangeError("Cannot calculate the square root of a negative number.");
  }
  return Math.sqrt(n);
}

function calculate(left, operator, right) {
  validateFiniteOperands(left, right);

  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "×":
    case "*":
      return left * right;
    case "÷":
    case "/":
      if (right === 0) {
        throw new RangeError("Cannot divide by zero.");
      }
      return left / right;
    case "%":
      return modulo(left, right);
    case "**":
      return power(left, right);
    default:
      throw new TypeError(`Unsupported operator: ${operator}`);
  }
}

function parseFiniteNumber(input) {
  const value = Number(input);
  if (input.trim() === "" || !Number.isFinite(value)) {
    throw new TypeError("Operands must be finite numbers.");
  }
  return value;
}

function main(args) {
  if (args.length === 2 && args[0] === "sqrt") {
    console.log(squareRoot(parseFiniteNumber(args[1])));
    return;
  }

  if (args.length !== 3) {
    throw new Error(
      "Usage: node src/calculator.js <number> <operator> <number> | sqrt <number>",
    );
  }

  const [leftInput, operator, rightInput] = args;
  console.log(calculate(parseFiniteNumber(leftInput), operator, parseFiniteNumber(rightInput)));
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
