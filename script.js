const display = document.getElementById('display');
const buttons = document.querySelector('.buttons');

let expr = '';

const OPERATORS = ['+', '-', '*', '/'];

function render() {
  display.textContent = (expr || '0')
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/-/g, '−');
}

function appendValue(value) {
  const last = expr.slice(-1);

  // Operators
  if (OPERATORS.includes(value)) {
    if (expr === '') {
      if (value === '-') expr = '-';
      return;
    }
    if (OPERATORS.includes(last)) {
      expr = expr.slice(0, -1) + value;
    } else {
      expr += value;
    }
    return;
  }

  // Percent
  if (value === '/100') {
    if (expr === '' || OPERATORS.includes(last)) return;
    expr += '/100';
    return;
  }

  // Decimal point: only one per number
  if (value === '.') {
    const currentNumber = expr.split(/[+\-*/]/).pop();
    if (currentNumber.includes('.')) return;
    if (expr === '' || OPERATORS.includes(last)) expr += '0';
    expr += '.';
    return;
  }

  // Digits
  if (expr === '0') {
    expr = value;
  } else {
    expr += value;
  }
}

function calculate(text) {
  // Only allow digits, operators, dot and spaces before evaluating
  if (!/^[0-9+\-*/. ]+$/.test(text)) throw new Error('Invalid expression');
  if (OPERATORS.includes(text.slice(-1))) throw new Error('Incomplete expression');

  const result = Function('"use strict"; return (' + text + ');')();
  if (!Number.isFinite(result)) throw new Error('Math error');

  return parseFloat(result.toFixed(10));
}

function equals() {
  if (expr === '') return;
  try {
    expr = String(calculate(expr));
  } catch (e) {
    expr = '';
    display.textContent = 'Error';
    return;
  }
  render();
}

function clearAll() {
  expr = '';
  render();
}

function backspace() {
  expr = expr.slice(0, -1);
  render();
}

buttons.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const action = button.dataset.action;
  if (action === 'clear') return clearAll();
  if (action === 'back') return backspace();
  if (action === 'equals') return equals();

  appendValue(button.dataset.value);
  render();
});

document.addEventListener('keydown', (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    appendValue(key);
  } else if (key === '.' || key === ',') {
    appendValue('.');
  } else if (['+', '-', '*', '/'].includes(key)) {
    appendValue(key);
  } else if (key === 'Enter' || key === '=') {
    event.preventDefault();
    return equals();
  } else if (key === 'Backspace') {
    return backspace();
  } else if (key === 'Escape' || key === 'Delete') {
    return clearAll();
  } else if (key === '%') {
    appendValue('/100');
  } else {
    return;
  }
  render();
});

render();
