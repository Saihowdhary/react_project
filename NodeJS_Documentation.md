# Node.js Documentation — Basics to Advanced

> Reference-style notes compiled for learning, with examples adapted from concepts commonly explained on GeeksforGeeks and the official Node.js docs.

## Table of Contents
1. Introduction to Node.js
2. Installing Node.js & npm
3. Node.js Architecture
4. Modules (CommonJS vs ES Modules)
5. npm & package.json
6. Core Modules
7. Asynchronous Programming
8. The Event Loop (Deep Dive)
9. Express.js Framework
10. Building REST APIs
11. Middleware
12. Database Integration (MySQL Example)
13. Error Handling
14. Debugging & Testing
15. Security Best Practices
16. Deployment
17. Advanced Topics (Streams, Cluster, Worker Threads, Child Process)
18. Flow Chart — How Everything Connects

---

## 1. Introduction to Node.js

**What is Node.js?**
Node.js is an open-source, cross-platform **JavaScript runtime environment** built on Chrome's **V8 JavaScript engine**. It allows JavaScript to run outside the browser — on servers, CLI tools, and desktop apps.

**Key Features:**
- **Single-threaded, event-driven, non-blocking I/O model** — handles many concurrent connections efficiently.
- **Asynchronous by default** — most APIs (file system, network) don't block the main thread.
- **npm (Node Package Manager)** — largest software registry in the world.
- **Cross-platform** — runs on Windows, Linux, macOS.

**Why use Node.js?**
- Great for I/O-heavy applications (APIs, real-time chat, streaming).
- Same language (JavaScript) on frontend and backend.
- Huge ecosystem via npm.

**Not ideal for:**
- CPU-intensive tasks (heavy computation blocks the single thread) — though Worker Threads help mitigate this.

---

## 2. Installing Node.js & npm

```bash
# Check installed versions
node -v
npm -v
```

