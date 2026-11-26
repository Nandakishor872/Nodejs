# Node.js Concepts with Examples

## Basics

### 1. Node.js Basics — runtime, event loop, npm, node REPL

**Runtime**: Node.js runs JavaScript outside the browser using the V8 engine.

```js
// hello.js
console.log('Node version:', process.version);
console.log('Platform:', process.platform);
```

```bash
node hello.js
```

**Event loop**: Node handles async work without blocking the main thread.

```js
console.log('1. start');
setTimeout(() => console.log('3. timeout callback'), 0);
console.log('2. end');
```

**npm**: Node package manager for installing and managing dependencies.

```bash
npm init -y
npm install lodash
npm uninstall lodash
```

**Node REPL**: Interactive shell for quick experiments.

```bash
node
> 2 + 3
5
> const name = 'Node'
undefined
> name.toUpperCase()
'NODE'
> .exit
```

---

### 2. Modules — CommonJS vs ES Modules

**CommonJS** (`require` / `module.exports`) - default in many Node projects.

```js
// math.cjs / math.js with "type":"commonjs"
function add(a, b) {
  return a + b;
}
module.exports = { add };
```

```js
// app.js
const { add } = require('./math');
console.log(add(2, 3)); // 5
```

**ES Modules** (`import` / `export`) - use `"type": "module"` in package.json or `.mjs`.

```js
// math.mjs
export function add(a, b) {
  return a + b;
}
export default function multiply(a, b) {
  return a * b;
}
```

```js
// app.mjs
import multiply, { add } from './math.mjs';
console.log(add(2, 3));      // 5
console.log(multiply(2, 3)); // 6
```

---

### 3. File System — fs (read/write, sync vs async, streams basics)

```js
const fs = require('fs');
const fsp = require('fs/promises');

// Async callback
fs.writeFile('note.txt', 'Hello Node', (err) => {
  if (err) return console.error(err);
  fs.readFile('note.txt', 'utf8', (err, data) => {
    if (err) return console.error(err);
    console.log('callback read:', data);
  });
});

// Sync (blocks event loop - use sparingly)
fs.writeFileSync('sync.txt', 'Sync content');
const syncData = fs.readFileSync('sync.txt', 'utf8');
console.log('sync read:', syncData);

// Promise/async-await
async function run() {
  await fsp.writeFile('async.txt', 'Async content');
  const data = await fsp.readFile('async.txt', 'utf8');
  console.log('async read:', data);
}
run().catch(console.error);

// Stream basics (good for large files)
const readStream = fs.createReadStream('note.txt', 'utf8');
const writeStream = fs.createWriteStream('copy.txt');
readStream.pipe(writeStream);
writeStream.on('finish', () => console.log('file copied'));
```

---

### 4. Path & OS — path, __dirname, process, environment variables

```js
const path = require('path');
const os = require('os');

console.log('__dirname:', __dirname);
console.log('__filename:', __filename);

const filePath = path.join(__dirname, 'data', 'users.json');
console.log('joined:', filePath);
console.log('basename:', path.basename(filePath));
console.log('ext:', path.extname(filePath));
console.log('resolved:', path.resolve('data', 'users.json'));

console.log('OS:', os.platform(), os.arch());
console.log('CPUs:', os.cpus().length);
console.log('Free memory:', os.freemem());

console.log('PID:', process.pid);
console.log('CWD:', process.cwd());
console.log('NODE_ENV:', process.env.NODE_ENV);

// Set env vars: NODE_ENV=development node app.js (Linux/macOS)
// PowerShell: $env:NODE_ENV='development'; node app.js
const port = process.env.PORT || 3000;
console.log('Port:', port);
```

---

### 5. Async JavaScript — callbacks, Promises, async/await, error handling

