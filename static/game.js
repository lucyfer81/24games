const SUITS = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const SUIT_ICONS = { spade: '♠', heart: '♥', club: '♣', diamond: '♦' };

const state = {
  cards: [],
  slots: [],
  score: 0,
  lives: 3,
  time: 60,
  timer: null,
  gameOver: false
};

const elements = {
  handCards: document.getElementById('hand-cards'),
  slots: document.getElementById('slots'),
  score: document.getElementById('score'),
  time: document.getElementById('time'),
  lives: document.getElementById('lives'),
  message: document.getElementById('message'),
  submitBtn: document.getElementById('submit-btn'),
  modal: document.getElementById('modal'),
  modalTitle: document.getElementById('modal-title'),
  modalText: document.getElementById('modal-text'),
  restartBtn: document.getElementById('restart-btn')
};

function getSuitIcon(value) {
  const icons = ['♠', '♥', '♣', '♦'];
  return icons[value % 4];
}

function getCardColor(value) {
  const icon = getSuitIcon(value);
  return (icon === '♥' || icon === '♦') ? 'red' : 'black';
}

function formatValue(value) {
  return SUITS[value] || value.toString();
}

function createCardElement(value, index) {
  const card = document.createElement('div');
  card.className = `card ${getCardColor(value)}`;
  card.draggable = true;
  card.dataset.index = index;
  card.dataset.value = value;
  card.innerHTML = `
    <span class="suit">${getSuitIcon(value)}</span>
    <span class="value">${formatValue(value)}</span>
  `;
  
  card.addEventListener('dragstart', handleDragStart);
  card.addEventListener('dragend', handleDragEnd);
  card.addEventListener('click', handleCardClick);
  
  return card;
}

function handleCardClick(e) {
  const cardIndex = parseInt(e.currentTarget.dataset.index);
  const value = state.cards[cardIndex];
  
  const firstEmpty = state.slots.findIndex(s => s === null);
  if (firstEmpty !== -1) {
    state.slots[firstEmpty] = { type: 'card', value, cardIndex };
    renderSlots();
  }
}

function handleDragStart(e) {
  e.dataTransfer.setData('type', 'card');
  e.dataTransfer.setData('value', e.target.dataset.value);
  e.dataTransfer.setData('index', e.target.dataset.index);
  e.target.classList.add('dragging');
}

function handleDragEnd(e) {
  e.target.classList.remove('dragging');
}

function initSlots() {
  const slotElements = elements.slots.querySelectorAll('.slot');
  slotElements.forEach(slot => {
    slot.addEventListener('dragover', handleDragOver);
    slot.addEventListener('dragleave', handleDragLeave);
    slot.addEventListener('drop', handleDrop);
    slot.addEventListener('click', handleSlotClick);
  });
}

function handleDragOver(e) {
  e.preventDefault();
  e.target.classList.add('drag-over');
}

function handleDragLeave(e) {
  e.target.classList.remove('drag-over');
}

function handleDrop(e) {
  e.preventDefault();
  e.target.classList.remove('drag-over');
  
  const type = e.dataTransfer.getData('type');
  const slotIndex = parseInt(e.target.dataset.index);
  
  if (slotIndex === undefined || slotIndex < 0) return;
  
  if (type === 'card') {
    const cardIndex = parseInt(e.dataTransfer.getData('index'));
    const value = state.cards[cardIndex];
    
    if (!state.slots[slotIndex]) {
      state.slots[slotIndex] = { type: 'card', value: value, cardIndex };
      renderSlots();
    }
  } else if (type === 'op') {
    const opValue = e.dataTransfer.getData('value');
    if (!state.slots[slotIndex]) {
      state.slots[slotIndex] = { type: 'op', value: opValue };
      renderSlots();
    }
  }
}

function handleSlotClick(e) {
  const slotIndex = parseInt(e.target.dataset.index);
  if (state.slots[slotIndex]) {
    state.slots[slotIndex] = null;
    renderSlots();
  }
}

function renderCards() {
  elements.handCards.innerHTML = '';
  state.cards.forEach((value, index) => {
    const cardEl = createCardElement(value, index);
    elements.handCards.appendChild(cardEl);
  });
}

function renderSlots() {
  const slotElements = elements.slots.querySelectorAll('.slot');
  slotElements.forEach((slot, index) => {
    const item = state.slots[index];
    if (item) {
      if (item.type === 'card') {
        slot.textContent = formatValue(item.value);
        slot.className = `slot filled ${getCardColor(item.value)}`;
      } else if (item.type === 'op') {
        slot.textContent = item.value;
        slot.className = 'slot filled op-slot';
      }
    } else {
      slot.textContent = '';
      slot.className = 'slot';
    }
  });
}

function handleOperatorClick(e) {
  const op = e.target.dataset.op;
  
  if (op === 'clear') {
    const lastIndex = [...state.slots].reverse().findIndex(s => s !== null);
    if (lastIndex !== -1) {
      state.slots[state.slots.length - 1 - lastIndex] = null;
    }
  } else {
    const firstEmpty = state.slots.findIndex(s => s === null);
    if (firstEmpty !== -1) {
      state.slots[firstEmpty] = { type: 'op', value: op };
    }
  }
  
  renderSlots();
}

function getExpression() {
  return state.slots
    .filter(s => s !== null)
    .map(s => s.type === 'card' ? s.value.toString() : s.value)
    .join(' ');
}

const CARD_VALUES = { A: '1', J: '11', Q: '12', K: '13' };

