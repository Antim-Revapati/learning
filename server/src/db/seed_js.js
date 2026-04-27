const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // ── TOPICS ──────────────────────────────────────────────────
    const jsTopics = [
      { name: 'JS Fundamentals', slug: 'js-fundamentals', module: 'js', order_index: 1, description: 'var/let/const, hoisting, scope, type coercion, equality.' },
      { name: 'Functions & Closures', slug: 'js-functions', module: 'js', order_index: 2, description: 'First-class functions, closures, IIFE, currying, memoization.' },
      { name: 'Prototypes & OOP', slug: 'js-prototypes', module: 'js', order_index: 3, description: 'Prototype chain, classes, inheritance, mixins.' },
      { name: 'Async JavaScript', slug: 'js-async', module: 'js', order_index: 4, description: 'Event loop, callbacks, promises, async/await, error handling.' },
      { name: 'ES6+ Features', slug: 'js-es6', module: 'js', order_index: 5, description: 'Destructuring, spread, rest, optional chaining, nullish coalescing.' },
      { name: 'Array & Object Methods', slug: 'js-methods', module: 'js', order_index: 6, description: 'map, filter, reduce, forEach, Object.keys/values/entries.' },
      { name: 'DOM & Events', slug: 'js-dom', module: 'js', order_index: 7, description: 'DOM manipulation, event delegation, bubbling, capturing.' },
      { name: 'Performance & Memory', slug: 'js-performance', module: 'js', order_index: 8, description: 'Garbage collection, memory leaks, debounce, throttle, Web Workers.' },
    ];

    const reactTopics = [
      { name: 'React Fundamentals', slug: 'react-fundamentals', module: 'react', order_index: 1, description: 'JSX, components, props, state, virtual DOM, reconciliation.' },
      { name: 'React Hooks', slug: 'react-hooks', module: 'react', order_index: 2, description: 'useState, useEffect, useCallback, useMemo, useRef, custom hooks.' },
      { name: 'State Management', slug: 'react-state', module: 'react', order_index: 3, description: 'Context API, useReducer, Redux basics, Zustand.' },
      { name: 'Performance Optimization', slug: 'react-performance', module: 'react', order_index: 4, description: 'React.memo, lazy loading, code splitting, virtualization.' },
      { name: 'React Patterns', slug: 'react-patterns', module: 'react', order_index: 5, description: 'HOC, render props, compound components, controlled vs uncontrolled.' },
      { name: 'React Internals', slug: 'react-internals', module: 'react', order_index: 6, description: 'Fiber, reconciliation, concurrent mode, Suspense.' },
    ];

    const topicIds = {};
    for (const t of [...jsTopics, ...reactTopics]) {
      const res = await client.query(
        `INSERT INTO js_topics (name, slug, module, description, order_index)
         VALUES ($1,$2,$3,$4,$5) ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
        [t.name, t.slug, t.module, t.description, t.order_index]
      );
      topicIds[t.slug] = res.rows[0].id;
    }

    // ── JS CONCEPTS ────────────────────────────────────────────
    const concepts = [

      // ═══════════════════════════════════════════════════════════
      // JS FUNDAMENTALS
      // ═══════════════════════════════════════════════════════════
      {
        topic: 'js-fundamentals',
        title: 'var vs let vs const — and Hoisting',
        slug: 'var-let-const-hoisting',
        difficulty: 'Easy',
        order_index: 1,
        description: 'The most asked JS interview question. Understand hoisting, temporal dead zone, and when to use each.',
        theory: `HOISTING: JavaScript moves variable and function declarations to the top of their scope before execution.

VAR:
- Function-scoped (not block-scoped!)
- Hoisted and initialized to undefined
- Can be redeclared and reassigned
- Leaks out of if/for blocks

LET:
- Block-scoped (respects {})
- Hoisted but NOT initialized — Temporal Dead Zone (TDZ)
- Cannot be redeclared in same scope
- Can be reassigned

CONST:
- Block-scoped
- Hoisted but NOT initialized — TDZ
- Cannot be redeclared OR reassigned
- But objects/arrays CAN be mutated (the binding is const, not the value)

TEMPORAL DEAD ZONE (TDZ):
The period between when let/const is hoisted and when it's initialized.
Accessing it during TDZ throws ReferenceError.

FUNCTION HOISTING:
Function DECLARATIONS are fully hoisted (name + body).
Function EXPRESSIONS are hoisted like var (name only, value is undefined).

RULE OF THUMB:
Use const by default.
Use let when you need to reassign.
Never use var.`,
        code_example: `// ── HOISTING EXAMPLES ──

// var hoisting — initialized to undefined
console.log(x); // undefined (not error!)
var x = 5;
console.log(x); // 5

// let/const — Temporal Dead Zone
console.log(y); // ❌ ReferenceError: Cannot access 'y' before initialization
let y = 10;

// ── VAR is function-scoped, NOT block-scoped ──
function example() {
  if (true) {
    var a = 'hello'; // scoped to function, not if block
    let b = 'world'; // scoped to if block
  }
  console.log(a); // 'hello' — var leaked!
  console.log(b); // ❌ ReferenceError
}

// ── CLASSIC var BUG in loops ──
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100); // prints 3,3,3 ❌
}

for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100); // prints 0,1,2 ✅
}

// ── CONST with objects ──
const obj = { name: 'John' };
obj.name = 'Jane'; // ✅ allowed — mutating the object
obj = {};          // ❌ TypeError — reassigning the binding

const arr = [1, 2, 3];
arr.push(4);       // ✅ allowed
arr = [];          // ❌ TypeError

// ── FUNCTION HOISTING ──
sayHi(); // ✅ works — declaration fully hoisted
function sayHi() { console.log('Hi!'); }

greet(); // ❌ TypeError — greet is undefined at this point
var greet = function() { console.log('Hello!'); }`,
        interview_questions: `Q1: What is hoisting?
A: JS moves declarations to top of scope before execution. var is initialized to undefined; let/const are in TDZ.

Q2: What is TDZ?
A: Temporal Dead Zone — period where let/const exists but can't be accessed. Accessing it throws ReferenceError.

Q3: Why does var in for loop cause issues?
A: var is function-scoped, so all iterations share the same i. By the time setTimeout fires, loop is done and i=n. Fix: use let (block-scoped) or IIFE.

Q4: Is const immutable?
A: No — const prevents reassignment of the binding, not mutation of the value. You can push to a const array or modify a const object's properties.