```js
// Callback
function fetchUserCallback(id, callback) {
  setTimeout(() => {
    if (!id) return callback(new Error('id required'));
    callback(null, { id, name: 'Ada' });
  }, 300);
}

fetchUserCallback(1, (err, user) => {
  if (err) return console.error('callback error:', err.message);
  console.log('callback user:', user);
});

// Promise
function fetchUserPromise(id) {
  return new Promise((resolve, reject) => {
    if (!id) reject(new Error('id required'));
    else resolve({ id, name: 'Ada' });
  });
}

fetchUserPromise(1)
  .then((user) => console.log('promise user:', user))
  .catch((err) => console.error('promise error:', err.message));

// async/await + error handling
async function main() {
  try {
    const user = await fetchUserPromise(1);
    console.log('async user:', user);
  } catch (err) {
    console.error('async error:', err.message);
  } finally {
    console.log('done');
  }
}

main();
```

---

### 6. HTTP Server — built-in http module, requests/responses, routing

```js
const http = require('http');

const server = http.createServer((req, res) => {
  const { method, url } = req;

  if (method === 'GET' && url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('Home');
  }

  if (method === 'GET' && url === '/api/users') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify([{ id: 1, name: 'Ada' }]));
  }

  if (method === 'POST' && url === '/api/users') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      const user = JSON.parse(body || '{}');
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'created', user }));
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(3000, () => console.log('Server on http://localhost:3000'));
```

---

### 7. npm Fundamentals — package.json, install, scripts, semver, .gitignore

**package.json** defines project metadata, scripts, and dependencies.

```json
{
  "name": "my-app",
  "version": "1.0.0",
  "type": "commonjs",
  "scripts": {
    "start": "node index.js",
    "dev": "node --watch index.js",
    "test": "node --test"
  },
  "dependencies": {
    "express": "^5.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

```bash
npm install            # install from package.json
npm install express    # dependency
npm install -D nodemon # devDependency
npm run dev            # run script
```

**Semver**: `MAJOR.MINOR.PATCH`
- `^1.2.3` allows compatible minor/patch updates (`>=1.2.3 <2.0.0`)
- `~1.2.3` allows patch updates (`>=1.2.3 <1.3.0`)
- `1.2.3` exact version

**.gitignore** example:

```gitignore
node_modules/
.env
dist/
coverage/
*.log
.DS_Store
```

---

### 8. Debugging — console, node --inspect, VS Code debugger

```js
function calculateTotal(items) {
  console.log('items:', items); // basic logging
  console.table(items);          // tabular logging
  console.time('total');
  const total = items.reduce((sum, item) => sum + item.price, 0);
  console.timeEnd('total');
  console.assert(total >= 0, 'total should not be negative');
  return total;
}

calculateTotal([{ name: 'A', price: 10 }, { name: 'B', price: 20 }]);
```

```bash
node --inspect app.js
node --inspect-brk app.js   # break on first line
```

Open `chrome://inspect` or use VS Code **Run and Debug**.

**VS Code `.vscode/launch.json`** example:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug App",
      "program": "${workspaceFolder}/index.js",
      "skipFiles": ["<node_internals>/**"]
    }
  ]
}
```

---

## Intermediate

### 1. Express — routing, middleware, error middleware, REST APIs

```js
const express = require('express');
const app = express();

app.use(express.json()); // built-in middleware

// custom middleware
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// routing / REST
app.get('/api/users/:id', (req, res) => {
  res.json({ id: req.params.id, name: 'Ada' });
});

app.post('/api/users', (req, res) => {
  res.status(201).json({ id: 2, ...req.body });
});

// error middleware (4 args)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(3000, () => console.log('Express on :3000'));
```

---

### 2. Databases — MongoDB (Mongoose) or PostgreSQL (Prisma/Sequelize)

**MongoDB + Mongoose**

```js
const mongoose = require('mongoose');

await mongoose.connect(process.env.MONGO_URI);

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

await User.create({ email: 'ada@example.com', name: 'Ada' });
const users = await User.find({ name: 'Ada' });
```

**PostgreSQL + Prisma** (`schema.prisma`)

```prisma
model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  name  String?
}
```

```js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

