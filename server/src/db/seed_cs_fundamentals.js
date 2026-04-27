const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const topics = [
      { name: 'Operating Systems', slug: 'operating-systems', module: 'os', order_index: 1, description: 'Processes, threads, scheduling, memory management, deadlock — asked in every FAANG interview.' },
      { name: 'Computer Networking', slug: 'networking', module: 'networking', order_index: 2, description: 'HTTP, TCP/IP, DNS, REST, WebSockets — essential for backend and system design.' },
      { name: 'SQL & Databases', slug: 'sql-databases', module: 'sql', order_index: 3, description: 'SQL queries, joins, indexing, transactions, normalization — tested in every company.' },
      { name: 'Interview Strategies', slug: 'interview-strategies', module: 'interview-tips', order_index: 4, description: 'How to approach coding interviews, communicate effectively, and avoid common mistakes.' },
    ];

    const topicIds = {};
    for (const t of topics) {
      const res = await client.query(
        `INSERT INTO cs_topics (name, slug, module, description, order_index)
         VALUES ($1,$2,$3,$4,$5) ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
        [t.name, t.slug, t.module, t.description, t.order_index]
      );
      topicIds[t.slug] = res.rows[0].id;
    }

    const concepts = [

      // ── OPERATING SYSTEMS ────────────────────────────────────────
      {
        topic: 'operating-systems',
        title: 'Processes vs Threads — Core OS Concept',
        slug: 'processes-vs-threads',
        difficulty: 'Medium',
        order_index: 1,
        description: 'The difference between processes and threads, how context switching works, and why this matters for software design.',
        theory: `PROCESS:
An instance of a running program.
Has its OWN: memory space (code, heap, stack), file handles, network connections.
Isolation: one process crashing does NOT affect others.
Communication: IPC (Inter-Process Communication) — pipes, sockets, shared memory.
Creation: expensive (fork() = copy entire memory space).

THREAD:
A unit of execution WITHIN a process.
Shares: code, heap, global variables, file handles (with other threads in same process).
Has own: stack, registers, program counter.
Communication: direct — just read/write shared memory (but need synchronization!).
Creation: cheap (share most of parent's resources).

WHEN TO USE EACH:
Processes: isolation needed (browser tabs, microservices, Docker containers)
Threads: performance needed, shared data access (web server handling requests, game engine)

CONTEXT SWITCHING:
OS saves current thread/process state → restores next one.
Process switch: more expensive (switch memory address space, cache flush).
Thread switch: cheaper (same address space, partial cache reuse).

CONCURRENCY vs PARALLELISM:
Concurrency: deal with multiple things at once (one CPU, time-slicing).
Parallelism: DO multiple things at once (multiple CPUs/cores).
Threads enable parallelism on multi-core.

PYTHON vs JAVA THREADING:
Python has GIL (Global Interpreter Lock) — only one thread runs Python bytecode at a time.
For CPU-bound Python: use multiprocessing instead of threads.
For I/O-bound Python: threads fine (GIL released during I/O).
Java has no GIL — true parallel threads.`,
        code_example: `// Thread synchronization - the real challenge
// Race condition example

let counter = 0;

// BAD - race condition
async function incrementBad(times) {
  for (let i = 0; i < times; i++) {
    counter++; // read-modify-write is NOT atomic!
    // Thread 1 reads: 5
    // Thread 2 reads: 5 (before Thread 1 writes!)
    // Thread 1 writes: 6
    // Thread 2 writes: 6 (should be 7!)
  }
}

// GOOD - using lock/mutex concept
class Mutex {
  constructor() { this._queue = []; this._locked = false; }
  
  lock() {
    return new Promise(resolve => {
      if (!this._locked) {
        this._locked = true;
        resolve();
      } else {
        this._queue.push(resolve);
      }
    });
  }
  
  unlock() {
    if (this._queue.length > 0) {
      const next = this._queue.shift();
      next();
    } else {
      this._locked = false;
    }
  }
}

const mutex = new Mutex();
let safeCounter = 0;

async function incrementSafe() {
  await mutex.lock();
  try {
    safeCounter++; // now atomic
  } finally {
    mutex.unlock(); // always release!
  }
}

// Node.js: true parallelism with Worker Threads
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

if (isMainThread) {
  // Main thread
  const worker = new Worker(__filename, { workerData: { n: 1000000 } });
  worker.on('message', (result) => console.log('Sum:', result));
} else {
  // Worker thread (runs in parallel on separate CPU core)
  let sum = 0;
  for (let i = 0; i < workerData.n; i++) sum += i;
  parentPort.postMessage(sum);
}`,
        interview_questions: `Q1: What is the difference between a process and a thread?
A: Process = independent program with own memory. Thread = unit of execution within a process that shares memory with other threads. Processes are isolated, threads share data. Process creation is expensive, thread creation is cheap.

Q2: What is a race condition?
A: When two threads access shared data simultaneously and the result depends on the execution order. Example: two threads reading and writing the same variable — one overwrites the other's change. Fixed with mutexes/locks.

Q3: What is a deadlock? How do you prevent it?
A: Two processes waiting for each other's resources forever. Thread A holds lock 1, wants lock 2. Thread B holds lock 2, wants lock 1. Prevention: always acquire locks in same order, use timeouts, avoid nested locks.

Q4: What is context switching?
A: OS saves state of current running process/thread (registers, program counter) and restores state of next one. Enables multitasking on single CPU. Has overhead — too many threads = more context switching = slower overall.

Q5: What is the difference between concurrency and parallelism?
A: Concurrency = multiple tasks making progress (can be on one core via time-slicing). Parallelism = tasks literally running at the same time on multiple cores. Threads enable both.`,
        common_mistakes: `• Thinking threads are always faster than processes (thread synchronization overhead can negate benefits)
• Not understanding Python's GIL (Python threads don't give CPU parallelism)
• Forgetting to release locks (use try/finally)
• Creating too many threads (OS overhead dominates — use thread pools)
• Assuming operations are atomic in multi-threaded code`,
      },

      {
        topic: 'operating-systems',
        title: 'Memory Management — Stack, Heap, Virtual Memory',
        slug: 'memory-management',
        difficulty: 'Medium',
        order_index: 2,
        description: 'How programs use memory, difference between stack and heap, virtual memory, and what causes segfaults and OOM errors.',
        theory: `MEMORY LAYOUT OF A PROCESS:
High address: Stack (grows downward)
             ↓
             (free space)
             ↑
Low address: Heap (grows upward)
             Data segment (global/static variables)
             Code segment (program instructions)

STACK:
- Fixed size (typically 1-8 MB)
- Automatically managed (function call pushes frame, return pops)
- Stores: local variables, function parameters, return addresses
- LIFO: Last In First Out
- Fast: just move stack pointer
- Stack overflow: too many nested calls (or infinite recursion)

HEAP:
- Dynamic size (limited by available RAM)
- Manually managed (malloc/free in C, GC in Java/JS/Python)
- Stores: objects, dynamic arrays, anything with unknown size at compile time
- Slower: need to find free block, fragmentation
- Memory leak: allocate but forget to free

VIRTUAL MEMORY:
Each process thinks it has its own address space (0 to 2^64).
OS maps virtual addresses to physical RAM.
Benefits:
1. Isolation: process A can't access process B's memory
2. More memory than RAM: use disk as overflow (paging/swapping)
3. Efficient: only load pages actually needed

PAGE FAULT:
Accessing a virtual address not currently in RAM.
OS loads the page from disk (slow — milliseconds vs nanoseconds for RAM).
Working set: pages a process actively uses. Keep it small!

GARBAGE COLLECTION ALGORITHMS:
Reference Counting: count how many references point to each object. Free when count = 0.
Problem: circular references never freed.
Mark-and-Sweep: mark all reachable objects from root. Sweep the rest.
Generational GC (Java, Python): most objects die young. GC young generation often.`,
        code_example: `// Stack vs Heap in practice

// STACK allocation (fast, automatic)
function stackExample() {
  let x = 42;         // on stack
  let arr = [1,2,3];  // array on heap, reference on stack
  // When function returns, x is freed automatically
}

// HEAP allocation (dynamic, manual or GC)
class Node {
  constructor(val) {
    this.val = val;   // on heap
    this.next = null; // on heap
  }
}

// Memory leak example (in languages without GC)
// C equivalent in concept:
function createLeak() {
  const bigArray = new Array(1000000).fill(0); // heap allocation
  // In GC languages: freed when no references remain
  // Without GC: must explicitly free
  return null; // bigArray goes out of scope, GC can collect it
}

// Circular reference (handled by modern GC, problematic for ref counting)
function circularRef() {
  const a = {};
  const b = {};
  a.ref = b; // a references b
  b.ref = a; // b references a
  // With reference counting: both have count=1, never freed!
  // With mark-and-sweep: neither reachable from root, both freed ✅
}

// Understanding call stack
function factorial(n) {
  // Each call adds a stack frame:
  // factorial(5) → factorial(4) → factorial(3) → factorial(2) → factorial(1)
  // Each frame stores: n, return address
  // Deep recursion → stack overflow!
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

// Tail recursion (some compilers optimize to avoid stack growth)
function factorialTail(n, acc = 1) {
  if (n <= 1) return acc;
  return factorialTail(n - 1, n * acc); // tail call — no pending work
}

// Virtual memory demonstration (concept)
// Each process has its own address space:
// Process A: address 0x1000 → physical RAM page 0x5000
// Process B: address 0x1000 → physical RAM page 0x8000
// Same virtual address, different physical location = isolation!`,
        interview_questions: `Q1: What's the difference between stack and heap memory?
A: Stack: automatic, fixed size, fast, stores local variables and function frames. LIFO. Freed when function returns. Heap: dynamic size, slower, manually managed (or GC), stores objects and dynamic data. Persists until explicitly freed or GC collects.

Q2: What causes a stack overflow?
A: Too many nested function calls exhaust the fixed stack size. Usually caused by infinite recursion or very deep call chains. Java: StackOverflowError. C: segmentation fault.

Q3: What is a page fault?
A: Accessing a virtual memory address not currently loaded in physical RAM. OS pauses the process, loads the page from disk, then resumes. Much slower than RAM access. Excessive page faults = "thrashing" = terrible performance.

Q4: What is garbage collection?
A: Automatic memory management. GC tracks which objects are no longer reachable and frees their memory. Eliminates manual free() bugs but introduces GC pauses. Java, Python, JavaScript, Go all have GC.`,
        common_mistakes: `• Confusing stack and heap ("all variables are on stack") — objects are on heap
• Not knowing that infinite recursion causes stack overflow, not heap issues
• Assuming GC prevents all memory leaks (event listeners, closures can still leak)
• Not knowing that Java's GC has "stop-the-world" pauses (relevant for low-latency systems)`,
      },

      {
        topic: 'operating-systems',
        title: 'Deadlock — Detection, Prevention, Avoidance',
        slug: 'deadlock',
        difficulty: 'Hard',
        order_index: 3,
        description: 'Four conditions for deadlock, Banker\'s algorithm, and practical strategies used in real systems.',
        theory: `DEADLOCK: Two or more processes waiting for each other's resources forever.

FOUR NECESSARY CONDITIONS (all must be true for deadlock):
1. MUTUAL EXCLUSION: Resources can't be shared (only one process at a time).
2. HOLD AND WAIT: Process holds one resource while waiting for another.
3. NO PREEMPTION: Resources can't be forcibly taken from a process.
4. CIRCULAR WAIT: Circular chain of processes, each waiting for the next.

STRATEGIES:

1. PREVENTION: Eliminate at least one condition.
   - Eliminate Hold and Wait: acquire all resources at once, or release all before requesting more.
   - Eliminate Circular Wait: enforce ordering — always acquire locks in same order.
   - Allow Preemption: forcibly take resources (only works for some resource types).

2. AVOIDANCE: Banker's Algorithm — check if resource allocation leaves system in "safe state."
   Safe state: exists a sequence where all processes can complete.
   Before granting a request: simulate allocation, check if safe state exists.
   Too conservative — rarely used in practice.

3. DETECTION AND RECOVERY:
   Allow deadlocks to occur. Detect them periodically.
   Recovery: kill one process (abort), rollback transactions.
   Databases use this approach — detect deadlocks, abort one transaction.

4. IGNORE (OSTRICH ALGORITHM):
   Assume deadlocks rare. Restart if they occur.
   Windows and Linux use this for some scenarios!
   Practical when deadlocks are rare and recovery is cheap.

REAL WORLD:
Database deadlocks: two transactions each locking rows the other needs.
Fix: databases detect the cycle, automatically rollback one transaction.
Mutex deadlocks in code: always acquire locks in same order.`,
        code_example: `// Deadlock example and prevention

// ── DEADLOCK SCENARIO ──
const lockA = { locked: false, name: 'Lock A' };
const lockB = { locked: false, name: 'Lock B' };

// Thread 1: acquires A, then tries B
async function thread1() {
  await acquire(lockA);
  await sleep(10); // Thread 2 runs here
  await acquire(lockB); // DEADLOCK! Thread 2 holds B, waiting for A
  // ... do work
  release(lockB);
  release(lockA);
}

// Thread 2: acquires B, then tries A
async function thread2() {
  await acquire(lockB);
  await acquire(lockA); // DEADLOCK! Thread 1 holds A, waiting for B
  // ... do work
  release(lockA);
  release(lockB);
}

// ── PREVENTION: Always acquire in same order ──
async function thread1Fixed() {
  await acquire(lockA); // always A first
  await acquire(lockB); // then B
  // ... do work
  release(lockB);
  release(lockA);
}

async function thread2Fixed() {
  await acquire(lockA); // always A first (same order!)
  await acquire(lockB); // then B
  // ... do work
  release(lockB);
  release(lockA);
}

// ── PREVENTION: Timeout + retry ──
async function acquireWithTimeout(lock, timeoutMs = 1000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (!lock.locked) {
      lock.locked = true;
      return true;
    }
    await sleep(10); // wait and retry
  }
  return false; // timeout — couldn't acquire
}

// ── DATABASE DEADLOCK EXAMPLE ──
// Transaction 1:
// BEGIN;
// UPDATE accounts SET balance = balance - 100 WHERE id = 1; (locks row 1)
// UPDATE accounts SET balance = balance + 100 WHERE id = 2; (tries to lock row 2)

// Transaction 2 (runs concurrently):
// BEGIN;
// UPDATE accounts SET balance = balance - 50 WHERE id = 2; (locks row 2)
// UPDATE accounts SET balance = balance + 50 WHERE id = 1; (tries to lock row 1)

// DEADLOCK! Database detects the cycle and aborts one transaction.
// Application must retry the aborted transaction.

function transferWithRetry(fromId, toId, amount, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      db.transaction(() => {
        // Always lock in consistent order (lower ID first)
        const [first, second] = fromId < toId ? [fromId, toId] : [toId, fromId];
        const firstRow = db.query('SELECT * FROM accounts WHERE id = ? FOR UPDATE', [first]);
        const secondRow = db.query('SELECT * FROM accounts WHERE id = ? FOR UPDATE', [second]);
        
        db.query('UPDATE accounts SET balance = balance - ? WHERE id = ?', [amount, fromId]);
        db.query('UPDATE accounts SET balance = balance + ? WHERE id = ?', [amount, toId]);
      });
      return; // success
    } catch (err) {
      if (err.code === 'DEADLOCK' && attempt < maxRetries - 1) {
        console.log(\`Deadlock detected, retry \${attempt + 1}\`);
        continue;
      }
      throw err;
    }
  }
}`,
        interview_questions: `Q1: What are the four conditions for deadlock?
A: 1) Mutual exclusion — resources not shareable. 2) Hold and wait — holding one resource while waiting for another. 3) No preemption — resources can't be forcibly taken. 4) Circular wait — circular chain of waiting processes.

Q2: How do you prevent deadlocks in code?
A: Most practical: always acquire multiple locks in the same predetermined order. Never acquire lock B while holding lock A if another thread might do the reverse. Also: use timeouts, minimize lock scope.

Q3: How do databases handle deadlocks?
A: Detection + recovery: database tracks resource wait graph, detects cycles (deadlocks), then automatically aborts one transaction (usually the one that's done less work). The application must catch the error and retry.

Q4: What is livelock?
A: Similar to deadlock — processes keep changing state in response to each other but make no progress. Like two people in a hallway both stepping aside the same way. Less common but equally problematic.`,
        common_mistakes: `• Not acquiring locks in consistent order (most common deadlock cause in code)
• Holding locks too long (increases deadlock probability)
• Not retrying after database deadlock errors (transaction rolled back, must retry)
• Confusing deadlock with starvation (starvation: thread never gets a resource but others can proceed)`,
      },

      // ── NETWORKING ──────────────────────────────────────────────
      {
        topic: 'networking',
        title: 'HTTP Deep Dive — Methods, Status Codes, Headers',
        slug: 'http-deep-dive',
        difficulty: 'Medium',
        order_index: 1,
        description: 'Complete HTTP knowledge for backend interviews. Methods, status codes, headers, caching, cookies, CORS — all tested.',
        theory: `HTTP (HyperText Transfer Protocol):
Stateless, text-based protocol for client-server communication.
Every request is independent — server doesn't remember previous requests.
State maintained via cookies, sessions, JWT.

HTTP METHODS:
GET: Retrieve resource. Safe + idempotent. No body. Cacheable.
POST: Create resource. Not idempotent (calling twice = two resources).
PUT: Replace entire resource. Idempotent (same result if called N times).
PATCH: Partial update. Not necessarily idempotent.
DELETE: Remove resource. Idempotent.
HEAD: Like GET but no body (check if resource exists, get headers).
OPTIONS: What methods does this endpoint support? (CORS preflight).

IDEMPOTENT = calling N times gives same result as calling once.
GET, PUT, DELETE are idempotent. POST is not.

STATUS CODES:
1xx: Informational (100 Continue)
2xx: Success
  200 OK, 201 Created, 204 No Content
3xx: Redirection
  301 Moved Permanently, 302 Found (temporary), 304 Not Modified
4xx: Client Error
  400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 429 Too Many Requests
5xx: Server Error
  500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout

KEY HEADERS:
Content-Type: application/json, text/html, multipart/form-data
Authorization: Bearer {token}, Basic {base64}
Cache-Control: max-age=3600, no-cache, no-store
Accept: what response format client wants
CORS headers: Access-Control-Allow-Origin, Access-Control-Allow-Methods

HTTP/1.1 vs HTTP/2 vs HTTP/3:
HTTP/1.1: one request per connection (pipelining barely works). Head-of-line blocking.
HTTP/2: multiplexing — multiple requests on ONE connection. Binary framing. Server push. Header compression.
HTTP/3: UDP instead of TCP. QUIC protocol. No head-of-line blocking at TCP level.

HTTPS:
HTTP + TLS (Transport Layer Security).
TLS handshake: exchange keys, verify certificate, establish encrypted channel.
Certificate: proves server is who it claims to be (signed by CA).`,
        code_example: `// HTTP concepts in code

// ── REST API design with correct HTTP methods ──
// GET /users              → list users
// GET /users/:id          → get specific user
// POST /users             → create user (returns 201)
// PUT /users/:id          → replace user entirely
// PATCH /users/:id        → partial update
// DELETE /users/:id       → delete user (returns 204)

// Express example with correct status codes
app.get('/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.status(200).json(user); // 200 = OK
});

app.post('/users', async (req, res) => {
  const user = await User.create(req.body);
  res.status(201).json(user); // 201 = Created (not 200!)
  // Location header: where to find the new resource
  res.header('Location', \`/users/\${user.id}\`);
});

app.delete('/users/:id', async (req, res) => {
  await User.deleteById(req.params.id);
  res.status(204).send(); // 204 = No Content
});

// ── CACHING with HTTP headers ──
app.get('/products', (req, res) => {
  const products = getProducts();
  res
    .header('Cache-Control', 'public, max-age=3600') // cache 1 hour
    .header('ETag', generateETag(products)) // for conditional requests
    .json(products);
});

// Conditional GET: client sends If-None-Match header
// Server checks if ETag matches → return 304 Not Modified (no body!)
app.get('/products', (req, res) => {
  const products = getProducts();
  const etag = generateETag(products);
  
  if (req.headers['if-none-match'] === etag) {
    return res.status(304).send(); // client's cache is fresh
  }
  
  res.header('ETag', etag).json(products);
});

// ── CORS ──
// Browser blocks cross-origin requests by default.
// Server must explicitly allow them.

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'https://myapp.com');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Preflight request (OPTIONS) - browser asks "can I do this?"
  if (req.method === 'OPTIONS') {
    return res.status(200).send();
  }
  next();
});

// ── HTTP/2 MULTIPLEXING benefit ──
// HTTP/1.1: Browser limits to 6 connections per domain
// Loading 30 resources = queued, waiting, slow

// HTTP/2: ALL 30 requests on ONE connection, interleaved
// No blocking: fast request doesn't wait for slow one to finish`,
        interview_questions: `Q1: What is the difference between PUT and PATCH?
A: PUT replaces the entire resource. PATCH updates only specified fields. PUT is idempotent. PATCH may or may not be idempotent depending on implementation.

Q2: What is the difference between 401 and 403?
A: 401 Unauthorized = "You're not logged in. Please authenticate." 403 Forbidden = "You're logged in but don't have permission to do this."

Q3: What is CORS and why does it exist?
A: Cross-Origin Resource Sharing. Browser security policy blocks requests from one origin to another by default. Server must explicitly allow cross-origin requests via CORS headers. Prevents malicious websites from making requests to your bank using your cookies.

Q4: What is HTTP/2 and its main benefits?
A: HTTP/2 enables multiplexing (multiple requests on one connection), header compression (HPACK), binary framing (more efficient than text), and server push. Eliminates head-of-line blocking at application level.

Q5: What is idempotency and why does it matter in APIs?
A: Calling an idempotent operation N times gives same result as calling once. GET, PUT, DELETE are idempotent. POST is not. Matters for retries — safe to retry idempotent operations on network failure.`,
        common_mistakes: `• Using POST instead of PUT for updates (incorrect semantic)
• Returning 200 for resource creation (should be 201)
• Returning body in 204 response (must be empty)
• Not understanding 401 vs 403 difference
• Thinking CORS is a security feature (it's a browser policy — server-to-server requests ignore CORS)`,
      },

      {
        topic: 'networking',
        title: 'TCP vs UDP — Transport Layer Protocols',
        slug: 'tcp-vs-udp',
        difficulty: 'Medium',
        order_index: 2,
        description: 'When to use TCP vs UDP. How TCP\'s three-way handshake, flow control, and reliability work. Critical for system design interviews.',
        theory: `TCP (Transmission Control Protocol):
Connection-oriented: handshake before data transfer.
RELIABLE: guarantees delivery, order, no duplicates.
ORDERED: bytes arrive in sequence.
ERROR CHECKING: checksums + retransmission on loss.
FLOW CONTROL: prevents fast sender overwhelming slow receiver (sliding window).
CONGESTION CONTROL: backs off when network is congested.
SLOWER: overhead of reliability mechanisms.

USE TCP FOR: HTTP, HTTPS, email, file transfer, database connections.
Any time data must arrive correctly and in order.

UDP (User Datagram Protocol):
Connectionless: no handshake.
UNRELIABLE: packets may be lost, duplicated, reordered.
NO ORDERING: packets may arrive out of order.
NO FLOW CONTROL: sender doesn't care about receiver capacity.
FASTER: minimal overhead.

USE UDP FOR: streaming (video, audio), gaming, DNS, VoIP.
When speed > reliability, or when application handles retransmission.

TCP THREE-WAY HANDSHAKE:
Client → Server: SYN (synchronize, I want to connect)
Server → Client: SYN-ACK (ok, I acknowledge, connect to me too)
Client → Server: ACK (acknowledged)
Connection established! Now data can flow.

TIME_WAIT STATE:
After connection closed, socket stays in TIME_WAIT for 2*MSL (Max Segment Lifetime).
Why: ensure any delayed packets are cleared from network.
Practical issue: many short-lived connections can exhaust ports.

TCP CONNECTION TEARDOWN:
Client → FIN (I'm done sending)
Server → ACK
Server → FIN (I'm done sending)
Client → ACK → TIME_WAIT

HTTP/3 USES QUIC (over UDP):
Built reliability on top of UDP at application level.
Avoids head-of-line blocking of TCP (lost packet blocks entire stream in TCP).`,
        code_example: `// TCP vs UDP in Node.js

// ── TCP SERVER (reliable) ──
const net = require('net');

const tcpServer = net.createServer((socket) => {
  console.log('Client connected:', socket.remoteAddress);
  
  socket.on('data', (data) => {
    // Data arrives in order, guaranteed
    console.log('Received:', data.toString());
    socket.write('Echo: ' + data); // TCP guarantees this arrives
  });
  
  socket.on('close', () => console.log('Client disconnected'));
  socket.on('error', (err) => console.error('Socket error:', err));
});

tcpServer.listen(8080, () => console.log('TCP server on port 8080'));

// ── UDP SERVER (fast, unreliable) ──
const dgram = require('dgram');

const udpServer = dgram.createSocket('udp4');

udpServer.on('message', (msg, rinfo) => {
  // Packet may arrive out of order, may be lost, may be duplicated
  console.log(\`UDP from \${rinfo.address}:\${rinfo.port}: \${msg}\`);
  
  // UDP is connectionless - must specify destination each time
  udpServer.send('Pong', rinfo.port, rinfo.address);
});

udpServer.bind(8081);

// ── WHEN UDP MAKES SENSE: Game position updates ──
// Player sends position 60 times/second
// If packet lost: that's ok, next position arrives in 16ms anyway
// Retransmitting stale position = worse than just dropping it!

class GameServer {
  constructor() {
    this.socket = dgram.createSocket('udp4');
    this.players = new Map();
    
    this.socket.on('message', (data, rinfo) => {
      const { playerId, x, y, timestamp } = JSON.parse(data);
      
      // Only update if this is NEWER than what we have
      // (UDP packets can arrive out of order)
      const current = this.players.get(playerId);
      if (!current || timestamp > current.timestamp) {
        this.players.set(playerId, { x, y, timestamp });
        this.broadcastToAll({ playerId, x, y });
      }
    });
  }
  
  broadcastToAll(data) {
    const msg = Buffer.from(JSON.stringify(data));
    this.players.forEach((_, playerId) => {
      const addr = this.playerAddresses.get(playerId);
      if (addr) this.socket.send(msg, addr.port, addr.host);
    });
  }
}

// ── DNS USES UDP ──
// DNS query: "what is the IP for google.com?"
// Single request + single response = UDP is perfect
// If no response in 2 seconds → retry (application-level retry)
// Fallback to TCP for large responses (> 512 bytes)`,
        interview_questions: `Q1: When would you use UDP instead of TCP?
A: When speed is more important than reliability and occasional packet loss is acceptable. Video/audio streaming (dropped frame = skip, not stall), online games (stale position update is useless anyway), DNS queries (simple request/response, retry if dropped).

Q2: Explain TCP's three-way handshake.
A: 1) Client sends SYN to server. 2) Server responds with SYN-ACK. 3) Client sends ACK. Now connection is established. This ensures both sides are ready before data flows.

Q3: What is TCP's head-of-line blocking?
A: If one TCP packet is lost, ALL subsequent packets must wait until it's retransmitted and received. Even if later packets arrive fine. HTTP/2 multiplexing (multiple streams over one TCP connection) still suffers from this at the TCP level. HTTP/3 uses QUIC (over UDP) to solve this.

Q4: What happens during TIME_WAIT after TCP connection close?
A: After FIN-ACK exchange, the closing side stays in TIME_WAIT for 2*MSL (usually 60-120 seconds). Ensures delayed packets from the old connection don't corrupt a new connection on the same port. Can exhaust ports on high-connection servers.`,
        common_mistakes: `• "UDP is always faster" — TCP can be faster when reliability avoids application-level retries
• Not knowing that HTTP runs over TCP (fundamental)
• Thinking WebSockets are UDP (they run over TCP)
• Not understanding that HTTP/3 uses QUIC over UDP for performance
• Forgetting DNS primarily uses UDP`,
      },

      // ── SQL ──────────────────────────────────────────────────────
      {
        topic: 'sql-databases',
        title: 'SQL Joins, Subqueries, and Window Functions',
        slug: 'sql-joins-advanced',
        difficulty: 'Hard',
        order_index: 1,
        description: 'Advanced SQL queries asked in every tech interview. JOINs, GROUP BY, HAVING, subqueries, CTEs, and window functions.',
        theory: `TYPES OF JOINS:
INNER JOIN: rows matching in BOTH tables.
LEFT JOIN: all rows from left, matching from right (NULL if no match).
RIGHT JOIN: all rows from right, matching from left (NULL if no match).
FULL OUTER JOIN: all rows from both tables (NULLs where no match).
CROSS JOIN: cartesian product — every row from A with every row from B.
SELF JOIN: table joined with itself (useful for hierarchical data).

WHERE vs HAVING:
WHERE filters rows BEFORE grouping.
HAVING filters groups AFTER GROUP BY.
WHERE can't use aggregate functions (no WHERE COUNT(*) > 5).
HAVING can use aggregates.

SUBQUERIES:
Correlated subquery: references outer query (runs once per row — slow).
Non-correlated subquery: independent of outer query (runs once — fast).
EXISTS vs IN: EXISTS stops at first match (faster for large tables).

CTEs (Common Table Expressions):
WITH clause — name a subquery, reference it multiple times.
Readable, reusable within a query.
Recursive CTEs: query hierarchical data (org charts, folder trees).

WINDOW FUNCTIONS:
Perform calculations across rows related to current row WITHOUT collapsing rows.
ROW_NUMBER(), RANK(), DENSE_RANK(): assign rank within a partition.
LAG(), LEAD(): access previous/next row's value.
SUM() OVER(), AVG() OVER(): running totals, moving averages.

INDEXES:
B-tree index: default. Good for equality and range queries.
Hash index: only equality. Very fast for exact match.
Composite index: multiple columns. Order matters — leftmost prefix rule.
Covering index: includes all columns needed by query (no table lookup needed).

EXPLAIN PLAN:
EXPLAIN ANALYZE SELECT ... shows how query executes.
Look for: Seq Scan (bad for large tables), Index Scan (good), Nested Loop (check N+1).`,
        code_example: `-- Create sample schema
CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  department_id INT,
  salary DECIMAL,
  manager_id INT,
  hire_date DATE
);

CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  budget DECIMAL
);

-- ── JOINS ──
-- Get employee names with their department names
SELECT e.name, d.name as department
FROM employees e
INNER JOIN departments d ON e.department_id = d.id;

-- Get ALL employees including those without a department
SELECT e.name, d.name as department
FROM employees e
LEFT JOIN departments d ON e.department_id = d.id;

-- Self join: employee with their manager's name
SELECT e.name as employee, m.name as manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;

-- ── GROUP BY + HAVING ──
-- Average salary per department, only departments with avg > 80000
SELECT d.name, COUNT(e.id) as headcount, AVG(e.salary) as avg_salary
FROM departments d
JOIN employees e ON e.department_id = d.id
GROUP BY d.name
HAVING AVG(e.salary) > 80000
ORDER BY avg_salary DESC;

-- ── SUBQUERIES ──
-- Employees earning more than company average
SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees);

-- Departments with more than 5 employees (EXISTS)
SELECT d.name
FROM departments d
WHERE EXISTS (
  SELECT 1 FROM employees e
  WHERE e.department_id = d.id
  GROUP BY e.department_id
  HAVING COUNT(*) > 5
);

-- ── CTEs ──
-- Find top 3 earners per department
WITH dept_rankings AS (
  SELECT
    name, salary, department_id,
    ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) as rank
  FROM employees
)
SELECT name, salary, department_id
FROM dept_rankings
WHERE rank <= 3;

-- Recursive CTE: org chart (employee hierarchy)
WITH RECURSIVE org_chart AS (
  -- Base case: top-level employees (no manager)
  SELECT id, name, manager_id, 0 as level
  FROM employees WHERE manager_id IS NULL
  
  UNION ALL
  
  -- Recursive case: employees reporting to someone in org_chart
  SELECT e.id, e.name, e.manager_id, oc.level + 1
  FROM employees e
  JOIN org_chart oc ON e.manager_id = oc.id
)
SELECT level, name FROM org_chart ORDER BY level, name;

-- ── WINDOW FUNCTIONS ──
-- Running total of salaries, ordered by hire date
SELECT
  name,
  hire_date,
  salary,
  SUM(salary) OVER (ORDER BY hire_date) as running_total,
  AVG(salary) OVER (PARTITION BY department_id) as dept_avg,
  salary - AVG(salary) OVER (PARTITION BY department_id) as diff_from_dept_avg,
  RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) as salary_rank,
  LAG(salary, 1) OVER (ORDER BY hire_date) as previous_hire_salary
FROM employees;

-- ── N+1 PROBLEM ──
-- BAD: N+1 queries
-- SELECT * FROM employees;  (1 query)
-- For each employee:
--   SELECT * FROM departments WHERE id = ?; (N queries!)

-- GOOD: JOIN (1 query)
SELECT e.*, d.name as dept_name
FROM employees e
JOIN departments d ON e.department_id = d.id;`,
        interview_questions: `Q1: What is the difference between WHERE and HAVING?
A: WHERE filters individual rows BEFORE grouping. HAVING filters groups AFTER GROUP BY. WHERE can't use aggregate functions. HAVING is specifically for filtering aggregated results.

Q2: What is the N+1 query problem?
A: Fetching a list of N records, then making N additional queries to fetch related data for each. Solution: JOIN in a single query, or use batch loading (IN clause). Very common ORM anti-pattern.

Q3: What is a window function?
A: Performs calculations across a set of rows related to the current row without collapsing them into a single row (unlike GROUP BY). Examples: ROW_NUMBER(), RANK(), SUM() OVER(), LAG(). Used for rankings, running totals, comparisons to averages.

Q4: What is a composite index and what is the leftmost prefix rule?
A: An index on multiple columns. The leftmost prefix rule: queries can use the index only if they filter on the leftmost column(s). Index on (a, b, c) helps queries filtering on: a, a+b, a+b+c. Does NOT help queries on just b or c.

Q5: What is EXPLAIN ANALYZE used for?
A: Shows how PostgreSQL/MySQL executes a query. Reveals: whether it uses index or sequential scan, estimated vs actual rows, execution time. Essential for diagnosing slow queries.`,
        common_mistakes: `• Using WHERE for aggregate conditions (use HAVING instead)
• N+1 queries (fetch related data with JOIN or IN clause)
• Not understanding LEFT JOIN returns NULLs for non-matching rows (filtering on NULL in WHERE effectively makes it INNER JOIN)
• Creating indexes on every column (indexes slow down writes, use storage)
• Not knowing that LIKE '%term%' can't use index (leading wildcard)`,
      },

      {
        topic: 'sql-databases',
        title: 'Database Transactions and ACID Properties',
        slug: 'database-transactions-acid',
        difficulty: 'Medium',
        order_index: 2,
        description: 'ACID properties every developer must know. Isolation levels, dirty reads, phantom reads, and how databases guarantee consistency.',
        theory: `TRANSACTION: A unit of work that either ALL succeeds or ALL fails.

ACID PROPERTIES:

A — ATOMICITY:
All operations in a transaction succeed or ALL are rolled back.
No partial transactions: transfer ₹100 either deducts AND credits, or neither.

C — CONSISTENCY:
Transaction brings database from one valid state to another.
All constraints (foreign keys, uniqueness) must hold after transaction.

I — ISOLATION:
Concurrent transactions behave as if they run serially.
One transaction can't see another's uncommitted changes (depending on isolation level).

D — DURABILITY:
Committed transaction persists even after crash.
Achieved via: write-ahead logging (WAL), fsync to disk.

ISOLATION LEVELS (weakest to strongest):
1. READ UNCOMMITTED: can read uncommitted changes (dirty reads). Fastest, least safe.
2. READ COMMITTED: only reads committed data. Default in PostgreSQL.
3. REPEATABLE READ: same query returns same results within a transaction. Default in MySQL.
4. SERIALIZABLE: strongest — transactions appear to execute serially.

PROBLEMS:
Dirty Read: reading uncommitted data that might be rolled back.
Non-repeatable Read: row changes between two reads in same transaction.
Phantom Read: new rows appear between two queries in same transaction.

| Level              | Dirty Read | Non-repeatable | Phantom |
|--------------------|------------|----------------|---------|
| READ UNCOMMITTED   | YES        | YES            | YES     |
| READ COMMITTED     | NO         | YES            | YES     |
| REPEATABLE READ    | NO         | NO             | YES*    |
| SERIALIZABLE       | NO         | NO             | NO      |

(*MySQL InnoDB: no phantom reads at REPEATABLE READ due to gap locks)

DEADLOCK IN TRANSACTIONS:
Transaction A: UPDATE accounts WHERE id=1 (locks row 1)
Transaction B: UPDATE accounts WHERE id=2 (locks row 2)
A tries row 2 → waits for B
B tries row 1 → waits for A → DEADLOCK
Database detects and aborts one.`,
        code_example: `-- ── TRANSACTIONS ──
BEGIN;
  UPDATE accounts SET balance = balance - 1000 WHERE id = 1;
  UPDATE accounts SET balance = balance + 1000 WHERE id = 2;
  -- If any error here, both updates are rolled back
COMMIT;
-- Or: ROLLBACK; to undo everything

-- ── ISOLATION LEVEL EXAMPLES ──
-- Session 1 (READ COMMITTED):
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
BEGIN;
  SELECT balance FROM accounts WHERE id = 1; -- reads 5000
  -- Session 2 commits: balance → 4000
  SELECT balance FROM accounts WHERE id = 1; -- reads 4000! (non-repeatable read)
COMMIT;

-- Session 1 (REPEATABLE READ):
SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
BEGIN;
  SELECT balance FROM accounts WHERE id = 1; -- reads 5000
  -- Session 2 commits: balance → 4000
  SELECT balance FROM accounts WHERE id = 1; -- still reads 5000! (snapshot)
COMMIT;

-- ── SAVEPOINTS (partial rollback) ──
BEGIN;
  INSERT INTO orders (user_id, total) VALUES (1, 500);
  SAVEPOINT order_created;
  
  INSERT INTO order_items (order_id, product_id) VALUES (1, 42);
  -- Error! Product 42 doesn't exist
  ROLLBACK TO SAVEPOINT order_created;
  -- Order still exists, but items rolled back
  
  INSERT INTO order_items (order_id, product_id) VALUES (1, 7);
COMMIT;

-- ── OPTIMISTIC vs PESSIMISTIC LOCKING ──
-- Pessimistic: lock the row when reading (FOR UPDATE)
BEGIN;
  SELECT * FROM inventory WHERE product_id = 42 FOR UPDATE;
  -- No other transaction can modify this row until we commit
  UPDATE inventory SET quantity = quantity - 1 WHERE product_id = 42;
COMMIT;

-- Optimistic: check version hasn't changed
-- (no lock during read, check at update time)
BEGIN;
  SELECT quantity, version FROM inventory WHERE product_id = 42;
  -- quantity=10, version=5
  
  -- Application logic: check business rules
  
  UPDATE inventory SET
    quantity = quantity - 1,
    version = version + 1
  WHERE product_id = 42 AND version = 5;
  -- If version changed (someone else updated), rowcount=0 → retry!
COMMIT;`,
        interview_questions: `Q1: What does ACID stand for?
A: Atomicity (all or nothing), Consistency (valid state to valid state), Isolation (concurrent transactions don't interfere), Durability (committed data persists through crashes).

Q2: What is a dirty read?
A: Reading data that another transaction has modified but not yet committed. If that transaction rolls back, you read data that never "existed." Prevented by READ COMMITTED isolation level.

Q3: What is the difference between optimistic and pessimistic locking?
A: Pessimistic: lock the row immediately when reading (FOR UPDATE) — prevents conflicts. Optimistic: don't lock; at update time check if data changed (version column). Optimistic better for low contention, pessimistic for high contention.

Q4: When would you use SERIALIZABLE isolation?
A: When absolute consistency is critical — financial transfers, inventory management, anywhere phantom reads could cause incorrect business logic. It's the safest but slowest (most contention, more rollbacks).`,
        common_mistakes: `• Not knowing default isolation level (PostgreSQL: READ COMMITTED, MySQL: REPEATABLE READ)
• Forgetting to COMMIT or ROLLBACK (connections hold locks forever!)
• Using pessimistic locking everywhere (causes contention and deadlocks)
• Not retrying on deadlock (deadlock = one transaction aborted, must retry)
• Thinking ACID = perfect consistency always (depends on isolation level)`,
      },

      // ── INTERVIEW STRATEGIES ────────────────────────────────────
      {
        topic: 'interview-strategies',
        title: 'How to Approach Any Coding Interview Problem',
        slug: 'coding-interview-approach',
        difficulty: 'Easy',
        order_index: 1,
        description: 'A proven 7-step framework for solving coding problems in interviews. Communication, edge cases, and how to handle getting stuck.',
        theory: `THE 7-STEP FRAMEWORK:

STEP 1: UNDERSTAND THE PROBLEM (2-3 min)
Don't code immediately. Read twice, understand completely.
Ask clarifying questions:
- What's the input/output format?
- What are the constraints? (n ≤ 10^5 means O(n log n) or better)
- Any edge cases? (empty array, single element, negative numbers, duplicates?)
- Is input sorted?
- Should I optimize for time or space?

STEP 2: WORK THROUGH EXAMPLES (2-3 min)
Take the given example and trace through it manually.
Create your own example — ideally one that exposes edge cases.
Make sure you understand expected output.

STEP 3: IDENTIFY THE PATTERN (1-2 min)
What category is this? Two pointers? Sliding window? DP? BFS?
Have you seen a similar problem? What made that work?
If you don't know: think about brute force first.

STEP 4: BRUTE FORCE FIRST (verbally)
Explain the O(n²) or O(2^n) solution verbally.
"The naive approach would be..."
Establishes baseline. Interviewer confirms you understand the problem.
Don't code the brute force unless asked.

STEP 5: OPTIMIZE
How can we do better? Use hints from problem structure.
- Sorted input → binary search, two pointers
- Substring/subarray → sliding window
- "Optimal substructure" → DP
- Tree/graph → BFS/DFS

Discuss time/space complexity before coding.
Interviewer should agree with your approach.

STEP 6: CODE (15-20 min)
Talk while you code — don't go silent.
Write clean, readable code (not clever code).
Use meaningful variable names.
Handle edge cases in code.

STEP 7: TEST (3-5 min)
Trace through your code with example input.
Test edge cases: empty input, single element, all same values, max constraints.
Fix bugs out loud — don't pretend you don't see them.

HANDLING BEING STUCK:
"I'm not sure of the optimal solution. Let me think about..."
"Can I start with the brute force and optimize?"
"I've seen a similar pattern with... [explain approach]"
Ask for a hint: "Could you give me a hint about the approach?"

WHAT INTERVIEWERS ACTUALLY EVALUATE:
1. Problem solving process (not just getting the answer)
2. Communication (thinking out loud)
3. Code quality (readable, no bugs)
4. Testing mindset
5. Handling pressure`,
        code_example: `// EXAMPLE: Apply the 7-step framework
// Problem: "Two Sum — find two numbers that add to target"

// STEP 1: Clarify
// - Input: unsorted array of integers + target
// - Output: indices of two numbers
// - Can I use same element twice? No.
// - Multiple valid answers? Return any one.
// - Guaranteed a solution exists? Yes.

// STEP 2: Example
// [2, 7, 11, 15], target=9
// 2+7=9 → indices [0,1]

// STEP 3: Pattern
// Lookup problem → HashMap

// STEP 4: Brute Force (O(n²))
// "Check every pair"
function twoSumBrute(nums, target) {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) return [i, j];
    }
  }
  return [];
}

// STEP 5: Optimize
// "For each number, we need to find target - number"
// "We can store seen numbers in a HashMap for O(1) lookup"
// Time: O(n), Space: O(n) — interviewer agrees

// STEP 6: Code
function twoSum(nums, target) {
  const seen = new Map(); // value → index
  
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    
    if (seen.has(complement)) {
      return [seen.get(complement), i];
    }
    
    seen.set(nums[i], i);
  }
  
  return []; // no solution (shouldn't happen per constraints)
}

// STEP 7: Test
// Normal: [2,7,11,15], target=9 → [0,1] ✓
// Same index: can't use same element, HashMap handles this
// No solution: returns [] (per our edge case handling)

// ── COMMUNICATION TIPS ──
// DO: "I'm thinking about using a HashMap here because..."
// DO: "Let me trace through this with the example..."
// DO: "I see a potential issue with negative numbers, let me..."
// DON'T: Code silently for 5 minutes
// DON'T: "I don't know" without trying
// DON'T: Rush to code before thinking

// ── COMPLEXITY ANALYSIS ──
// Always state BEFORE starting to code:
// "This solution is O(n) time because..."
// "Space is O(n) for the HashMap"
// "Is this acceptable? Or do we need O(1) space?"`,
        interview_questions: `Q1: What should you do first when given a coding problem?
A: Read carefully, then ask clarifying questions before touching code. Constraints reveal expected complexity. Edge cases show problem boundaries. Input format tells you data structures needed.

Q2: How do you handle getting stuck in an interview?
A: Think out loud — even uncertainty is better than silence. Try brute force first. Ask if you can have a hint. Draw the problem. Try small examples. Explain your current thinking and what you've tried.

Q3: How important is communication vs getting the answer?
A: Communication is often MORE important than the final answer. Interviewers want to see your thought process. Many pass interviews with an O(n log n) solution explained clearly; many fail with O(n) code written silently with no explanation.

Q4: What should you do after writing code?
A: Test it! Trace through with the given example, then edge cases (empty input, single element, all duplicates, max values). This shows you don't assume your code is correct and you have a testing mindset.`,
        common_mistakes: `• Starting to code before understanding the problem
• Going silent while thinking (always explain your thoughts)
• Only testing the happy path (always check edge cases)
• Claiming O(n) when it's O(n log n) (interviewers check this)
• Giving up and saying "I don't know" without trying alternatives
• Writing "clever" code instead of readable code`,
      },

      {
        topic: 'interview-strategies',
        title: 'System Design Interview Framework',
        slug: 'system-design-framework',
        difficulty: 'Medium',
        order_index: 2,
        description: 'A complete framework for any system design interview. Requirements → Capacity → Design → Deep Dive — and exactly what to say at each step.',
        theory: `SYSTEM DESIGN INTERVIEW FRAMEWORK (45 minutes):

PHASE 1: REQUIREMENTS (5 min)
Don't design until you know WHAT you're designing.

Functional requirements (what the system does):
"Users can post tweets"
"Users can follow each other"
"Home timeline shows tweets from followed users"

Non-functional requirements (how well it does it):
- Scale: how many users? DAU? QPS?
- Latency: how fast must reads/writes be?
- Availability: 99.9% or 99.99%?
- Consistency: is eventual consistency OK?
- Durability: can we lose any data?

What NOT to design:
"Should we design the recommendation algorithm?" → No, out of scope.
Explicitly state what's in/out of scope.

PHASE 2: CAPACITY ESTIMATION (5 min)
Back-of-envelope numbers. Show you can estimate.

DAU (Daily Active Users) → QPS (Queries Per Second)
Storage: messages_per_day × message_size = storage_per_day → per_year
Bandwidth: QPS × average_response_size

Say: "Twitter: 100M DAU, 50% active users, average 5 tweets/day"
→ QPS = 100M × 0.5 × 5 / 86400 ≈ 2900 tweets/second

Use round numbers. Be fast. Purpose: understand scale, not precision.

PHASE 3: HIGH LEVEL DESIGN (15 min)
Draw the architecture:
- Client (web/mobile)
- Load balancer
- Application servers
- Databases
- Cache layer
- CDN (for static assets)
- Message queue (for async)

Talk through the main flows:
Write flow: client → API → database
Read flow: client → API → cache (if miss → database)

Choose databases:
SQL vs NoSQL? Why?
Sharding needed? By what key?
Read replicas?

PHASE 4: DEEP DIVE (15 min)
Interviewer picks 1-2 hard components.
Go deep on:
- Data model / schema
- Algorithm choices
- Handling scale
- Fault tolerance
- Edge cases

PHASE 5: TRADEOFFS (5 min)
"What would you do differently if..."
"What are the limitations of your design?"
Show you understand tradeoffs, not just happy paths.

COMMON MISTAKES TO AVOID:
- Designing without asking requirements (like coding without reading the problem)
- Jumping to details too early (draw high level first)
- Not doing capacity estimation (shows scale thinking)
- Not discussing tradeoffs (every choice has pros and cons)
- Saying "I would use Kafka" without explaining why`,
        code_example: `// System design interview example walkthrough
// Question: "Design a URL Shortener like bit.ly"

/* 
PHASE 1: REQUIREMENTS (5 min)
Interviewer: "Design bit.ly"
You: "Let me clarify requirements first..."

Functional:
- Given long URL → return short URL (6-7 chars)
- Given short URL → redirect to long URL
- Custom short URLs? (let's say yes)
- Analytics? (let's defer)
- URL expiry? (let's say no for now)

Non-functional:
- Scale: 100M URLs created/day, 10:1 read:write
- Latency: redirect < 10ms
- Availability: 99.99%
- Durability: URLs must not be lost

PHASE 2: CAPACITY ESTIMATION
100M URLs/day = 1200 URLs/second (writes)
Reads: 1200 × 10 = 12,000 TPS (reads)
Storage: 100M × 500 bytes = 50GB/day = 18TB/year
Bandwidth: 12,000 × 200 bytes response = 2.4 MB/s

PHASE 3: HIGH LEVEL DESIGN

[Browser] → [CDN] → [Load Balancer] → [App Servers] → [Cache (Redis)]
                                                     ↓
                                              [Database (MySQL)]

Write flow:
POST /shorten with long_url
→ Generate short code (base62 of auto-increment ID)
→ Store {short_code: long_url} in MySQL
→ Return short URL

Read flow:
GET /{short_code}
→ Check Redis cache
→ If miss: check MySQL
→ 301/302 redirect to long URL

PHASE 4: DEEP DIVE — ID Generation
How to generate unique 7-character codes?
Option A: MD5 hash of URL → take first 7 chars
  Con: collisions, need collision handling
Option B: Auto-increment ID → base62 encode
  62^7 = 3.5 trillion URLs — enough!
  ✓ No collisions
  ✓ Deterministic
  Con: sequential IDs are guessable

Option C: Snowflake ID + base62
  ✓ Distributed, no central coordinator
  ✓ Time-ordered

Let's use Option B with database auto-increment.

PHASE 5: TRADEOFFS
- 302 vs 301 redirect: 302 = can track analytics (always hits our server). 301 = browser caches, less load but can't track.
- Single DB: simple but single point of failure. Read replicas for scale.
- Custom URLs: need to check availability, store in separate table.
- What if Redis fails? Fall through to DB. Slightly slower, still works.
*/

// Simple implementation sketch
class URLShortener {
  encode(id) {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let result = '';
    while (id > 0) {
      result = chars[id % 62] + result;
      id = Math.floor(id / 62);
    }
    return result.padStart(7, '0');
  }

  async shorten(longUrl) {
    const { id } = await db.insert('urls', { long_url: longUrl });
    const shortCode = this.encode(id);
    await db.update('urls', { id }, { short_code: shortCode });
    await redis.setex(shortCode, 86400, longUrl);
    return \`https://bit.ly/\${shortCode}\`;
  }

  async resolve(shortCode) {
    let longUrl = await redis.get(shortCode);
    if (!longUrl) {
      const row = await db.findOne('urls', { short_code: shortCode });
      if (!row) throw new Error('URL not found');
      longUrl = row.long_url;
      await redis.setex(shortCode, 86400, longUrl);
    }
    return longUrl;
  }
}`,
        interview_questions: `Q1: What is the first thing you should do in a system design interview?
A: Ask clarifying questions to define requirements — functional (what it does) and non-functional (scale, latency, availability). Don't start designing until you know what you're building and at what scale.

Q2: What should capacity estimation include?
A: DAU → QPS (reads and writes separately), storage per day/year, bandwidth. Use round numbers, back-of-envelope. The goal is understanding scale: can a single database handle it? Do we need caching? Sharding?

Q3: How do you structure a 45-minute system design interview?
A: 5 min requirements → 5 min capacity → 15 min high-level design → 15 min deep dive → 5 min tradeoffs. Don't spend all 45 min on high level. Interviewers want to see depth.

Q4: What makes a system design answer good?
A: Asking good requirements questions, doing capacity estimation, drawing clear high-level architecture with data flow, explaining your choices and tradeoffs, identifying bottlenecks, going deep on 1-2 components. NOT: just listing technologies without reasoning.`,
        common_mistakes: `• Starting to design immediately without requirements (most common mistake)
• Spending too much time on one component, not covering the full system
• Not mentioning tradeoffs (every choice has pros and cons — say them)
• Being too vague ("we'll use a database") instead of specific ("MySQL because ACID + foreign keys, sharded by user_id")
• Not doing capacity estimation (shows you haven't thought about scale)`,
      },
    ];

    for (const c of concepts) {
      const topicId = topicIds[c.topic];
      if (!topicId) { console.log(`Topic not found: ${c.topic}`); continue; }
      await client.query(
        `INSERT INTO cs_concepts (topic_id, title, slug, difficulty, order_index, description, theory, code_example, common_mistakes, interview_questions)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [topicId, c.title, c.slug, c.difficulty, c.order_index,
         c.description, c.theory, c.code_example, c.common_mistakes, c.interview_questions]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ CS Fundamentals seeded — ${concepts.length} concepts`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};
seed();
