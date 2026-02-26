const OPERATORS = ['+', '-', '*', '/'];

function permute(arr) {
  if (arr.length <= 1) return [arr];
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = permute(arr.slice(0, i).concat(arr.slice(i + 1)));
    for (const r of rest) {
      result.push([arr[i]].concat(r));
    }
  }
  return result;
}

function combine(a, b, op) {
  switch (op) {
    case '+': return { val: a.val + b.val, expr: `(${a.expr}+${b.expr})` };
    case '-': return { val: a.val - b.val, expr: `(${a.expr}-${b.expr})` };
    case '*': return { val: a.val * b.val, expr: `(${a.expr}*${b.expr})` };
    case '/': 
      if (b.val === 0) return null;
      return { val: a.val / b.val, expr: `(${a.expr}/${b.expr})` };
  }
}

function solve(numbers) {
  if (numbers.length === 1) {
    if (Math.abs(numbers[0].val - 24) < 0.0001) {
      return numbers[0].expr;
    }
    return null;
  }

  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      const a = numbers[i];
      const b = numbers[j];
      const rest = numbers.filter((_, idx) => idx !== i && idx !== j);

      for (const op of OPERATORS) {
        const candidates = [];
        
        if (op === '+' || op === '*') {
          candidates.push(combine(a, b, op));
          candidates.push(combine(b, a, op));
        } else {
          candidates.push(combine(a, b, op));
          candidates.push(combine(b, a, op));
        }

        for (const c of candidates) {
          if (c && c.val !== null && isFinite(c.val)) {
            const result = solve([...rest, { val: c.val, expr: c.expr }]);
            if (result) return result;
          }
        }
      }
    }
  }
  return null;
}

function hasSolution(numbers) {
  const numStrs = numbers.map(n => n.toString());
  const permutations = permute(numStrs);
  
  for (const perm of permutations) {
    const nums = perm.map(n => ({ val: parseFloat(n), expr: n }));
    const result = solve(nums);
    if (result) return true;
  }
  return false;
}

function generateGame() {
  let attempts = 0;
  let cards, solution;
  
  while (attempts < 1000) {
    cards = [];
    for (let i = 0; i < 4; i++) {
      cards.push(Math.floor(Math.random() * 13) + 1);
    }
    
    const numStrs = cards.map(n => n.toString());
    const permutations = permute(numStrs);
    
    for (const perm of permutations) {
      const nums = perm.map(n => ({ val: parseFloat(n), expr: n }));
      const result = solve(nums);
      if (result) {
        solution = result;
        return { cards, solution };
      }
    }
    attempts++;
  }
  
  cards = [3, 3, 8, 8];
  return { cards, solution: "((3*8)/(3/8))" };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/new-game') {
      const game = generateGame();
      return new Response(JSON.stringify(game), {
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (url.pathname === '/api/check' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { correct, cards } = body;
        
        return new Response(JSON.stringify({ correct }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } catch {
        return new Response(JSON.stringify({ 
          correct: false, 
          message: '解析错误' 
        }), {
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    if (url.pathname.startsWith('/api/')) {
      return new Response('Not Found', { status: 404 });
    }

    return env.ASSETS.fetch(request);
  }
};