await prisma.user.create({ data: { email: 'ada@example.com', name: 'Ada' } });
const users = await prisma.user.findMany();
```

---

### 3. Authentication — sessions, cookies, JWT, bcrypt, OAuth basics

```js
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

// bcrypt password hashing
app.post('/register', async (req, res) => {
  const hash = await bcrypt.hash(req.body.password, 10);
  // save { email, password: hash }
  res.status(201).json({ email: req.body.email, password: hash });
});

app.post('/login', async (req, res) => {
  const user = { id: 1, email: 'ada@example.com', passwordHash: '...' };
  const ok = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  // JWT
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// JWT auth middleware
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}
```

**Sessions/cookies**: `express-session` stores session id in cookie; server keeps session state.
**OAuth basics**: redirect user to provider (Google/GitHub), receive callback code, exchange for tokens, create/login local user.

---

### 4. Validation & Security — Zod/Joi, CORS, helmet, rate limiting, input sanitization

```js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');

const app = express();
app.use(express.json());
app.use(helmet());
app.use(cors({ origin: 'https://example.com' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

const userSchema = z.object({
  email: z.string().email(),
  age: z.number().int().min(18),
});

app.post('/users', (req, res) => {
  const result = userSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: result.error.flatten() });
  }
  // sanitize/escape output as needed; use parameterized queries for DB
  res.json({ ok: true, data: result.data });
});
```

---

### 5. Streams & Events — stream, EventEmitter, backpressure

```js
const { EventEmitter } = require('events');
const fs = require('fs');
const { Transform } = require('stream');

// EventEmitter
const bus = new EventEmitter();
bus.on('user:created', (user) => console.log('created', user));
bus.emit('user:created', { id: 1 });

// Transform stream
const upper = new Transform({
  transform(chunk, enc, cb) {
    cb(null, chunk.toString().toUpperCase());
  }
});

fs.createReadStream('input.txt')
  .pipe(upper)
  .pipe(fs.createWriteStream('output.txt'));

// Backpressure: write() returns false when buffer is full
const ws = fs.createWriteStream('big.txt');
function writeMany() {
  for (let i = 0; i < 1e6; i++) {
    const ok = ws.write(`line ${i}\n`);
    if (!ok) {
      ws.once('drain', writeMany); // resume when ready
      return;
    }
  }
  ws.end();
}
writeMany();
```

---

### 6. Testing — Jest/Mocha, Supertest, unit & integration tests

```js
// math.js
export const sum = (a, b) => a + b;
```

```js
// math.test.js (Jest/Vitest style)
import { sum } from './math.js';

test('sum adds numbers', () => {
  expect(sum(2, 3)).toBe(5);
});
```

```js
// app.test.js (Supertest integration test)
const request = require('supertest');
const app = require('./app'); // express app

test('GET /health returns 200', async () => {
  const res = await request(app).get('/health');
  expect(res.statusCode).toBe(200);
  expect(res.body).toEqual({ ok: true });
});
```

```bash
npm test
```

---

### 7. Environment Config — dotenv, config management, logging (Winston/Pino)

```bash
# .env
PORT=3000
DATABASE_URL=postgres://user:pass@localhost:5432/app
JWT_SECRET=super-secret
```

```js
require('dotenv').config();
// or: import 'dotenv/config'

const config = {
  port: Number(process.env.PORT || 3000),
  dbUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
};

// Pino logger
const pino = require('pino');
const logger = pino({ level: process.env.LOG_LEVEL || 'info' });
logger.info({ port: config.port }, 'server starting');
logger.error({ err: new Error('boom') }, 'request failed');
```

---

### 8. Git & Deployment Basics — PM2, hosting (Render/Railway/VPS)

```bash
git init
git add .
git commit -m "feat: initial API"
git branch -M main
git remote add origin <repo-url>
git push -u origin main
```

```bash
npm install -g pm2
pm2 start index.js --name my-api
pm2 logs my-api
pm2 restart my-api
pm2 save
```

**Hosting basics**:
- **Render/Railway**: connect repo, set build/start commands, configure env vars.
- **VPS**: provision server, install Node, clone repo, set env vars, run behind Nginx, use PM2/systemd, enable HTTPS.

---

## Advanced (Hard)

### 1. Event Loop Deep Dive — libuv, phases, microtasks vs macrotasks, timers

```js
const fs = require('fs');

setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));

