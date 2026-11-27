// Calculadora básica: operações sequenciais, porcentagem e suporte ao teclado.
const display = document.querySelector('#display');
const history = document.querySelector('#history');
const keyboard = document.querySelector('#keyboard');

let current = '0';
let previous = null;
let operator = null;
let waitingForNext = false;
let historyText = '';

const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

function formatNumber(value) {
  if (value === 'Erro') return value;
  return value.replace('.', ',');
}

function render() {
  display.textContent = formatNumber(current);
  history.textContent = historyText;
}

function reset() {
  current = '0';
  previous = null;
  operator = null;
  waitingForNext = false;
  historyText = '';
}

function inputDigit(digit) {
  if (current === 'Erro') reset();
  if (waitingForNext) {
    current = digit;
    waitingForNext = false;
    return;
  }
  if (current.replace(/[-.]/g, '').length >= 14) return;
  current = current === '0' ? digit : current === '-0' ? '-' + digit : current + digit;
}

function inputDecimal() {
  if (current === 'Erro') reset();
  if (waitingForNext) {
    current = '0.';
    waitingForNext = false;
  } else if (!current.includes('.')) {
    current += '.';
  }
}

function compute(a, b, op) {
  let result;
  switch (op) {
    case '+': result = a + b; break;
    case '-': result = a - b; break;
    case '*': result = a * b; break;
    case '/': result = b === 0 ? NaN : a / b; break;
    default: return null;
  }
  if (!Number.isFinite(result)) return null;
  return String(Number(result.toPrecision(12)));
}

function chooseOperator(nextOperator) {
  if (current === 'Erro') return;
  if (operator && !waitingForNext) {
    const result = compute(previous, Number(current), operator);
    if (result === null) {
      current = 'Erro';
      previous = null;
      operator = null;
      historyText = 'Não é possível dividir por zero';
      return;
    }
    current = result;
  }
  previous = Number(current);
  operator = nextOperator;
  waitingForNext = true;
  historyText = formatNumber(current) + ' ' + symbols[operator];
}

function equals() {
  if (current === 'Erro' || operator === null || previous === null || waitingForNext) return;
  const expression = formatNumber(String(previous)) + ' ' + symbols[operator] + ' ' + formatNumber(current) + ' =';
  const result = compute(previous, Number(current), operator);
  current = result ?? 'Erro';
  historyText = result === null ? 'Não é possível dividir por zero' : expression;
  previous = null;
  operator = null;
  waitingForNext = true;
}

function percent() {
  if (current === 'Erro') return;
  current = String(Number(current) / 100);
  waitingForNext = false;
}

function toggleSign() {
  if (current === 'Erro') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  waitingForNext = false;
}

function backspace() {
  if (current === 'Erro') {
    reset();
    return;
  }
  if (waitingForNext) return;
  current = current.length <= 1 || (current.length === 2 && current.startsWith('-'))
    ? '0'
    : current.slice(0, -1);
}

function handleInput({ digit, operator: op, action }) {
  if (digit !== undefined) inputDigit(digit);
  else if (op) chooseOperator(op);
  else {
    switch (action) {
      case 'clear': reset(); break;
      case 'backspace': backspace(); break;
      case 'decimal': inputDecimal(); break;
      case 'percent': percent(); break;
      case 'sign': toggleSign(); break;
      case 'equals': equals(); break;
    }
  }
  render();
}

keyboard.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || !keyboard.contains(button)) return;
  handleInput(button.dataset);
});

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  // Impede que Enter dispare duas vezes um botão que estiver em foco.
  if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
    event.preventDefault();
  }
  let input = null;
  if (/^[0-9]$/.test(event.key)) input = { digit: event.key };
  else if (event.key === '.' || event.key === ',') input = { action: 'decimal' };
  else if (['+', '-', '*', '/'].includes(event.key)) input = { operator: event.key };
  else if (event.key === 'Enter' || event.key === '=') input = { action: 'equals' };
  else if (event.key === 'Escape') input = { action: 'clear' };
  else if (event.key === 'Backspace') input = { action: 'backspace' };
  else if (event.key === '%') input = { action: 'percent' };
  if (input) {
    event.preventDefault();
    handleInput(input);
  }
});

render();