- Download from [nodejs.org](https://nodejs.org) (LTS recommended for production).
- `npm` ships bundled with Node.js automatically.
- Use **nvm** (Node Version Manager) to manage multiple Node versions.

---

## 3. Node.js Architecture

Node.js is built on these core components:

| Component | Role |
|---|---|
| **V8 Engine** | Compiles & executes JavaScript (written by Google, also used in Chrome). |
| **libuv** | C library providing the **event loop**, thread pool, and async I/O (file system, DNS, networking). |
| **Node Bindings** | Glue code connecting JavaScript APIs to C/C++ libuv functionality. |
| **Event Loop** | Mechanism that handles async callbacks — the heart of Node's non-blocking model. |

**Single-Threaded but Concurrent:**
Node.js runs your JS code on **one main thread**, but offloads I/O operations (disk, network) to the OS or libuv's **thread pool** (default size: 4 threads), then resumes your code via callbacks when the operation completes.

---

## 4. Modules (CommonJS vs ES Modules)

### CommonJS (default in `.js` files unless configured otherwise)
```js
// module1.js
function add(a, b) { return a + b; }
module.exports = { add };

// index.js
const { add } = require('./module1.js');
console.log(add(2, 3)); // 5
```

### ES Modules (requires `"type": "module"` in package.json, or `.mjs` extension)
```js
// module1.mjs
export function add(a, b) { return a + b; }

// index.mjs
import { add } from './module1.mjs';
console.log(add(2, 3));
```

**Key Differences:**
| CommonJS | ES Modules |
|---|---|
| `require()` / `module.exports` | `import` / `export` |
| Synchronous loading | Supports async loading |
| Default in Node unless specified | Needs `"type": "module"` or `.mjs` |
| `this` refers to `module.exports` | `this` is `undefined` at top level |

> **Common error:** `Cannot use import statement outside a module` → fix by adding `"type": "module"` to `package.json`, or switch back to `require`.

---

## 5. npm & package.json

`package.json` describes your project and its dependencies.

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^5.3.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

**Common npm commands:**
```bash
npm init -y              # create package.json with defaults
npm install express      # install + save as dependency
npm install -D nodemon   # install as dev dependency
npm uninstall express    # remove a package
npm run dev               # run a custom script
npm update                 # update packages per semver rules
```

**Semantic Versioning (semver):** `MAJOR.MINOR.PATCH` (e.g., `5.3.0`)
- `^5.3.0` → compatible with `5.x.x` (no breaking changes)
- `~5.3.0` → compatible with `5.3.x` only

---

## 6. Core Modules

Node.js ships with built-in modules — no installation needed.

| Module | Purpose | Example |
|---|---|---|
| `fs` | File system read/write | `fs.readFileSync('file.txt', 'utf8')` |
| `path` | Handle file/directory paths | `path.join(__dirname, 'file.txt')` |
| `os` | OS-level info | `os.platform()`, `os.freemem()` |
| `http` | Create HTTP servers | `http.createServer((req,res)=>{...})` |
| `events` | Custom event emitters | `new EventEmitter()` |
| `url` | Parse URLs | `new URL('http://example.com')` |
| `stream` | Handle streaming data | `fs.createReadStream()` |
| `buffer` | Work with binary data | `Buffer.from('hello')` |
| `crypto` | Hashing, encryption | `crypto.randomUUID()` |
| `child_process` | Run shell commands/scripts | `exec()`, `spawn()` |

**File System example (async, Promise-based):**
```js
import fs from 'fs/promises';

async function readFile() {
  const data = await fs.readFile('data.txt', 'utf8');
  console.log(data);
}
```

**Basic HTTP server (no framework):**
```js
import http from 'http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from Node.js!');
});

server.listen(3000, () => console.log('Server running on port 3000'));
```

**EventEmitter example:**
```js
import { EventEmitter } from 'events';

const emitter = new EventEmitter();
emitter.on('greet', (name) => console.log(`Hello, ${name}!`));
emitter.emit('greet', 'Sai'); // Hello, Sai!
```

---

## 7. Asynchronous Programming

Node.js offers three evolving patterns to handle async code:

### a) Callbacks (oldest style)
```js
fs.readFile('file.txt', 'utf8', (err, data) => {
  if (err) return console.error(err);
  console.log(data);
});
```
Problem: nested callbacks lead to **"callback hell"**.

### b) Promises
```js
fs.promises.readFile('file.txt', 'utf8')
  .then(data => console.log(data))
  .catch(err => console.error(err));
```

### c) async/await (modern, most readable)
```js
async function readData() {
  try {
    const data = await fs.promises.readFile('file.txt', 'utf8');
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}
```

**Promise.all — run multiple async tasks in parallel:**
```js
const [a, b] = await Promise.all([fetchA(), fetchB()]);
```

---

## 8. The Event Loop (Deep Dive)

The event loop is what allows Node.js to perform non-blocking I/O despite JavaScript being single-threaded.

**Phases (in order, repeated each loop "tick"):**
1. **Timers** — executes `setTimeout` / `setInterval` callbacks.
2. **Pending callbacks** — executes I/O callbacks deferred from the previous cycle.
3. **Idle, prepare** — internal use only.
4. **Poll** — retrieves new I/O events; executes their callbacks (most I/O happens here).
5. **Check** — executes `setImmediate()` callbacks.
6. **Close callbacks** — e.g., `socket.on('close', ...)`.

**Microtasks** (Promises, `process.nextTick`) run **between every phase**, before moving to the next macrotask phase. `process.nextTick` has the highest priority of all.

```js
console.log('1 - start');
setTimeout(() => console.log('2 - timeout'), 0);
Promise.resolve().then(() => console.log('3 - promise'));
process.nextTick(() => console.log('4 - nextTick'));
console.log('5 - end');

// Output order: 1, 5, 4, 3, 2
```

---

## 9. Express.js Framework

Express is the most popular Node.js web framework — simplifies routing, middleware, and HTTP handling.

```bash
npm install express
```

```js
import express from 'express';
const app = express();

app.use(express.json()); // parse JSON request bodies

app.get('/', (req, res) => res.send('Home Page'));

app.listen(3000, () => console.log('Server started on port 3000'));
```

---

## 10. Building REST APIs

REST (Representational State Transfer) uses HTTP verbs to perform CRUD operations.

| Verb | Purpose | Example Route |
|---|---|---|
| GET | Read data | `GET /api/employees` |
| POST | Create data | `POST /api/employees` |
| PUT | Update (replace) | `PUT /api/employees/:id` |
| PATCH | Update (partial) | `PATCH /api/employees/:id` |
| DELETE | Remove data | `DELETE /api/employees/:id` |

```js
app.get('/api/employees', (req, res) => res.json(employees));

app.post('/api/employees', (req, res) => {
  const employee = req.body;
  employees.push(employee);
  res.status(201).json(employee);
});

app.put('/api/employees/:id', (req, res) => { /* update logic */ });
app.delete('/api/employees/:id', (req, res) => { /* delete logic */ });
```

---

## 11. Middleware

Middleware functions run **between** the request and the final route handler. They have access to `req`, `res`, and `next()`.

```js
// Custom logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next(); // pass control to the next middleware/route
});

// Built-in middleware
app.use(express.json());           // parse JSON bodies
app.use(express.urlencoded());     // parse form bodies

// Third-party middleware
import cors from 'cors';
app.use(cors());                   // allow cross-origin requests (needed when React runs on a different port)
```

**Error-handling middleware** (must have 4 parameters):
```js
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something went wrong!');
});
```

---

## 12. Database Integration (MySQL Example)

```bash
npm install mysql2
```

```js
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'yourpassword',
  database: 'mydb',
});

app.post('/api/employees', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO employees (name, email, password) VALUES (?, ?, ?)',
      [name, email, password]
    );
    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
```

Using **placeholders (`?`)** instead of string concatenation prevents **SQL injection**.

---

## 13. Error Handling

- **Synchronous errors:** use `try...catch`.
- **Async errors (Promises):** use `.catch()` or `try...catch` with `await`.
- **Uncaught exceptions / unhandled rejections** (last line of defense, log & exit):
```js
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
```
- In Express, always wrap async route handlers in `try/catch` and forward errors with `next(err)` to trigger error-handling middleware.

---

## 14. Debugging & Testing

**Debugging:**
```bash
node --inspect server.js      # open chrome://inspect in Chrome
node --inspect-brk server.js  # pause on first line
```
- VS Code: use the built-in **Run and Debug** panel with a `launch.json` config, or `console.log` for quick checks.

**Testing:**
- **Unit testing:** `Jest`, `Mocha` + `Chai`, or Node's built-in `node:test` module.
```js
import { test } from 'node:test';
import assert from 'node:assert';

test('adds numbers', () => {
  assert.strictEqual(1 + 2, 3);
});
```
- **API testing:** `Supertest` (often paired with Jest) to test Express routes end-to-end.

---

## 15. Security Best Practices

- Never commit secrets (DB passwords, API keys) — use **environment variables** (`.env` + `dotenv` package).
- Validate & sanitize all user input (e.g., `express-validator`).
- Use parameterized queries (prevents SQL injection — see Section 12).
- Set security headers with `helmet`: `app.use(helmet())`.
- Enable CORS only for trusted origins, not `*` in production.
- Hash passwords with `bcrypt` — never store plain text passwords.
- Keep dependencies updated (`npm audit`).

---

## 16. Deployment

- **Process managers:** `PM2` keeps your app alive, restarts on crash, supports clustering.
```bash
npm install -g pm2
pm2 start server.js --name my-app
```
- **Environment config:** use `.env` files with `dotenv`, never hardcode secrets.
- **Common hosting options:** Render, Railway, AWS (EC2/Elastic Beanstalk), Azure App Service, Heroku.
- **Reverse proxy:** Nginx in front of Node.js to handle SSL, load balancing, static files.

---

## 17. Advanced Topics

**Streams** — process data piece-by-piece instead of loading it all into memory:
```js
import fs from 'fs';
const readStream = fs.createReadStream('bigfile.txt');
const writeStream = fs.createWriteStream('copy.txt');
readStream.pipe(writeStream);
```
Types: `Readable`, `Writable`, `Duplex`, `Transform`.

**Cluster module** — spawn multiple Node processes to use all CPU cores:
```js
import cluster from 'cluster';
import os from 'os';

if (cluster.isPrimary) {
  os.cpus().forEach(() => cluster.fork());
} else {
  // worker process runs the actual server
}
```

**Worker Threads** — run CPU-intensive JS code off the main thread (unlike `cluster`, shares memory via `SharedArrayBuffer`):
```js
import { Worker } from 'worker_threads';
new Worker('./heavy-task.js');
```

**Child Process** — run external commands/scripts:
```js
import { exec } from 'child_process';
exec('ls -la', (err, stdout) => console.log(stdout));
```

---

## 18. Flow Chart — How Everything Connects

See the rendered diagram for how Node.js's architecture, core modules, and application layers (Express, middleware, database) relate to each other.
```