function evaluate(expr) {
  try {
    let processed = expr;
    for (const [letter, value] of Object.entries(CARD_VALUES)) {
      processed = processed.split(letter).join(value);
    }
    const sanitized = processed.replace(/[^0-9+\-*/().]/g, '');
    
    if (!sanitized || sanitized.includes('//') || sanitized.includes('/*')) {
      return { valid: false };
    }
    
    const result = evaluateExpression(sanitized);
    return { valid: true, result };
  } catch {
    return { valid: false };
  }
}

function evaluateExpression(expr) {
  let tokens = tokenize(expr);
  return parseAddSub(tokens);
}

function tokenize(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    if (/\s/.test(expr[i])) {
      i++;
    } else if (/[+\-*/()]/.test(expr[i])) {
      tokens.push({ type: 'op', value: expr[i] });
      i++;
    } else if (/[0-9]/.test(expr[i])) {
      let num = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        num += expr[i];
        i++;
      }
      tokens.push({ type: 'num', value: parseFloat(num) });
    } else {
      i++;
    }
  }
  return tokens;
}

function parseAddSub(tokens) {
  let left = parseMulDiv(tokens);
  
  while (tokens.length > 0 && (tokens[0].value === '+' || tokens[0].value === '-')) {
    const op = tokens.shift().value;
    const right = parseMulDiv(tokens);
    left = op === '+' ? left + right : left - right;
  }
  
  return left;
}

function parseMulDiv(tokens) {
  let left = parsePrimary(tokens);
  
  while (tokens.length > 0 && (tokens[0].value === '*' || tokens[0].value === '/')) {
    const op = tokens.shift().value;
    const right = parsePrimary(tokens);
    if (op === '/') {
      if (right === 0) throw new Error('Division by zero');
      left = left / right;
    } else {
      left = left * right;
    }
  }
  
  return left;
}

function parsePrimary(tokens) {
  if (tokens.length === 0) throw new Error('Unexpected end of expression');
  
  const token = tokens.shift();
  
  if (token.type === 'num') {
    return token.value;
  }
  
  if (token.value === '(') {
    const result = parseAddSub(tokens);
    if (tokens.length === 0 || tokens.shift().value !== ')') {
      throw new Error('Missing closing parenthesis');
    }
    return result;
  }
  
  throw new Error('Unexpected token');
}

function checkParenthesis(expr) {
  let depth = 0;
  for (const char of expr) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (depth < 0) return false;
  }
  return depth === 0;
}

async function submitAnswer() {
  const expression = getExpression().replace(/\s+/g, '');
  
  if (!expression) {
    showMessage('请先输入算式', 'error');
    return;
  }
  
  if (!checkParenthesis(expression)) {
    showMessage('括号未配对', 'error');
    return;
  }
  
  const evalResult = evaluate(expression);
  if (!evalResult.valid) {
    showMessage('无效表达式', 'error');
    return;
  }
  
  const isCorrect = Math.abs(evalResult.result - 24) < 0.0001;
  
  elements.submitBtn.disabled = true;
  
  try {
    const response = await fetch('/api/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correct: isCorrect, cards: state.cards })
    });
    
    const result = await response.json();
    
    if (result.correct) {
      state.score += 10;
      elements.score.textContent = state.score;
      showMessage('正确！+10分', 'success');
      elements.slots.classList.add('pulse');
      setTimeout(() => elements.slots.classList.remove('pulse'), 600);
      
      setTimeout(newGame, 1000);
    } else {
      state.lives--;
      elements.lives.textContent = state.lives;
      showMessage(`结果=${evalResult.result}`, 'error');
      elements.slots.classList.add('shake');
      setTimeout(() => elements.slots.classList.remove('shake'), 400);
      
      if (state.lives <= 0) {
        endGame();
      }
    }
  } catch (err) {
    showMessage('网络错误', 'error');
  }
  
  elements.submitBtn.disabled = false;
}

function showMessage(text, type) {
  elements.message.textContent = text;
  elements.message.className = `message ${type}`;
}

async function newGame() {
  try {
    const response = await fetch('/api/new-game');
    const game = await response.json();
    
    state.cards = game.cards;
    state.slots = new Array(16).fill(null);
    
    renderCards();
    renderSlots();
    showMessage('', '');
    
    // startTimer(); // 倒计时已禁用
  } catch (err) {
    showMessage('加载失败', 'error');
  }
}

function startTimer() {
  if (state.timer) clearInterval(state.timer);
  
  state.time = 60;
  elements.time.textContent = state.time;
  
  state.timer = setInterval(() => {
    state.time--;
    elements.time.textContent = state.time;
    
    if (state.time <= 0) {
      clearInterval(state.timer);
      endGame();
    }
  }, 1000);
}

function endGame() {
  state.gameOver = true;
  clearInterval(state.timer);
  
  elements.modalTitle.textContent = '游戏结束';
  elements.modalText.textContent = `最终得分: ${state.score}`;
  elements.modal.classList.add('show');
}

function restartGame() {
  state.score = 0;
  state.lives = 3;
  state.gameOver = false;
  
  elements.score.textContent = '0';
  elements.lives.textContent = '3';
  elements.modal.classList.remove('show');
  
  newGame();
}

function init() {
  document.querySelectorAll('.op-btn').forEach(btn => {
    btn.draggable = true;
    btn.addEventListener('click', handleOperatorClick);
    btn.addEventListener('dragstart', handleOpDragStart);
    btn.addEventListener('dragend', handleOpDragEnd);
  });
  
  elements.submitBtn.addEventListener('click', submitAnswer);
  elements.restartBtn.addEventListener('click', restartGame);
  
  initSlots();
  newGame();
}

function handleOpDragStart(e) {
  e.dataTransfer.setData('type', 'op');
  e.dataTransfer.setData('value', e.target.dataset.op);
  e.target.classList.add('dragging');
}

function handleOpDragEnd(e) {
  e.target.classList.remove('dragging');
}

init();
