# Agent Guidelines for 24games

## Project Overview

This is a Cloudflare Workers project implementing a "24 game" - a math puzzle game where players use 4 numbers to reach 24 using basic arithmetic operations. The project consists of:

- **Backend**: Cloudflare Worker in `src/index.js` (ES modules)
- **Frontend**: Vanilla JavaScript in `static/game.js`, HTML in `static/index.html`, CSS in `static/style.css`

## Build & Development Commands

```bash
# Start local development server
npm run dev

# Deploy to Cloudflare Workers
npm run deploy
```

The project uses [Wrangler](https://developers.cloudflare.com/workers/wrangler/) v4 for Cloudflare Workers development and deployment.

### Testing

**No test framework is currently configured.** To add tests:

```bash
# Install a test framework (Vitest recommended for Workers)
npm install -D vitest

# Run all tests
npx vitest run

# Run a single test file
npx vitest run src/index.test.js

# Run tests in watch mode
npx vitest
```

### Linting & Type Checking

**No linting or type checking is configured.** To add:

```bash
# Install ESLint
npm install -D eslint @eslint/js

# Install Prettier
npm install -D prettier

# Run ESLint
npx eslint src/

# Check formatting
npx prettier --check .
```

## Code Style Guidelines

### General Principles

- Use ES modules (`export default`, `import`) in `src/`
- Use regular scripts in `static/` (client-side vanilla JS)
- Keep functions small and focused
- Use meaningful variable names

### Naming Conventions

- **Variables/functions**: camelCase (e.g., `generateGame`, `solveNumbers`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `OPERATORS`, `SUITS`)
- **Files**: kebab-case (e.g., `game.js`, `index.js`)

### JavaScript Conventions

- Constants at module top: `const OPERATORS = ['+', '-', '*', '/']`
- Function declarations for top-level functions
- Arrow functions for callbacks: `numbers.map(n => n * 2)`
- Use `const` over `let`

### Error Handling

Use try/catch for async operations and validate inputs early. Return meaningful error responses.

### Cloudflare Worker Patterns

```javascript
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/endpoint') {
      // handle...
    }
    return new Response(JSON.stringify({ data: 'value' }), {
      headers: { 'Content-Type': 'application/json' }
    });
    return env.ASSETS.fetch(request);
  }
};
```

### Frontend (static/game.js)

- Use IIFE or module pattern to avoid global scope pollution
- Keep DOM manipulation in dedicated render functions
- Handle errors gracefully with user feedback

### Code Formatting Preferences

- 2-space indentation
- No semicolons at end of statements
- Single quotes for strings
- Trailing commas in arrays/objects
- Max line length: 100 characters

### Imports

```javascript
// In src/index.js (ES modules)
import { someFunction } from './utils.js';
import defaultExport from './module.js';
```

## Adding New Features

1. Backend routes go in `src/index.js` under the `fetch` handler
2. Frontend logic goes in `static/game.js`
3. Styles go in `static/style.css`
4. New pages go in `static/` and are served via Cloudflare Pages

## Environment Variables

Configuration goes in `wrangler.toml`. Do not commit secrets - use Cloudflare secrets:
`wrangler secret put SECRET_NAME`

## Useful Resources

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Wrangler CLI Reference](https://developers.cloudflare.com/workers/wrangler/)
- [Cloudflare Pages](https://developers.cloudflare.com/pages/)