Q5: Output of this code?
console.log(typeof undeclaredVar); // 'undefined' (not error)
console.log(typeof let_var); let let_var = 1; // ReferenceError`,
        common_mistakes: `• Thinking var is block-scoped (it's function-scoped)
• Thinking const makes objects immutable (only the binding is constant)
• Not knowing what TDZ is — interviewers love this
• Using var in modern code (always prefer const/let)
• Not understanding why for loop + var + setTimeout prints wrong value`,
      },

      {
        topic: 'js-fundamentals',
        title: 'Type Coercion and Equality (== vs ===)',
        slug: 'type-coercion-equality',
        difficulty: 'Medium',
        order_index: 2,
        description: 'JavaScript\'s automatic type conversion causes infamous bugs. Understand == vs ===, truthy/falsy, and common gotchas.',
        theory: `TYPE COERCION: JS automatically converts types when needed.

IMPLICIT COERCION:
- String + Number → String ("5" + 3 = "53")
- Number operations on strings → NaN or number
- Comparison with == triggers coercion

== (Loose Equality) — Abstract Equality Comparison:
1. Same type → compare values
2. null == undefined → true
3. Number + String → convert string to number
4. Boolean → convert to number first
5. Object + primitive → call .valueOf() or .toString()

=== (Strict Equality): Same type AND same value. No coercion. ALWAYS use this.

FALSY VALUES (only 8):
false, 0, -0, 0n, "", '', \`\`, null, undefined, NaN

Everything else is truthy — including [], {}, "false", "0"!

TYPEOF returns:
"number", "string", "boolean", "undefined", "object", "function", "symbol", "bigint"
⚠️ typeof null === "object" (famous bug in JS, never fixed for backwards compat)
⚠️ typeof [] === "object" (use Array.isArray() instead)

NaN:
- Not a Number, but typeof NaN === "number" 😅
- NaN !== NaN (only value not equal to itself!)
- Use Number.isNaN() to check, not isNaN()`,
        code_example: `// ── COERCION GOTCHAS ──
console.log(1 + "2");      // "12" (number coerced to string)
console.log("5" - 2);      // 3   (string coerced to number)
console.log(true + 1);     // 2   (true = 1)
console.log(false + 1);    // 1   (false = 0)
console.log(null + 1);     // 1   (null = 0)
console.log(undefined + 1); // NaN

// ── == vs === ──
console.log(0 == false);    // true  ❌ (both become 0)
console.log("" == false);   // true  ❌ 
console.log(null == undefined); // true ✅ (special case)
console.log(null == false);    // false (null only equals undefined)
console.log(NaN == NaN);       // false ❌ (NaN is never equal to itself)

// Always use ===
console.log(0 === false);   // false ✅
console.log("5" === 5);     // false ✅

// ── TRUTHY / FALSY ──
if ([]) console.log("array is truthy");   // ✅ logs
if ({}) console.log("object is truthy");  // ✅ logs
if ("0") console.log("'0' is truthy");    // ✅ logs (non-empty string!)
if (0) console.log("0 is truthy");        // ❌ doesn't log

// ── NaN ──
console.log(typeof NaN);     // "number" 😅
console.log(NaN === NaN);    // false
console.log(Number.isNaN(NaN));  // true ✅
console.log(isNaN("hello")); // true ❌ (converts to NaN first — bad!)
console.log(Number.isNaN("hello")); // false ✅ (better)

// ── typeof gotchas ──
console.log(typeof null);      // "object" (bug!)
console.log(typeof []);        // "object" 
console.log(Array.isArray([])); // true ✅ (correct way)

// Check for null safely:
const val = null;
if (val === null) { /* correct */ }`,
        interview_questions: `Q1: What's the difference between == and ===?
A: == allows type coercion (converts before comparing). === checks type AND value, no coercion. Always use ===.

Q2: What are falsy values in JS?
A: false, 0, -0, 0n, "", '', \`\`, null, undefined, NaN — exactly 8.

Q3: Is [] truthy or falsy?
A: Truthy! Empty arrays and objects are truthy. Only the 8 falsy values listed above are falsy.

Q4: Why is typeof null === "object"?
A: Historical bug from 1995. null's bit pattern was 000, same as objects. Never fixed to avoid breaking existing code.

Q5: Why does NaN !== NaN?
A: Spec decision — NaN means "not a valid number" and two invalid computations can't be considered equal. Use Number.isNaN() to check.`,
        common_mistakes: `• Using == instead of === in comparisons
• Thinking [] and {} are falsy (they're truthy!)
• Using isNaN() instead of Number.isNaN() (isNaN coerces first)
• Not knowing typeof null === "object"
• Surprised that "0" is truthy but 0 is falsy`,
      },

      // ═══════════════════════════════════════════════════════════
      // FUNCTIONS & CLOSURES
      // ═══════════════════════════════════════════════════════════
      {
        topic: 'js-functions',
        title: 'Closures — The Most Important JS Concept',
        slug: 'closures',
        difficulty: 'Medium',
        order_index: 1,
        description: 'Closures are how JS functions remember their scope. Used in data privacy, currying, memoization, and module patterns.',
        theory: `CLOSURE: A function that remembers the variables from its outer scope even after the outer function has returned.

HOW IT WORKS:
Every function in JS has access to:
1. Its own local variables
2. Variables in its outer function's scope
3. Global variables

When the outer function returns, normally its variables would be garbage collected.
But if an inner function references those variables, they STAY ALIVE in the closure.

WHY CLOSURES MATTER:
1. DATA PRIVACY: Create private variables (encapsulation without classes)
2. PARTIAL APPLICATION: Pre-fill some arguments
3. MEMOIZATION: Cache function results
4. MODULE PATTERN: Expose public API, hide implementation

MEMORY CONSIDERATION:
Closures keep outer variables alive in memory.
If closures are not cleaned up, they cause memory leaks.
Common leak: event listeners with closures holding large objects.

PRACTICAL USES:
- React hooks (useState uses closures to remember previous state)
- setTimeout/setInterval callbacks
- Event handlers
- Factory functions`,
        code_example: `// ── BASIC CLOSURE ──
function outerFunction() {
  let count = 0; // this variable lives in the closure
  
  return function innerFunction() {
    count++; // inner function REMEMBERS count
    return count;
  };
}

const counter = outerFunction();
console.log(counter()); // 1
console.log(counter()); // 2
console.log(counter()); // 3
// count is private — can't access it directly

// ── DATA PRIVACY ──
function createBankAccount(initialBalance) {
  let balance = initialBalance; // private!
  
  return {
    deposit(amount) { balance += amount; return balance; },
    withdraw(amount) {
      if (amount > balance) throw new Error('Insufficient funds');
      balance -= amount;
      return balance;
    },
    getBalance() { return balance; },
  };
}

const account = createBankAccount(1000);
console.log(account.getBalance()); // 1000
account.deposit(500);              // 1500
account.withdraw(200);             // 1300
console.log(account.balance);      // undefined — balance is private!

// ── CLOSURE IN LOOPS (Classic Interview Question) ──
// Bad — var shares one binding
const funcs1 = [];
for (var i = 0; i < 3; i++) {
  funcs1.push(() => console.log(i)); // all capture same 'i'
}
funcs1.forEach(f => f()); // 3, 3, 3 ❌

// Fix 1 — use let (creates new binding per iteration)
const funcs2 = [];
for (let i = 0; i < 3; i++) {
  funcs2.push(() => console.log(i));
}
funcs2.forEach(f => f()); // 0, 1, 2 ✅

// Fix 2 — IIFE closure
const funcs3 = [];
for (var i = 0; i < 3; i++) {
  funcs3.push(((j) => () => console.log(j))(i));
}
funcs3.forEach(f => f()); // 0, 1, 2 ✅

// ── MEMOIZATION using closure ──
function memoize(fn) {
  const cache = new Map(); // lives in closure
  
  return function(...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) {
      console.log('Cache hit!');
      return cache.get(key);
    }
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}

const expensiveCalc = memoize((n) => {
  console.log('Computing...');
  return n * n;
});

expensiveCalc(5); // Computing... 25
expensiveCalc(5); // Cache hit! 25
expensiveCalc(6); // Computing... 36

// ── CURRYING using closure ──
function multiply(a) {
  return function(b) {
    return a * b; // 'a' lives in closure
  };
}

const double = multiply(2);
const triple = multiply(3);
console.log(double(5)); // 10
console.log(triple(5)); // 15`,
        interview_questions: `Q1: What is a closure?
A: A closure is a function that retains access to its outer scope's variables even after the outer function has returned. The inner function "closes over" those variables.

Q2: Classic interview — what does this print?
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
A: 3, 3, 3 — because var is function-scoped, all callbacks share the same i which is 3 when they run. Fix: use let.

Q3: How do closures enable data privacy?
A: Variables declared inside a function are not accessible from outside. By returning functions that reference those variables, we create a controlled public interface while keeping internals private.

Q4: What is a memory leak in closures?
A: If a closure references a large object and the closure itself is never garbage collected (e.g. attached to a DOM element that's never removed), the large object stays in memory forever.`,
        common_mistakes: `• Not understanding that closures capture the REFERENCE to a variable, not its value
• The classic var-in-loop bug (most asked closure question)
• Causing memory leaks by not removing event listeners that close over large objects
• Thinking closures only work with inner functions (any function accessing outer scope is a closure)`,
      },

      {
        topic: 'js-functions',
        title: 'this Keyword — The Most Confusing Part of JS',
        slug: 'this-keyword',
        difficulty: 'Hard',
        order_index: 2,
        description: 'this in JS is dynamic — it depends on HOW a function is called, not where it\'s defined. Master call, apply, bind, and arrow functions.',
        theory: `"this" refers to the object that is currently calling the function.
Its value is determined AT CALL TIME, not at definition time (except arrow functions).

5 RULES for determining "this":

1. DEFAULT BINDING (plain function call):
   In strict mode: undefined
   In non-strict: global object (window in browser, global in Node)

2. IMPLICIT BINDING (method call: obj.method()):
   this = the object before the dot (obj)
   
3. EXPLICIT BINDING (call/apply/bind):
   call(obj, arg1, arg2) — calls immediately, sets this
   apply(obj, [args]) — calls immediately, args as array
   bind(obj, arg1) — returns new function with this permanently set

4. NEW BINDING (constructor call: new Fn()):
   this = newly created object

5. ARROW FUNCTIONS:
   Arrow functions DON'T have their own this.
   They inherit this from the surrounding LEXICAL scope.
   Cannot be changed with call/apply/bind.

PRIORITY ORDER: new > explicit (call/apply/bind) > implicit > default

COMMON PITFALL — LOSING this:
const method = obj.method; // loses obj as this
method(); // this is now undefined/global!

Fix: Use .bind(obj) or arrow function.`,
        code_example: `// ── 1. DEFAULT BINDING ──
function show() {
  console.log(this); // window (non-strict) or undefined (strict)
}
show();

// ── 2. IMPLICIT BINDING ──
const person = {
  name: 'John',
  greet() {
    console.log(\`Hi, I'm \${this.name}\`); // this = person
  }
};
person.greet(); // "Hi, I'm John"

// LOSING 'this' — classic bug!
const greetFn = person.greet; // detached from person
greetFn(); // "Hi, I'm undefined" ❌

// ── 3. EXPLICIT BINDING ──
function introduce(greeting, punctuation) {
  console.log(\`\${greeting}, I'm \${this.name}\${punctuation}\`);
}

const user = { name: 'Alice' };

// call — invoke immediately, args passed individually
introduce.call(user, 'Hello', '!');  // "Hello, I'm Alice!"

// apply — invoke immediately, args as array
introduce.apply(user, ['Hey', '.']); // "Hey, I'm Alice."

// bind — returns new function, doesn't invoke
const introduceAlice = introduce.bind(user, 'Hi');
introduceAlice('?'); // "Hi, I'm Alice?"

// ── 4. NEW BINDING ──
function Person(name) {
  this.name = name; // this = new object being created
}
const bob = new Person('Bob');
console.log(bob.name); // 'Bob'

// ── 5. ARROW FUNCTIONS — inherit this ──
const team = {
  name: 'Engineers',
  members: ['Alice', 'Bob'],
  
  // Regular function — this = team
  printMembers() {
    // Regular callback loses 'this'
    this.members.forEach(function(member) {
      console.log(\`\${member} in \${this.name}\`); // ❌ this.name is undefined
    });
    
    // Arrow function — inherits this from printMembers
    this.members.forEach(member => {
      console.log(\`\${member} in \${this.name}\`); // ✅ "Alice in Engineers"
    });
  }
};

team.printMembers();

// ── PRACTICAL: React class component 'this' binding ──
class Button extends React.Component {
  constructor(props) {
    super(props);
    // Must bind or handleClick loses 'this' when passed as callback
    this.handleClick = this.handleClick.bind(this);
  }
  
  handleClick() { // regular function
    console.log(this.props.label); // needs 'this' bound
  }
  
  // Or use arrow function — no binding needed
  handleClick = () => {
    console.log(this.props.label); // ✅ inherits this from class
  }
}`,
        interview_questions: `Q1: What does 'this' refer to in JS?
A: The object calling the function. Determined at call time, not definition time. Arrow functions are exception — they use lexical this.

Q2: What's the difference between call, apply, bind?
A: All set 'this'. call() invokes immediately with individual args. apply() invokes immediately with args array. bind() returns a new function with this permanently set.

Q3: Why do we need bind in React class components?
A: When you pass a method as a prop (onClick={this.handleMethod}), it gets detached from the instance. 'this' becomes undefined in strict mode. bind() permanently attaches it to the instance.

Q4: What is 'this' in an arrow function?
A: Arrow functions don't have their own 'this'. They inherit it from the enclosing lexical scope (the surrounding function or class). You can't change it with call/apply/bind.`,
        common_mistakes: `• Assuming 'this' refers to the function itself
• Losing 'this' when extracting methods: const fn = obj.method; fn();
• Using regular functions in forEach/map inside methods and losing this
• Thinking you can rebind arrow functions with call/apply/bind (you can't)
• Not understanding that 'this' is dynamic in regular functions`,
      },

      // ═══════════════════════════════════════════════════════════
      // ASYNC JAVASCRIPT
      // ═══════════════════════════════════════════════════════════
      {
        topic: 'js-async',
        title: 'Event Loop — How JS is Single-threaded but Non-blocking',
        slug: 'event-loop',
        difficulty: 'Hard',
        order_index: 1,
        description: 'The event loop is the engine behind async JS. Understand call stack, task queue, microtask queue, and why JS can handle concurrent operations without threads.',
        theory: `JavaScript is SINGLE-THREADED — only one piece of code runs at a time.
Yet it handles async operations without blocking. How? The EVENT LOOP.

COMPONENTS:
1. CALL STACK: Where code executes. One function at a time (LIFO).
2. WEB APIs: Browser provides setTimeout, fetch, DOM events (run in browser, not JS)
3. TASK QUEUE (Macro-task queue): setTimeout, setInterval, I/O callbacks
4. MICROTASK QUEUE: Promise callbacks (.then/.catch), queueMicrotask, MutationObserver
5. EVENT LOOP: Constantly checks — if call stack is empty, push tasks to run

THE LOOP (simplified):
while (true) {
  if (callStack.isEmpty()) {
    // First drain ALL microtasks
    while (microtaskQueue.hasItems()) {
      callStack.push(microtaskQueue.dequeue());
    }
    // Then take ONE macrotask
    if (taskQueue.hasItems()) {
      callStack.push(taskQueue.dequeue());
    }
  }
}

KEY INSIGHT: Microtasks (Promises) always run BEFORE the next macrotask (setTimeout).

PRIORITY ORDER:
1. Synchronous code (call stack)
2. Microtasks (ALL of them, until queue empty)
3. One Macrotask
4. Back to step 2

This is why Promise.resolve().then() beats setTimeout(() => {}, 0).`,
        code_example: `// ── CLASSIC EVENT LOOP QUESTION ──
console.log('1'); // sync

setTimeout(() => console.log('2'), 0); // macrotask

Promise.resolve().then(() => console.log('3')); // microtask

console.log('4'); // sync

// OUTPUT: 1, 4, 3, 2
// Why? Sync (1,4) → microtask (3) → macrotask (2)

// ── MORE COMPLEX EXAMPLE ──
console.log('start');

setTimeout(() => {
  console.log('setTimeout 1');
  Promise.resolve().then(() => console.log('promise inside setTimeout'));
}, 0);

Promise.resolve()
  .then(() => {
    console.log('promise 1');
    return Promise.resolve();
  })
  .then(() => console.log('promise 2'));

setTimeout(() => console.log('setTimeout 2'), 0);

console.log('end');

// OUTPUT:
// start
// end
// promise 1
// promise 2
// setTimeout 1
// promise inside setTimeout
// setTimeout 2

// ── WHY BLOCKING THE CALL STACK IS BAD ──
// Don't do this — blocks the entire UI
function heavyCalc() {
  let result = 0;
  for (let i = 0; i < 1_000_000_000; i++) {
    result += i;
  }
  return result;
}
// heavyCalc(); // UI freezes for seconds!

// ✅ Better — break into chunks using setTimeout
function heavyCalcAsync(callback) {
  let result = 0;
  let i = 0;
  
  function chunk() {
    const end = Math.min(i + 1_000_000, 1_000_000_000);
    while (i < end) result += i++;
    
    if (i < 1_000_000_000) {
      setTimeout(chunk, 0); // yield to event loop
    } else {
      callback(result);
    }
  }
  
  chunk();
}

// ── MICROTASK QUEUE STARVATION ──
// Infinite microtasks block macrotasks (and rendering!)
function danger() {
  Promise.resolve().then(danger); // ❌ starvation!
}`,
        interview_questions: `Q1: What is the event loop?
A: The mechanism that allows JS to perform async operations despite being single-threaded. It monitors the call stack and queues. When stack is empty, it processes microtasks (all of them), then one macrotask.

Q2: What's the difference between microtask and macrotask queues?
A: Microtasks (Promise callbacks, queueMicrotask) run before the next macrotask (setTimeout, setInterval, I/O). All pending microtasks run to completion before any macrotask is processed.

Q3: What is the output of: setTimeout(() => console.log('A'), 0); Promise.resolve().then(() => console.log('B')); console.log('C');
A: C, B, A — Sync (C) → Microtask (B) → Macrotask (A)

Q4: Can async/await block the event loop?
A: The synchronous part before the first await can block briefly. Everything after await is a microtask, so it doesn't block. But heavy sync work before await still blocks.`,
        common_mistakes: `• Thinking setTimeout(fn, 0) runs immediately after current code (it doesn't — microtasks run first)
• Not knowing the microtask/macrotask priority
• Blocking the event loop with heavy sync calculations
• Infinite promise chains causing microtask queue starvation
• Assuming multiple setTimeout(fn, 0) execute in order (they usually do but not guaranteed)`,
      },

      {
        topic: 'js-async',
        title: 'Promises and async/await — Complete Guide',
        slug: 'promises-async-await',
        difficulty: 'Medium',
        order_index: 2,
        description: 'From callback hell to Promises to async/await. Master error handling, Promise.all, Promise.race, and common async patterns.',
        theory: `CALLBACKS (old way):
Functions passed as arguments, called when async operation completes.
Problem: Callback hell / Pyramid of doom when chaining multiple async operations.

PROMISES (ES6):
An object representing eventual completion or failure.
States: pending → fulfilled OR rejected (final states, no going back)

A Promise takes a function with resolve and reject:
new Promise((resolve, reject) => {
  // async work
  resolve(value); // success
  reject(error);  // failure
})

PROMISE CHAINING:
.then() returns a new Promise, allowing chaining.
Each .then() receives the previous .then()'s return value.

PROMISE COMBINATORS:
Promise.all([p1, p2, p3]) — waits for ALL to resolve (fails if ANY rejects)
Promise.allSettled([p1, p2]) — waits for ALL, gives status of each (never rejects)
Promise.race([p1, p2]) — resolves/rejects as soon as FIRST settles
Promise.any([p1, p2]) — resolves when FIRST resolves (rejects if ALL reject)

ASYNC/AWAIT (ES2017):
Syntactic sugar over Promises. Makes async code look synchronous.
async function always returns a Promise.
await pauses execution until Promise resolves.
Must be inside an async function (or top-level module).

ERROR HANDLING:
Promises: .catch() or second arg to .then(null, onError)
async/await: try/catch block`,
        code_example: `// ── CALLBACK HELL vs PROMISES vs ASYNC/AWAIT ──

// Callback hell ❌
getUser(userId, (user) => {
  getPosts(user.id, (posts) => {
    getComments(posts[0].id, (comments) => {
      // nested nightmare...
    });
  });
});

// Promises ✅
getUser(userId)
  .then(user => getPosts(user.id))
  .then(posts => getComments(posts[0].id))
  .then(comments => console.log(comments))
  .catch(err => console.error(err));

// async/await ✅ (cleanest)
async function loadData(userId) {
  try {
    const user = await getUser(userId);
    const posts = await getPosts(user.id);
    const comments = await getComments(posts[0].id);
    return comments;
  } catch (err) {
    console.error('Failed:', err);
    throw err; // re-throw if needed
  }
}

// ── CREATING PROMISES ──
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchData(url) {
  return new Promise(async (resolve, reject) => {
    try {
      const res = await fetch(url);
      if (!res.ok) reject(new Error(\`HTTP \${res.status}\`));
      resolve(await res.json());
    } catch (err) {
      reject(err);
    }
  });
}

// ── PROMISE COMBINATORS ──

// Promise.all — all must succeed
const [users, posts, tags] = await Promise.all([
  fetchUsers(),
  fetchPosts(),
  fetchTags(),
]);
// Runs all 3 in PARALLEL (vs sequential await = slower)

// Promise.allSettled — get all results regardless of failure
const results = await Promise.allSettled([
  fetchUsers(),
  fetchPosts(),
  fetchTags(),
]);
results.forEach(result => {
  if (result.status === 'fulfilled') console.log(result.value);
  else console.log('Failed:', result.reason);
});

// Promise.race — first one wins (useful for timeouts)
function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timeout')), ms)
  );
  return Promise.race([promise, timeout]);
}

const data = await withTimeout(fetchData('/api'), 5000);

// ── COMMON PATTERN: Sequential vs Parallel ──
// Sequential (slow — each awaits previous)
const a = await fetchA(); // 1s
const b = await fetchB(); // 1s
// Total: 2s

// Parallel (fast — run simultaneously)
const [a2, b2] = await Promise.all([fetchA(), fetchB()]);
// Total: ~1s

// ── ASYNC ERROR HANDLING ──
// Don't do this — unhandled promise rejection
fetchData('/api').then(data => {
  throw new Error('oops'); // ❌ unhandled!
});

// Do this — always chain .catch() or use try/catch
async function safe() {
  try {
    const data = await fetchData('/api');
    return processData(data);
  } catch (err) {
    logger.error(err);
    return defaultValue; // graceful fallback
  }
}`,
        interview_questions: `Q1: What are the 3 states of a Promise?
A: pending (initial), fulfilled (resolved with value), rejected (failed with reason). Once fulfilled or rejected, it's settled and immutable.

Q2: What's the difference between Promise.all and Promise.allSettled?
A: Promise.all fails fast — if ANY promise rejects, the whole thing rejects. Promise.allSettled waits for ALL to settle and gives you each result's status (fulfilled/rejected) without ever rejecting.

Q3: How do you run promises in parallel vs sequential?
A: Sequential: await each one separately (slow). Parallel: use Promise.all() to start all simultaneously and await the array.

Q4: What does async function return?
A: Always a Promise. If you return a value, it's wrapped in Promise.resolve(value). If you throw, it's wrapped in Promise.reject(error).

Q5: Can you use await outside async function?
A: In modules (type="module"), yes — top-level await is supported. In regular scripts, no — must be inside async function.`,
        common_mistakes: `• Sequential awaits when parallel would be faster
• Forgetting that Promise.all fails if ANY promise rejects (use allSettled for independence)
• Not handling promise rejections (unhandled rejection = crash in Node.js)
• Thinking async/await is not Promises (it is — just syntax sugar)
• Mixing .then() chains and async/await inconsistently`,
      },

      // ═══════════════════════════════════════════════════════════
      // ES6+ FEATURES
      // ═══════════════════════════════════════════════════════════
      {
        topic: 'js-es6',
        title: 'Destructuring, Spread, Rest — Modern JS Syntax',
        slug: 'destructuring-spread-rest',
        difficulty: 'Easy',
        order_index: 1,
        description: 'Essential ES6+ syntax used everywhere in React and modern JS. Master destructuring, spread operator, rest parameters.',
        theory: `DESTRUCTURING: Extract values from arrays/objects into variables.
Pattern matching on the left side of assignment.

ARRAY DESTRUCTURING:
- Position-based
- Can skip elements with commas
- Can use default values
- Can capture rest with ...rest

OBJECT DESTRUCTURING:
- Key-based
- Can rename variables
- Can use default values
- Can be nested
- Can destructure function params

SPREAD OPERATOR (...):
"Spread" an iterable into individual elements.
- Copying arrays/objects (shallow copy)
- Merging arrays/objects
- Passing array as function args

REST PARAMETERS (...):
Collect remaining arguments into an array.
Must be the LAST parameter.
Replaces the old arguments object (which is array-like but not an array).

OPTIONAL CHAINING (?.) ES2020:
Safely access nested properties without throwing if intermediate is null/undefined.
obj?.prop?.nested — returns undefined instead of error.

NULLISH COALESCING (??) ES2020:
Return right side only if left is null or undefined.
Different from || which also triggers for 0, "", false.`,
        code_example: `// ── ARRAY DESTRUCTURING ──
const colors = ['red', 'green', 'blue'];
const [first, second] = colors;         // first='red', second='green'
const [,, third] = colors;              // skip first two → third='blue'
const [head, ...tail] = colors;         // head='red', tail=['green','blue']
const [a = 'default'] = [];             // a='default' (default value)

// Swap variables without temp!
let x = 1, y = 2;
[x, y] = [y, x]; // x=2, y=1

// ── OBJECT DESTRUCTURING ──
const user = { name: 'Alice', age: 25, city: 'Mumbai' };

const { name, age } = user;            // name='Alice', age=25
const { name: userName } = user;       // rename: userName='Alice'
const { score = 0 } = user;           // default: score=0
const { city, ...rest } = user;       // rest={name:'Alice', age:25}

// In function params
function greet({ name, age = 18 }) {
  return \`\${name} is \${age}\`;
}
greet({ name: 'Bob' }); // "Bob is 18"

// Nested destructuring
const { address: { street } } = { address: { street: '123 Main St' } };

// ── SPREAD OPERATOR ──
// Arrays
const arr1 = [1, 2, 3];
const arr2 = [4, 5, 6];
const combined = [...arr1, ...arr2];    // [1,2,3,4,5,6]
const copy = [...arr1];                 // shallow copy

// Objects
const defaults = { theme: 'dark', lang: 'en' };
const userPrefs = { lang: 'hi', fontSize: 16 };
const config = { ...defaults, ...userPrefs }; // later keys override
// { theme: 'dark', lang: 'hi', fontSize: 16 }

// Spread as function args
Math.max(...[1, 5, 3, 2]); // instead of Math.max(1,5,3,2)

// ── REST PARAMETERS ──
function sum(...numbers) { // rest collects into array
  return numbers.reduce((total, n) => total + n, 0);
}
sum(1, 2, 3, 4, 5); // 15

function first(a, b, ...rest) {
  console.log(a, b, rest); // 1, 2, [3,4,5]
}
first(1, 2, 3, 4, 5);

// ── OPTIONAL CHAINING (?.) ──
const data = { user: { profile: { name: 'John' } } };

// Without optional chaining — throws if user is null
const name1 = data.user && data.user.profile && data.user.profile.name;

// With optional chaining — returns undefined if any part is null
const name2 = data?.user?.profile?.name; // 'John'
const missing = data?.order?.id;          // undefined (no error)

// Works with method calls and arrays too
const len = str?.length;
const item = arr?.[0];
obj?.method?.();

// ── NULLISH COALESCING (??) ──
const count = 0;
console.log(count || 'default');  // 'default' ❌ (0 is falsy)
console.log(count ?? 'default');  // 0 ✅ (only null/undefined triggers)

const settings = { volume: 0, name: '' };
settings.volume ?? 50; // 0 (not null/undefined → keep it)
settings.name ?? 'unnamed'; // '' (not null/undefined → keep it)`,
        interview_questions: `Q1: What's the difference between spread and rest?
A: Same syntax (...) but opposite purposes. Spread expands an iterable into individual elements. Rest collects multiple elements into an array. Context determines which it is.

Q2: Is object spread a deep copy or shallow copy?
A: Shallow copy — nested objects are still references. { ...obj } copies top-level properties but nested objects are shared.

Q3: What's the difference between || and ???
A: || returns right side for any falsy value (0, '', false, null, undefined). ?? only returns right side for null or undefined. Use ?? when 0 and empty string are valid values.

Q4: What does optional chaining return if a property doesn't exist?
A: undefined — no error thrown. Useful for safely accessing deeply nested properties that might not exist.`,
        common_mistakes: `• Thinking spread creates a deep copy (it's shallow)
• Using || instead of ?? when 0 or "" are valid values
• Forgetting rest parameter must be last
• Not knowing you can destructure function parameters directly
• Trying to use optional chaining on the left side of assignment`,
      },

      // ═══════════════════════════════════════════════════════════
      // ARRAY & OBJECT METHODS
      // ═══════════════════════════════════════════════════════════
      {
        topic: 'js-methods',
        title: 'Array Methods — map, filter, reduce and More',
        slug: 'array-methods',
        difficulty: 'Easy',
        order_index: 1,
        description: 'Master functional array methods. These replace for-loops and are used constantly in React and modern JS.',
        theory: `FUNCTIONAL ARRAY METHODS:
All take a callback. None modify the original array (immutable).

map(fn) — transform each element, same length array
filter(fn) — keep elements where fn returns true
reduce(fn, initial) — accumulate into single value
find(fn) — return FIRST element where fn returns true (or undefined)
findIndex(fn) — return index of first match (or -1)
some(fn) — true if ANY element passes fn
every(fn) — true if ALL elements pass fn
forEach(fn) — like map but no return value (side effects only)
flat(depth) — flatten nested arrays
flatMap(fn) — map then flat (1 level)

SORTING:
sort() mutates original! sort with comparator for numbers.
[3,1,2].sort() — "1","2","3" (alphabetical!) 
[3,1,2].sort((a,b) => a-b) — [1,2,3] (numeric ascending)
[3,1,2].sort((a,b) => b-a) — [3,2,1] (numeric descending)

SEARCHING:
includes() — boolean check
indexOf() — returns index or -1
find() — returns element or undefined

MUTATING METHODS (use with care):
push/pop — add/remove from end
shift/unshift — add/remove from start
splice — remove/replace/insert at position
reverse — reverses in place`,
        code_example: `const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const users = [
  { id: 1, name: 'Alice', age: 25, active: true },
  { id: 2, name: 'Bob', age: 17, active: false },
  { id: 3, name: 'Carol', age: 30, active: true },
];

// ── MAP — transform ──
const doubled = numbers.map(n => n * 2);
// [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]

const userNames = users.map(u => u.name);
// ['Alice', 'Bob', 'Carol']

// ── FILTER — select ──
const evens = numbers.filter(n => n % 2 === 0);
// [2, 4, 6, 8, 10]

const activeAdults = users.filter(u => u.active && u.age >= 18);
// [Alice, Carol]

// ── REDUCE — accumulate ──
const sum = numbers.reduce((acc, n) => acc + n, 0); // 55
const max = numbers.reduce((max, n) => n > max ? n : max, -Infinity); // 10

// Group by property
const grouped = users.reduce((acc, user) => {
  const key = user.active ? 'active' : 'inactive';
  acc[key] = acc[key] || [];
  acc[key].push(user);
  return acc;
}, {});
// { active: [Alice, Carol], inactive: [Bob] }

// Count occurrences
const fruits = ['apple', 'banana', 'apple', 'cherry', 'banana', 'apple'];
const count = fruits.reduce((acc, fruit) => {
  acc[fruit] = (acc[fruit] || 0) + 1;
  return acc;
}, {});
// { apple: 3, banana: 2, cherry: 1 }

// ── CHAINING ──
const result = users
  .filter(u => u.active)           // only active
  .filter(u => u.age >= 18)        // only adults
  .map(u => ({ ...u, role: 'member' })) // add role
  .sort((a, b) => a.name.localeCompare(b.name)); // sort by name

// ── FIND vs FILTER ──
const alice = users.find(u => u.name === 'Alice');  // returns user object
const aliceIdx = users.findIndex(u => u.name === 'Alice'); // returns 0
const allAlices = users.filter(u => u.name === 'Alice');   // returns array

// ── SOME vs EVERY ──
const hasMinor = users.some(u => u.age < 18);    // true (Bob is 17)
const allAdults = users.every(u => u.age >= 18);  // false

// ── FLAT and FLATMAP ──
const nested = [[1, 2], [3, 4], [5]];
nested.flat(); // [1, 2, 3, 4, 5]

const sentences = ['Hello World', 'Foo Bar'];
sentences.flatMap(s => s.split(' ')); // ['Hello', 'World', 'Foo', 'Bar']

// ── SORTING GOTCHA ──
[10, 9, 2, 21].sort();             // [10, 2, 21, 9] ❌ (alphabetical!)
[10, 9, 2, 21].sort((a, b) => a - b); // [2, 9, 10, 21] ✅

// ── IMMUTABLE PATTERNS ──
// Instead of push (mutates)
const newArr = [...oldArr, newItem];

// Instead of splice (mutates)
const removed = arr.filter((_, i) => i !== indexToRemove);

// Update item at index
const updated = arr.map((item, i) => i === targetIdx ? newItem : item);`,
        interview_questions: `Q1: What's the difference between map and forEach?
A: map returns a new array with transformed elements. forEach returns undefined and is used only for side effects. Always use map when you need the resulting array.

Q2: How does reduce work?
A: Takes a callback(accumulator, currentValue) and an initial value. Each call returns the new accumulator. When array is done, the final accumulator is the result.

Q3: Why does [1,10,2].sort() give wrong order?
A: sort() converts elements to strings by default. "10" comes before "2" alphabetically. Always use sort((a,b) => a-b) for numbers.

Q4: What's the difference between find and filter?
A: find returns the FIRST matching element (or undefined). filter returns ALL matching elements as an array.

Q5: How do you flatten a deeply nested array?
A: arr.flat(Infinity) — passing Infinity flattens all levels.`,
        common_mistakes: `• Using forEach when you need the result (use map)
• Forgetting sort() is alphabetical by default for numbers
• Mutating arrays with push/splice instead of map/filter
• Forgetting reduce needs an initial value (crashes on empty array without it)
• Not knowing find vs filter distinction`,
      },

      // ═══════════════════════════════════════════════════════════
      // REACT FUNDAMENTALS
      // ═══════════════════════════════════════════════════════════
      {
        topic: 'react-fundamentals',
        title: 'Virtual DOM and Reconciliation',
        slug: 'virtual-dom-reconciliation',
        difficulty: 'Medium',
        order_index: 1,
        description: 'How React updates the DOM efficiently. Understanding this explains why keys matter, when components re-render, and how to optimize performance.',
        theory: `THE REAL DOM PROBLEM:
Direct DOM manipulation is slow — every change triggers layout, paint, composite.
If you re-render everything on every state change, the UI would crawl.

VIRTUAL DOM:
React maintains a lightweight JavaScript object tree (vDOM) that mirrors the real DOM.
When state changes, React creates a NEW vDOM tree.
Then DIFFS the new vDOM against the previous vDOM (reconciliation).
Only updates the ACTUAL DOM for nodes that changed (patching).

RECONCILIATION ALGORITHM (Fiber):
1. When state/props change → re-render → new vDOM tree
2. Diff old vDOM vs new vDOM (O(n) with heuristics)
3. Create list of changes (mutations)
4. Commit changes to real DOM in batch

HEURISTICS (assumptions that make it O(n) instead of O(n³)):
1. Elements of DIFFERENT types produce different trees
   → React tears down the old tree and builds new one
2. Keys hint which children are stable across renders
   → Without keys: React can't know which list item changed

WHY KEYS MATTER:
Without key: React compares by position (index).
Moving item from position 0 to 1 = "everything changed" → full re-render.
With key: React tracks by identity.
Same key at different position = just move it.

WHY NOT USE INDEX AS KEY:
If list can reorder/add/remove items, index shifts.
React sees key=0 at different position, thinks it changed.
Use stable unique IDs from your data.

FIBER ARCHITECTURE:
React 16+ uses Fiber — incremental rendering.
Can pause, resume, prioritize work.
Enables concurrent mode, Suspense, transitions.`,
        code_example: `// ── WHY KEYS MATTER ──

// ❌ Bad — using index as key (causes bugs on reorder/delete)
const listBad = items.map((item, index) => (
  <li key={index}>{item.name}</li>
));

// ✅ Good — use stable unique ID
const listGood = items.map(item => (
  <li key={item.id}>{item.name}</li>
));

// ── RECONCILIATION IN ACTION ──
// React compares these two trees:

// Before state change:
// <div>
//   <p>Hello</p>
//   <span>World</span>
// </div>

// After state change:
// <div>
//   <p>Hello</p>
//   <span>React</span>  ← only this changed
// </div>

// React only updates the span's text node in real DOM.

// ── DIFFERENT TYPE = FULL REMOUNT ──
// Before:
// <div><Counter /></div>

// After: (type changed from div to span)
// <span><Counter /></span>

// React destroys Counter, creates new one — state is lost!
// This is why changing wrapper element type resets component state.

// ── UNDERSTANDING RE-RENDERS ──
function Parent() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <button onClick={() => setCount(c => c + 1)}>Click</button>
      <Child /> {/* Re-renders every time Parent renders! */}
    </div>
  );
}

// Fix with React.memo
const Child = React.memo(function Child() {
  console.log('Child rendered');
  return <div>I don't change</div>;
});
// Now Child only re-renders if its props change

// ── BATCH UPDATES ──
// React 18 batches ALL state updates (even in setTimeout!)
function handler() {
  setA(1);
  setB(2);
  setC(3);
  // Only ONE re-render, not three
}

// Force individual renders if needed (rare)
import { flushSync } from 'react-dom';
flushSync(() => setA(1)); // render immediately
flushSync(() => setB(2)); // render immediately`,
        interview_questions: `Q1: What is the Virtual DOM?
A: A lightweight JavaScript object representation of the real DOM. React creates a new vDOM on each render, diffs it against the previous one (reconciliation), and only updates the real DOM nodes that actually changed.

Q2: Why should you not use array index as key?
A: If items are reordered, added, or deleted, indices shift. React uses keys to match elements across renders. Wrong keys cause React to unmount/remount components unnecessarily or produce incorrect UI.

Q3: When does a React component re-render?
A: 1) Its own state changes. 2) Its parent re-renders (unless wrapped in React.memo). 3) Context it consumes changes. 4) Props change.

Q4: What is reconciliation?
A: The algorithm React uses to diff old and new virtual DOM trees to determine the minimal set of DOM operations needed. React 16+ uses Fiber for incremental/pausable reconciliation.`,
        common_mistakes: `• Using array index as key in lists that can change
• Not understanding that parent re-render = child re-render
• Thinking vDOM means React never touches real DOM (it does — just minimally)
• Not knowing that different element types cause full unmount (state loss)
• Assuming state updates immediately (they're batched in React 18)`,
      },

      {
        topic: 'react-hooks',
        title: 'useState and useEffect — Deep Dive',
        slug: 'usestate-useeffect',
        difficulty: 'Medium',
        order_index: 1,
        description: 'The two most used hooks. Master state updates, closures in effects, cleanup, and the dependency array — the source of most React bugs.',
        theory: `useState:
Returns [currentValue, setter]. Setter triggers re-render.
State updates are ASYNCHRONOUS — you won't see the new value immediately after calling setter.
React batches multiple setState calls into one render (React 18+).

FUNCTIONAL UPDATES:
setCount(c => c + 1) — uses current value (safe for stale closures)
setCount(count + 1) — might use stale value if called multiple times

useEffect:
Runs AFTER every render by default.
Second arg (dependency array) controls when it runs:
- No array: run after EVERY render
- [] (empty): run ONCE after mount
- [a, b]: run after mount + whenever a or b changes

CLEANUP:
Return a function from useEffect to clean up.
Runs before the next effect OR when component unmounts.
Critical for: subscriptions, timers, event listeners.

STALE CLOSURES:
useEffect captures variables from render.
If dependency array is missing a variable, effect sees old value.
This is the #1 source of useEffect bugs.

RULES OF HOOKS:
1. Only call hooks at TOP LEVEL (not in conditionals/loops)
2. Only call hooks in React functions (components or custom hooks)`,
        code_example: `// ── useState BASICS ──
const [count, setCount] = useState(0);
const [user, setUser] = useState(null);
const [items, setItems] = useState([]);

// State update is ASYNC — this logs old value!
setCount(count + 1);
console.log(count); // still old value!

// Multiple calls in same event = batched into ONE render
setCount(c => c + 1);
setCount(c => c + 1);
// count increments by 2 correctly (functional update)

// Updating objects — spread to keep other fields
setUser(prev => ({ ...prev, name: 'Alice' }));

// Updating arrays — immutable patterns
setItems(prev => [...prev, newItem]);               // add
setItems(prev => prev.filter(i => i.id !== id));   // remove
setItems(prev => prev.map(i => i.id === id ? {...i, done: true} : i)); // update

// ── useEffect PATTERNS ──

// 1. Run once on mount (like componentDidMount)
useEffect(() => {
  fetchData();
}, []);

// 2. Run on every render (no dependency array)
useEffect(() => {
  document.title = \`Count: \${count}\`;
}); // careful — can cause infinite loops

// 3. Run when specific values change
useEffect(() => {
  fetchUser(userId);
}, [userId]); // re-fetch when userId changes

// 4. Cleanup — critical for subscriptions/timers
useEffect(() => {
  const subscription = data.subscribe(handleUpdate);
  
  return () => {
    subscription.unsubscribe(); // cleanup on unmount or before next effect
  };
}, [data]);

// 5. Event listener cleanup
useEffect(() => {
  const handleResize = () => setWindowWidth(window.innerWidth);
  window.addEventListener('resize', handleResize);
  
  return () => window.removeEventListener('resize', handleResize);
}, []); // no cleanup = memory leak!

// ── STALE CLOSURE BUG ──
function Timer() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count); // ❌ always 0! stale closure
      setCount(count + 1); // ❌ always sets to 1!
    }, 1000);
    
    return () => clearInterval(id);
  }, []); // empty deps — captures count=0 forever
  
  // Fix: use functional update
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1); // ✅ always uses current value
    }, 1000);
    
    return () => clearInterval(id);
  }, []); // OK now because we don't use count in the effect
}

// ── FETCHING DATA PATTERN ──
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    let cancelled = false; // prevent state update on unmounted component
    
    setLoading(true);
    setError(null);
    
    fetchUser(userId)
      .then(data => {
        if (!cancelled) setUser(data);
      })
      .catch(err => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    
    return () => { cancelled = true; }; // cleanup — cancel on unmount
  }, [userId]);
  
  if (loading) return <Spinner />;
  if (error) return <Error message={error} />;
  return <div>{user?.name}</div>;
}`,
        interview_questions: `Q1: Why is setState asynchronous?
A: React batches state updates for performance. Multiple setState calls in an event handler result in one re-render, not multiple. You can use functional updates (setState(prev => ...)) to always work with current state.

Q2: What happens if you forget to add a dependency to useEffect?
A: Stale closure — the effect captures the old value of that variable and never sees updates. React's ESLint plugin (exhaustive-deps) warns about this.

Q3: What is the cleanup function in useEffect?
A: The function returned from useEffect. It runs before the component unmounts OR before the next time the effect runs. Critical for clearing timers, removing event listeners, cancelling subscriptions.

Q4: What's the difference between useEffect with [] vs no deps?
A: [] runs once after mount. No array runs after EVERY render. Both can cause infinite loops if you update state inside without being careful.`,
        common_mistakes: `• Reading state immediately after setState (it's stale — React hasn't re-rendered yet)
• Missing cleanup for timers/subscriptions (memory leaks)
• Stale closure in useEffect (using variable not in deps array)
• Putting objects/arrays in deps array (new reference every render = infinite loop)
• Forgetting that effects run after every render when no deps array`,
      },

      {
        topic: 'react-hooks',
        title: 'useCallback, useMemo, React.memo — Performance Hooks',
        slug: 'usecallback-usememo',
        difficulty: 'Hard',
        order_index: 2,
        description: 'When and how to use React\'s memoization hooks. More importantly — when NOT to use them and why premature optimization hurts.',
        theory: `PROBLEM: On every render, JS creates new function/object references.
React.memo compares props by reference, so new reference = re-render even if same value.

useCallback(fn, deps):
Returns MEMOIZED function reference.
Same function reference across renders (unless deps change).
Use when: passing callbacks to memoized children, as useEffect dependency.

useMemo(fn, deps):
Returns MEMOIZED VALUE.
Recomputes only when deps change.
Use when: expensive computation that shouldn't run on every render.

React.memo(Component):
HOC that memoizes component.
Only re-renders if props change (shallow comparison).
Use when: component renders often with same props.

WHEN TO USE:
✅ useCallback: function passed to memoized child component
✅ useMemo: expensive computation (sorting huge array, complex calc)
✅ React.memo: pure component receiving same props frequently

WHEN NOT TO USE (over-optimization):
❌ Memoizing everything by default
❌ useMemo for simple calculations (cost of memoization > benefit)
❌ React.memo when component almost always re-renders with different props

RULE: Profile first, optimize second.
Most apps don't need manual memoization.
React is fast enough for most cases.`,
        code_example: `// ── WITHOUT MEMOIZATION (causes unnecessary re-renders) ──
function Parent() {
  const [count, setCount] = useState(0);
  
  // New function created on EVERY render
  const handleClick = () => console.log('clicked');
  
  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>+</button>
      <ExpensiveChild onClickHandler={handleClick} />
    </>
  );
}

// Even with React.memo, re-renders because handleClick is new reference
const ExpensiveChild = React.memo(({ onClickHandler }) => {
  console.log('ExpensiveChild rendered'); // renders every time!
  return <button onClick={onClickHandler}>Click</button>;
});

// ── WITH useCallback ──
function ParentOptimized() {
  const [count, setCount] = useState(0);
  
  // Same function reference (unless deps change)
  const handleClick = useCallback(() => {
    console.log('clicked');
  }, []); // no deps — never changes
  
  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>+</button>
      <ExpensiveChild onClickHandler={handleClick} />
    </>
  );
}
// Now ExpensiveChild only renders when handleClick changes

// ── useMemo for expensive computation ──
function ProductList({ products, sortBy, filterTerm }) {
  // Without useMemo — recomputes on EVERY render
  // const sorted = expensiveSort(products, sortBy).filter(...)
  
  // With useMemo — only recomputes when deps change
  const processedProducts = useMemo(() => {
    console.log('Computing...');
    return products
      .filter(p => p.name.includes(filterTerm))
      .sort((a, b) => a[sortBy] > b[sortBy] ? 1 : -1);
  }, [products, sortBy, filterTerm]);
  
  return processedProducts.map(p => <Product key={p.id} {...p} />);
}

// ── COMMON MISTAKE: Object in deps = infinite loop ──
// ❌ This re-runs every render
useEffect(() => {
  fetchData(options);
}, [options]); // options = {} = new object every render!

// ✅ Fix: memoize the options
const memoOptions = useMemo(() => ({ page, limit }), [page, limit]);
useEffect(() => {
  fetchData(memoOptions);
}, [memoOptions]);

// Or just use primitive values as deps
useEffect(() => {
  fetchData({ page, limit });
}, [page, limit]); // primitives compare by value ✅

// ── WHEN NOT TO MEMO ──
// These are overkill:
const double = useMemo(() => count * 2, [count]); // too simple, no benefit
const onClick = useCallback(() => setCount(c => c + 1), []); // if child isn't memoized`,
        interview_questions: `Q1: What is the difference between useCallback and useMemo?
A: useCallback memoizes a function (returns same function reference). useMemo memoizes a value (returns result of calling a function). useCallback(fn, deps) === useMemo(() => fn, deps).

Q2: Why would React.memo not prevent re-renders?
A: If props contain functions or objects, they get new references on every render. React.memo does shallow comparison, so new reference = re-render. Need useCallback/useMemo for those props.

Q3: When should you NOT use useCallback?
A: When the child component isn't wrapped in React.memo (no benefit). When the computation is trivial. When dependencies change so often that memoization has no effect. Profile first!

Q4: What's wrong with [] as objects in useEffect deps?
A: Objects are compared by reference. {} === {} is false. So the dependency "changes" every render → effect runs every render. Use primitives or memoize the object.`,
        common_mistakes: `• Adding useCallback/useMemo everywhere without profiling (premature optimization)
• Using React.memo without memoizing function props (no benefit)
• Putting objects/arrays in useEffect deps without memoizing them
• Forgetting that useMemo/useCallback still run on first render
• Using useMemo for side effects (use useEffect instead)`,
      },

      {
        topic: 'react-hooks',
        title: 'Custom Hooks — Building Reusable Logic',
        slug: 'custom-hooks',
        difficulty: 'Medium',
        order_index: 3,
        description: 'Extract and reuse stateful logic between components without HOCs or render props. Custom hooks are the modern React pattern.',
        theory: `CUSTOM HOOKS:
Functions that start with "use" and can call other hooks.
Encapsulate reusable stateful logic.
Each call creates independent state (not shared).

WHY CUSTOM HOOKS:
Before hooks: share logic via HOCs (verbose) or render props (nested).
With custom hooks: extract to a function, use anywhere. Clean and composable.

WHAT TO PUT IN CUSTOM HOOKS:
- Fetching data with loading/error states
- Form management
- Local storage sync
- Window size / scroll position
- Debounced values
- Interval/timer management
- WebSocket connection
- Media query matching

RULES (same as built-in hooks):
1. Start with "use"
2. Only call at top level
3. Only call in React functions`,
        code_example: `// ── useFetch — data fetching hook ──
function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    let cancelled = false;
    
    setLoading(true);
    setError(null);
    
    fetch(url)
      .then(res => res.json())
      .then(data => { if (!cancelled) { setData(data); setLoading(false); } })
      .catch(err => { if (!cancelled) { setError(err.message); setLoading(false); } });
    
    return () => { cancelled = true; };
  }, [url]);
  
  return { data, loading, error };
}

// Usage
function UserProfile({ userId }) {
  const { data: user, loading, error } = useFetch(\`/api/users/\${userId}\`);
  
  if (loading) return <Spinner />;
  if (error) return <Error msg={error} />;
  return <div>{user.name}</div>;
}

// ── useLocalStorage ──
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch { return initialValue; }
  });
  
  const setStoredValue = useCallback((newValue) => {
    try {
      setValue(newValue);
      localStorage.setItem(key, JSON.stringify(newValue));
    } catch (err) { console.error(err); }
  }, [key]);
  
  return [value, setStoredValue];
}

// Usage
const [theme, setTheme] = useLocalStorage('theme', 'dark');

// ── useDebounce ──
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  
  return debouncedValue;
}

// Usage — search that doesn't fire on every keystroke
function Search() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 500);
  
  useEffect(() => {
    if (debouncedQuery) fetchResults(debouncedQuery);
  }, [debouncedQuery]);
  
  return <input value={query} onChange={e => setQuery(e.target.value)} />;
}

// ── useWindowSize ──
function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  
  useEffect(() => {
    const handler = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);
  
  return size;
}

// ── useToggle ──
function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = useCallback(() => setValue(v => !v), []);
  const setTrue = useCallback(() => setValue(true), []);
  const setFalse = useCallback(() => setValue(false), []);
  return [value, toggle, setTrue, setFalse];
}

const [isOpen, toggleOpen, open, close] = useToggle();`,
        interview_questions: `Q1: What is a custom hook?
A: A JavaScript function starting with "use" that can call other React hooks. It lets you extract and reuse stateful logic between components. Each component that uses it gets its own independent state.

Q2: How do custom hooks differ from HOCs?
A: Custom hooks are simpler — just a function. HOCs wrap components and can cause "wrapper hell". Custom hooks compose better, are easier to test, and have cleaner TypeScript types.

Q3: Do components that use the same custom hook share state?
A: No — each component call creates completely independent state. The hook logic is shared, not the state itself.

Q4: What naming convention must custom hooks follow?
A: Must start with "use". This allows React and lint tools to enforce the rules of hooks (only call at top level, only in React functions).`,
        common_mistakes: `• Not starting the function name with "use" (React won't treat it as a hook)
• Sharing state between components when using same hook (each call is independent)
• Returning too much from a hook (keep API minimal and clear)
• Not cleaning up in the hook (leaks owned by the hook, hard to trace)
• Making hooks too generic trying to cover every case`,
      },

      {
        topic: 'react-state',
        title: 'Context API and useReducer — State Management',
        slug: 'context-api-usereducer',
        difficulty: 'Medium',
        order_index: 1,
        description: 'Avoid prop drilling with Context. Manage complex state with useReducer. Together they replace Redux for most apps.',
        theory: `PROP DRILLING:
Passing props through many component levels to reach a deeply nested component.
Makes intermediate components aware of data they don't use.

CONTEXT API:
React's built-in way to share state globally without prop drilling.
Provider wraps tree, Consumer (or useContext hook) reads the value.

WHEN TO USE CONTEXT:
✅ Theme (dark/light mode)
✅ Current user / auth state
✅ Language / locale
✅ Cart items
❌ Rapidly changing state (every context change = all consumers re-render)
❌ State that's only used in one part of the tree (just use component state or lift it)

useReducer:
Like useState but for complex state logic.
State transitions via actions (like Redux but local).
dispatch(action) → reducer(state, action) → new state.

WHEN TO USE useReducer:
✅ Multiple state values that update together
✅ Next state depends on previous
✅ Complex transitions with many action types
✅ Makes state changes predictable and testable

CONTEXT + useReducer = Local Redux:
Combine them: useReducer provides state and dispatch,
Context distributes them to the tree.`,
        code_example: `// ── CONTEXT + useReducer — Auth Example ──

// 1. Define types and reducer
const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, loading: true };
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload, isAuthenticated: true, loading: false };
    case 'LOGIN_FAILURE':
      return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':
      return { ...initialState };
    default:
      return state;
  }
}

// 2. Create context
const AuthContext = createContext(null);

// 3. Provider component
function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);
  
  const login = useCallback(async (credentials) => {
    dispatch({ type: 'LOGIN_START' });
    try {
      const user = await authService.login(credentials);
      dispatch({ type: 'LOGIN_SUCCESS', payload: user });
    } catch (err) {
      dispatch({ type: 'LOGIN_FAILURE', payload: err.message });
    }
  }, []);
  
  const logout = useCallback(() => {
    authService.logout();
    dispatch({ type: 'LOGOUT' });
  }, []);
  
  // Memoize value to prevent unnecessary re-renders
  const value = useMemo(() => ({
    ...state,
    login,
    logout,
  }), [state, login, logout]);
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// 4. Custom hook for consuming
function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

// 5. Usage anywhere in the tree
function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  
  return (
    <header>
      {isAuthenticated ? (
        <>
          <span>Hello, {user.name}</span>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <a href="/login">Login</a>
      )}
    </header>
  );
}

// ── PERFORMANCE OPTIMIZATION for Context ──
// Problem: ALL consumers re-render when context changes
// Solution: Split context into separate providers

// Instead of one big context:
const AppContext = createContext({ user, theme, cart }); // ❌

// Split by update frequency:
const UserContext = createContext(null);   // rarely changes
const ThemeContext = createContext(null);  // user action
const CartContext = createContext(null);   // frequently changes

// Components only re-render when THEIR context changes`,
        interview_questions: `Q1: What is prop drilling and how does Context solve it?
A: Prop drilling is passing props through many component layers just to reach a deeply nested component. Context creates a "global" store that any component in the tree can consume directly with useContext, skipping intermediate layers.

Q2: When should you use useReducer over useState?
A: When state has multiple sub-values, when next state depends on previous state in complex ways, or when there are many types of state transitions. useReducer makes logic predictable and testable.

Q3: What's the performance problem with Context?
A: Every time context value changes, ALL consumers re-render. If you put frequently changing state (like a timer) in context, the whole tree re-renders constantly. Solution: split contexts or use external state management.

Q4: Context + useReducer vs Redux — what's the difference?
A: They're similar in concept. Redux adds middleware, devtools, and is optimized for large apps. Context+useReducer is simpler, built-in, no extra library. Use Context for most apps; Redux when you need its ecosystem.`,
        common_mistakes: `• Putting all state in one context (causes unnecessary re-renders everywhere)
• Forgetting to memoize context value (new object = all consumers re-render)
• Not splitting contexts by update frequency
• Creating context outside component then using hooks inside (violates hook rules)
• Using context for state that's only needed locally`,
      },

      {
        topic: 'react-performance',
        title: 'React Performance — Code Splitting and Lazy Loading',
        slug: 'react-code-splitting',
        difficulty: 'Medium',
        order_index: 1,
        description: 'Reduce initial bundle size with dynamic imports, React.lazy, and Suspense. Critical for production performance.',
        theory: `THE PROBLEM:
Default: Everything in one JS bundle.
Large bundle = slow initial load = bad user experience.
Users download code for pages they might never visit.

CODE SPLITTING:
Split bundle into smaller chunks.
Load chunks on demand (when user navigates to that page).
Result: faster initial load, downloads only what's needed.

DYNAMIC IMPORTS:
import() is async — returns a Promise.
Webpack/Vite sees it and creates a separate chunk.
import('./HeavyComponent') → downloads HeavyComponent.js only when needed.

React.lazy:
Wrapper for dynamic imports in React.
Must be used with Suspense (for loading state).
Only works with DEFAULT exports.

Suspense:
Shows fallback UI while lazy component is loading.
Can wrap multiple lazy components.
Works with concurrent mode for smooth transitions.

WHAT TO LAZY LOAD:
✅ Route-based splitting (each page = separate chunk)
✅ Heavy libraries used on specific pages
✅ Modal dialogs (only load when opened)
✅ Charts, maps, rich text editors
❌ Small components (overhead not worth it)
❌ Components above the fold (user sees them immediately)`,
        code_example: `// ── ROUTE-BASED CODE SPLITTING ──
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Instead of: import Dashboard from './Dashboard'; (eager)
const Dashboard = lazy(() => import('./Dashboard'));
const Profile = lazy(() => import('./Profile'));
const Settings = lazy(() => import('./Settings'));
const AdminPanel = lazy(() => import('./AdminPanel'));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="loading">Loading...</div>}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

// ── COMPONENT-LEVEL LAZY LOADING ──
const HeavyChart = lazy(() => import('./HeavyChart'));
const RichTextEditor = lazy(() => import('./RichTextEditor'));

function Dashboard() {
  const [showChart, setShowChart] = useState(false);
  
  return (
    <div>
      <h1>Dashboard</h1>
      <button onClick={() => setShowChart(true)}>Show Chart</button>
      
      {showChart && (
        <Suspense fallback={<ChartSkeleton />}>
          <HeavyChart data={data} />
        </Suspense>
      )}
    </div>
  );
}

// ── PRELOADING for better UX ──
// Start loading on hover (before user clicks)
const Profile = lazy(() => import('./Profile'));

function NavLink() {
  const preload = () => {
    // Preload when user hovers over the link
    import('./Profile');
  };
  
  return (
    <Link to="/profile" onMouseEnter={preload}>
      Profile
    </Link>
  );
}

// ── MEASURING BUNDLE SIZE ──
// In create-react-app:
// npm run build — shows chunk sizes
// Use source-map-explorer or webpack-bundle-analyzer`,
        interview_questions: `Q1: What is code splitting and why does it matter?
A: Splitting your JS bundle into smaller chunks that load on demand instead of upfront. Reduces initial load time — users only download code for the current page/feature, not the entire app.

Q2: How does React.lazy work?
A: React.lazy takes a function that calls dynamic import() which returns a Promise. When the component is first rendered, it loads the chunk. Must be wrapped in Suspense to handle the loading state.

Q3: What is the fallback prop in Suspense?
A: UI shown while the lazy component is loading. Can be any React element — a spinner, skeleton, or simple text. Shows until the chunk finishes downloading and the component renders.

Q4: What are the limitations of React.lazy?
A: Only works with default exports. Doesn't support server-side rendering (use Next.js dynamic() instead). No built-in error handling (need Error Boundary for failed chunk loads).`,
        common_mistakes: `• Not adding error boundary around lazy components (chunk load failure = blank screen)
• Lazy loading components that are always visible (no benefit, extra overhead)
• Not implementing loading skeletons (jarring layout shifts)
• Over-splitting into too many tiny chunks (too many network requests)
• Using React.lazy with named exports (must use default export)`,
      },
    ];

    // Insert all concepts
    for (const c of concepts) {
      const topicId = topicIds[c.topic];
      if (!topicId) { console.log(`⚠️ Topic not found: ${c.topic}`); continue; }

      await client.query(
        `INSERT INTO js_concepts
         (topic_id, title, slug, difficulty, order_index, description, theory, code_example, common_mistakes, interview_questions)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [topicId, c.title, c.slug, c.difficulty, c.order_index,
         c.description, c.theory, c.code_example, c.common_mistakes, c.interview_questions]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ JS/React seed completed — ${concepts.length} concepts across ${Object.keys(topicIds).length} topics`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

seed();