Promise.resolve().then(() => console.log('promise microtask'));
process.nextTick(() => console.log('nextTick microtask'));

fs.readFile(__filename, () => {
  setTimeout(() => console.log('io timeout'), 0);
  setImmediate(() => console.log('io immediate')); // usually runs before timeout here
});

console.log('sync');
```

**Concepts**: libuv provides the event loop and thread pool. Phases include timers, pending callbacks, poll, check (`setImmediate`), close callbacks. `process.nextTick` and Promise microtasks run between phases/after current operation, before macrotasks continue.

---

### 2. Performance — profiling, clustering, worker threads, memory leaks, GC

```js
// Cluster: use all CPU cores
const cluster = require('cluster');
const os = require('os');
const http = require('http');

if (cluster.isPrimary) {
  for (const _ of os.cpus()) cluster.fork();
  cluster.on('exit', () => cluster.fork());
} else {
  http.createServer((_, res) => res.end('ok')).listen(3000);
}
```

```js
// Worker thread: CPU-intensive work off main thread
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

if (isMainThread) {
  const worker = new Worker(__filename, { workerData: 40 });
  worker.on('message', console.log);
} else {
  let total = 0;
  for (let i = 0; i < 1e9; i++) total += i % 2;
  parentPort.postMessage({ input: workerData, total });
}
```

```bash
node --prof app.js
node --inspect app.js  # Chrome DevTools profiler / memory heap snapshot
```

**Memory leak signs**: growing heap over time, retained listeners/timers/caches. Use heap snapshots and `process.memoryUsage()`.

---

### 3. Advanced Streams — custom transforms, piping, backpressure control

```js
const { Transform, pipeline } = require('stream');
const fs = require('fs');
const zlib = require('zlib');

const csvToJsonLine = new Transform({
  readableObjectMode: true,
  transform(chunk, enc, cb) {
    const lines = chunk.toString().split('\n').filter(Boolean);
    for (const line of lines) this.push(JSON.stringify({ line }) + '\n');
    cb();
  }
});

pipeline(
  fs.createReadStream('input.csv'),
  csvToJsonLine,
  zlib.createGzip(),
  fs.createWriteStream('output.ndjson.gz'),
  (err) => {
    if (err) console.error('Pipeline failed', err);
    else console.log('Pipeline succeeded');
  }
);
```

`pipeline` handles errors and cleanup better than manual `.pipe()` chains.

---

### 4. Scalability — load balancing, caching (Redis), queues (BullMQ/RabbitMQ)

```js
// Redis cache example
const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);

async function getUser(id) {
  const key = `user:${id}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);

  const user = await db.users.findById(id); // expensive
  await redis.set(key, JSON.stringify(user), 'EX', 60);
  return user;
}
```

```js
// BullMQ queue
const { Queue, Worker } = require('bullmq');
const queue = new Queue('emails', { connection: { host: '127.0.0.1', port: 6379 } });

await queue.add('welcome', { to: 'ada@example.com' });

new Worker('emails', async (job) => {
  console.log('send email', job.data);
}, { connection: { host: '127.0.0.1', port: 6379 } });
```

**Scalability patterns**: stateless app servers behind load balancer, cache hot reads, offload slow work to queues, use horizontal scaling.

---

### 5. Real-time — WebSockets (ws, Socket.IO), SSE

```js
// ws WebSocket server
const { WebSocketServer } = require('ws');
const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'welcome' }));
  ws.on('message', (msg) => {
    for (const client of wss.clients) {
      if (client.readyState === 1) client.send(msg.toString());
    }
  });
});
```

```js
// Server-Sent Events (SSE) with Express
app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  const timer = setInterval(() => {
    res.write(`data: ${JSON.stringify({ time: Date.now() })}\n\n`);
  }, 1000);
  req.on('close', () => clearInterval(timer));
});
```

---

### 6. Microservices — gRPC, message brokers, API gateway, service discovery

**gRPC**: contract-first RPC with `.proto` files, efficient binary transport.

```proto
syntax = "proto3";
service UserService {
  rpc GetUser (GetUserRequest) returns (UserReply);
}
message GetUserRequest { string id = 1; }
message UserReply { string id = 1; string name = 2; }
```

**Message broker**: services publish/consume events (RabbitMQ/Kafka/NATS) for loose coupling.

```js
// conceptual event
await broker.publish('user.created', { id: '1', email: 'ada@example.com' });
```

**API gateway**: single entry point for auth, routing, rate limiting, aggregation.
**Service discovery**: services find each other via DNS, Consul, Kubernetes services, etc.

---

### 7. TypeScript with Node — types, decorators, strict config

```ts
// user.ts
interface User {
  id: number;
  email: string;
  role?: 'admin' | 'user';
}

function greet(user: User): string {
  return `Hello ${user.email}`;
}

console.log(greet({ id: 1, email: 'ada@example.com' }));
```

```json
// tsconfig.json (strict)
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "outDir": "dist",
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

**Decorators** (experimental/TS config dependent): used by frameworks like NestJS for metadata-driven classes/routes; enable with appropriate TS settings.

---

### 8. DevOps — Docker, CI/CD, monitoring (Prometheus/Grafana), horizontal scaling

```dockerfile
# Dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
```

```yaml
# .github/workflows/ci.yml
name: CI
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npm test
```

**Monitoring**: expose `/metrics` for Prometheus, visualize in Grafana, alert on latency/errors/saturation. **Horizontal scaling**: run multiple stateless instances behind a load balancer.

---

### 9. Security Hardening — OWASP, dependency audits, secrets management

```bash
npm audit
npm audit fix
```

```js
// Secrets management: load from env/secret manager, never hardcode
const dbPassword = process.env.DB_PASSWORD;
if (!dbPassword) throw new Error('DB_PASSWORD missing');
```

**OWASP-focused practices**:
- Validate/sanitize input; use parameterized queries to prevent injection.
- Use helmet, secure cookies, CSRF protection where relevant.
- Enforce authz checks on every protected resource.
- Keep dependencies updated; pin/lock versions.
- Store secrets in env vars or secret managers (Vault, AWS Secrets Manager), not git.

---

### 10. Internals — V8, buffers, C++ addons, native modules

```js
// Buffer: binary data outside V8 heap (managed by Node)
const buf = Buffer.from('hello');
console.log(buf);           // <Buffer 68 65 6c 6c 6f>
console.log(buf.toString('hex'));
console.log(Buffer.alloc(8)); // zero-filled
```

**V8**: Node's JS engine; compiles JS to machine code, manages heap/GC.
**C++ addons / native modules**: extend Node with native code via Node-API/N-API for performance or system access.

```js
// Native module usage example (after building/installing addon)
const addon = require('./build/Release/myaddon.node');
console.log(addon.hello());
```

**Node-API** is preferred for stable ABI across Node versions.

---

## Suggested Projects

1. **CLI tool** - args parsing, fs, path, npm packaging.
2. **REST API** - Express, validation, DB, error handling.
3. **Auth app** - bcrypt, JWT/sessions, protected routes.
4. **Real-time chat** - WebSockets/Socket.IO, events, persistence.
5. **Microservice with queue + cache** - Redis, BullMQ/RabbitMQ, Docker, monitoring.
