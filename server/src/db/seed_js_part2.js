const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const topicRes = await client.query(`SELECT id, slug FROM js_topics`);
    const topicIds = {};
    topicRes.rows.forEach(t => { topicIds[t.slug] = t.id; });

    const concepts = [

      // ═══ JS ES6+ (MORE) ═══════════════════════════════════════
      {
        topic: 'js-es6',
        title: 'Template Literals, Tagged Templates, and String Methods',
        slug: 'template-literals',
        difficulty: 'Easy',
        order_index: 2,
        description: 'Template literals, tagged templates for DSLs, and all the modern string methods you need.',
        theory: `TEMPLATE LITERALS (backticks):
Multi-line strings without \\n
Embedded expressions with \${expression}
Can contain any JS expression: ternary, function call, arithmetic

TAGGED TEMPLATES:
A function called before template literal is processed.
tag\`string \${expr} string\` → tag(strings, ...values)
Used for: SQL injection prevention, i18n, styled-components, GraphQL

USEFUL STRING METHODS:
includes(str) — does it contain this substring? (boolean)
startsWith(str) — starts with? (boolean)
endsWith(str) — ends with? (boolean)
padStart(len, char) — pad left to length
padEnd(len, char) — pad right to length
repeat(n) — repeat n times
trim() / trimStart() / trimEnd() — remove whitespace
replaceAll(old, new) — replace all occurrences (not just first like replace)
at(index) — access by index, supports negative (-1 = last)
String.fromCharCode(n) / charCodeAt(n) — character ↔ code`,

        code_example: `// ── TEMPLATE LITERALS ──
const name = 'Alice';
const age = 25;

// Multi-line (no \\n needed)
const bio = \`
  Name: \${name}
  Age: \${age}
  Born: \${new Date().getFullYear() - age}
\`;

// Any expression works
console.log(\`\${2 + 2}\`);                    // "4"
console.log(\`\${age >= 18 ? 'adult' : 'minor'}\`); // "adult"
console.log(\`\${[1,2,3].map(n => n * 2)}\`);  // "2,4,6"

// ── TAGGED TEMPLATES ──
// Tag receives (strings, ...values)
function highlight(strings, ...values) {
  return strings.reduce((result, str, i) => {
    return result + str + (values[i] ? \`<mark>\${values[i]}</mark>\` : '');
  }, '');
}

const product = 'React';
const price = 0;
console.log(highlight\`Learn \${product} for \${price} rupees!\`);
// "Learn <mark>React</mark> for <mark>0</mark> rupees!"

// Real use: SQL tagged template (prevents injection)
function sql(strings, ...values) {
  const query = strings.reduce((q, str, i) => q + str + (i < values.length ? \`$\${i+1}\` : ''), '');
  return { query, values };
}
const userId = 42;
const { query, values } = sql\`SELECT * FROM users WHERE id = \${userId}\`;
// { query: "SELECT * FROM users WHERE id = $1", values: [42] }

// Styled-components uses tagged templates!
// const Button = styled.button\`color: \${props => props.primary ? 'blue' : 'gray'};\`;

// ── MODERN STRING METHODS ──
const str = 'Hello, World!';

str.includes('World');      // true
str.startsWith('Hello');    // true
str.endsWith('!');          // true
str.at(-1);                 // '!' (last char)
str.at(0);                  // 'H'

'5'.padStart(3, '0');       // '005' (useful for time: 9 → '09')
'hi'.padEnd(5, '.');        // 'hi...'

'ha'.repeat(3);             // 'hahaha'
'  hello  '.trim();         // 'hello'
'  hello  '.trimStart();    // 'hello  '
'a-b-a-b'.replaceAll('a', 'x'); // 'x-b-x-b'

// Number formatting with padStart
const hours = 9, mins = 5;
const time = \`\${String(hours).padStart(2,'0')}:\${String(mins).padStart(2,'0')}\`;
// '09:05'`,

        interview_questions: `Q1: What are tagged templates used for?
A: Functions applied to template literals before they're evaluated. Receive (strings_array, ...interpolated_values). Used in: styled-components (CSS-in-JS), GraphQL (gql tag), SQL query builders (prevent injection), i18n.

Q2: How is template literal different from string concatenation?
A: Template literals support multi-line without \\n, embed any JS expression with \${}, and enable tagged templates. Cleaner and more powerful than + concatenation.

Q3: What does str.at(-1) return?
A: The last character. at() supports negative indices: -1 is last, -2 is second-to-last. Regular bracket notation [str.length-1] was the old way.`,

        common_mistakes: `• Using replaceAll without knowing replace() only replaces FIRST match
• Not knowing padStart (commonly needed for time/date formatting)
• Forgetting tagged templates — asked in senior interviews
• Using String concatenation + instead of template literals in modern code`,
      },

      {
        topic: 'js-es6',
        title: 'Generators, Iterators, and Symbols',
        slug: 'generators-iterators-symbols',
        difficulty: 'Hard',
        order_index: 3,
        description: 'Advanced ES6 features. Generators are key to understanding async/await internals. Symbols enable unique keys and well-known behaviors.',
        theory: `ITERATORS:
Any object with a [Symbol.iterator] method returning { next() → { value, done } }.
Arrays, strings, Maps, Sets are all iterable.
for...of works on any iterable.

GENERATORS (function*):
Special functions that can pause and resume execution.
yield pauses and returns a value.
next() resumes from where it left off.
Lazy — values computed on demand (good for infinite sequences).
Async generators (async function*) used in data streaming.

KEY INSIGHT about async/await:
async/await is built ON TOP of generators and promises.
await is essentially yield for promises.
Under the hood, each await is a generator yield that resumes when promise resolves.

SYMBOLS:
Primitive type. Guaranteed unique.
Symbol('name') !== Symbol('name') — always unique even with same description.
Used as unique object keys (no collision with string keys).

WELL-KNOWN SYMBOLS:
Symbol.iterator — makes object iterable
Symbol.toPrimitive — custom type conversion
Symbol.hasInstance — customize instanceof
Symbol.asyncIterator — async iteration`,

        code_example: `// ── ITERATORS ──
// Custom iterable object
const range = {
  from: 1,
  to: 5,
  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;
    return {
      next() {
        if (current <= last) return { value: current++, done: false };
        return { value: undefined, done: true };
      }
    };
  }
};

for (const num of range) console.log(num); // 1 2 3 4 5
const arr = [...range]; // [1, 2, 3, 4, 5]

// ── GENERATORS ──
function* idGenerator() {
  let id = 1;
  while (true) { // infinite sequence — OK because lazy!
    yield id++;
  }
}

const gen = idGenerator();
gen.next(); // { value: 1, done: false }
gen.next(); // { value: 2, done: false }

// Range generator
function* range2(start, end, step = 1) {
  for (let i = start; i <= end; i += step) yield i;
}
[...range2(1, 10, 2)]; // [1, 3, 5, 7, 9]

// Fibonacci generator
function* fibonacci() {
  let [a, b] = [0, 1];
  while (true) { yield a; [a, b] = [b, a + b]; }
}
const fib = fibonacci();
Array.from({ length: 8 }, () => fib.next().value); // [0,1,1,2,3,5,8,13]

// Generator as state machine
function* trafficLight() {
  while (true) {
    yield 'green';
    yield 'yellow';
    yield 'red';
  }
}

// HOW async/await USES GENERATORS internally:
// This is essentially what the runtime does:
function runAsync(generatorFn) {
  const gen = generatorFn();
  function handle(result) {
    if (result.done) return Promise.resolve(result.value);
    return Promise.resolve(result.value).then(
      value => handle(gen.next(value)),     // resolved: continue
      err => handle(gen.throw(err))         // rejected: throw into generator
    );
  }
  return handle(gen.next());
}

// ── SYMBOLS ──
const id = Symbol('id');
const user = { name: 'Alice', [id]: 42 };
console.log(user[id]);      // 42
console.log(user.id);       // undefined (different key!)
Object.keys(user);          // ['name'] — symbols not enumerated

// Unique keys prevent library conflicts
const lib1Key = Symbol('key');
const lib2Key = Symbol('key');
lib1Key === lib2Key; // false — always unique

// Symbol.toPrimitive — custom conversion
const temperature = {
  celsius: 25,
  [Symbol.toPrimitive](hint) {
    if (hint === 'number') return this.celsius;
    if (hint === 'string') return \`\${this.celsius}°C\`;
    return this.celsius;
  }
};
+temperature;   // 25
\`\${temperature}\`; // "25°C"`,

        interview_questions: `Q1: What is a generator and when would you use one?
A: A function that can pause (yield) and resume. Use for: lazy infinite sequences, custom iterators, implementing async flow control, state machines. async/await is built on generators internally.

Q2: How is async/await related to generators?
A: async/await is syntactic sugar over generators + promises. await is essentially yield for a promise. The runtime wraps async functions in a generator runner that automatically continues execution when promises resolve.

Q3: Why use Symbol as an object key?
A: Symbols are always unique (even with same description). Perfect for library authors to add non-enumerable properties without collision. Also used to implement well-known behaviors like Symbol.iterator.`,

        common_mistakes: `• Thinking generators are like regular functions (they return a generator object, not a value)
• Not knowing that yield is lazy — the function body doesn't run until next() is called
• Confusing Symbol('x') === Symbol('x') → false (always unique!)
• Not knowing Object.keys skips Symbol keys (use Object.getOwnPropertySymbols)`,
      },

      // ═══ JS DOM ════════════════════════════════════════════════
      {
        topic: 'js-dom',
        title: 'DOM Manipulation and Event Delegation',
        slug: 'dom-events-delegation',
        difficulty: 'Medium',
        order_index: 1,
        description: 'How the DOM works, event bubbling and capturing, and why event delegation is the right pattern for dynamic content.',
        theory: `THE DOM:
Document Object Model — tree structure representing HTML.
Browser parses HTML → creates DOM tree → JS can read/modify it.
Every HTML element is a Node in the tree.

DOM QUERIES:
getElementById — fastest, single element by id
querySelector — CSS selector, first match
querySelectorAll — CSS selector, NodeList of all matches
getElementsByClassName/TagName — live HTMLCollections

ELEMENT MANIPULATION:
element.textContent — text only (safe from XSS)
element.innerHTML — HTML string (XSS risk!)
element.setAttribute / getAttribute / removeAttribute
element.classList.add/remove/toggle/contains
element.style.property — inline styles (use CSS classes instead)

DOM CREATION:
document.createElement('div') → creates element
element.appendChild / prepend / insertBefore
element.remove() — remove from DOM
element.cloneNode(deep) — copy element

EVENT SYSTEM:
addEventListener(event, handler, options)
Event propagation: CAPTURE (top down) → TARGET → BUBBLE (bottom up)
Most events bubble. Some don't: focus, blur, scroll.

event.stopPropagation() — stop bubbling
event.preventDefault() — prevent default browser behavior
event.target — element that triggered the event
event.currentTarget — element handler is attached to

EVENT DELEGATION:
Attach ONE listener to parent instead of many to children.
Catches events from current AND future children.
Critical for dynamic lists (children added after page load).
Performance: 1 listener vs 1000 listeners.`,

        code_example: `// ── DOM QUERIES ──
const btn = document.getElementById('submit');           // fastest
const nav = document.querySelector('.navbar');           // first .navbar
const items = document.querySelectorAll('.list-item');  // NodeList

// ── ELEMENT MANIPULATION ──
const div = document.createElement('div');
div.textContent = 'Hello';           // safe — text only
div.className = 'card';
div.setAttribute('data-id', '42');
document.body.appendChild(div);

// classList — much better than className manipulation
div.classList.add('active');
div.classList.remove('hidden');
div.classList.toggle('selected');    // add if absent, remove if present
div.classList.contains('active');    // true

// ── EVENT BUBBLING vs CAPTURING ──
//   <div id="outer">
//     <div id="inner">Click me</div>
//   </div>

// Bubble phase (default): inner → outer
document.getElementById('inner').addEventListener('click', () => console.log('inner'));
document.getElementById('outer').addEventListener('click', () => console.log('outer'));
// Click inner → logs: "inner", then "outer"

// Capture phase: outer → inner
document.getElementById('outer').addEventListener('click', () => console.log('outer capture'), true);
// true = capture phase — fires BEFORE bubble phase

// ── EVENT DELEGATION ──

// ❌ Bad — N listeners for N items, breaks for dynamic additions
document.querySelectorAll('.todo-item').forEach(item => {
  item.addEventListener('click', handleClick);
});
// Items added later don't have listeners!

// ✅ Good — 1 listener on parent, handles all current and future children
document.getElementById('todo-list').addEventListener('click', (event) => {
  const item = event.target.closest('.todo-item'); // find clicked item
  if (!item) return; // clicked on list, not an item

  const id = item.dataset.id;
  handleTodoClick(id);
});

// closest() traverses up the DOM tree — perfect for delegation
// <li class="todo-item" data-id="5">
//   <button class="delete-btn">Delete</button>  ← actual click target
// </li>
event.target.closest('.todo-item'); // finds the li even when button clicked

// ── EFFICIENT DOM UPDATES ──
// Bad: multiple repaints
items.forEach(item => {
  document.body.appendChild(item); // triggers reflow each time!
});

// Good: DocumentFragment — batch DOM updates
const fragment = document.createDocumentFragment();
items.forEach(item => fragment.appendChild(item)); // no reflow
document.body.appendChild(fragment); // ONE reflow

// ── CUSTOM EVENTS ──
const event = new CustomEvent('itemSelected', {
  bubbles: true,
  detail: { id: 42, name: 'Apple' }
});
element.dispatchEvent(event);

document.addEventListener('itemSelected', (e) => {
  console.log(e.detail.name); // 'Apple'
});`,

        interview_questions: `Q1: What is event delegation and why use it?
A: Attaching a single event listener to a parent element instead of many listeners on children. It works because events bubble up. Benefits: one listener handles all children (current and future), better performance with dynamic lists, less memory.

Q2: What's the difference between event.target and event.currentTarget?
A: target is the element that triggered the event (where the click actually happened). currentTarget is the element the handler is attached to. In delegation: currentTarget is the parent, target is the child that was clicked.

Q3: What's the difference between textContent and innerHTML?
A: textContent sets/gets text only — HTML tags are treated as text, safe from XSS. innerHTML parses HTML — allows inserting elements but dangerous with user input (XSS attack vector). Always use textContent for user-generated content.

Q4: What's event bubbling?
A: Events travel up the DOM tree from target to root. A click on a button fires on the button, then its parent div, then body, then document. Most events bubble. stopPropagation() stops this.`,

        common_mistakes: `• Using innerHTML with user-generated content (XSS vulnerability)
• Not using event delegation for dynamic lists (listeners don't apply to new elements)
• Using event.target directly without .closest() in delegation (may get child element)
• Direct style manipulation instead of toggling CSS classes
• Forgetting that querySelectorAll returns NodeList not Array (no map/filter without Array.from)`,
      },

      {
        topic: 'js-dom',
        title: 'Web APIs — Fetch, LocalStorage, Intersection Observer',
        slug: 'web-apis',
        difficulty: 'Medium',
        order_index: 2,
        description: 'Essential browser Web APIs used in every modern web app. Fetch for HTTP, storage APIs, observers for lazy loading and infinite scroll.',
        theory: `FETCH API:
Modern way to make HTTP requests. Returns a Promise.
Must check response.ok — fetch only rejects on network errors, not 4xx/5xx!
Always call response.json() or response.text() to get the body.

STORAGE:
localStorage: persists until manually cleared (survives page refresh + close)
sessionStorage: only survives page refresh (cleared on tab close)
Both: key-value, string only (JSON.stringify/parse for objects), ~5MB limit
NOT secure — never store tokens/passwords (visible to all JS on the page)

INTERSECTION OBSERVER:
Observes when elements enter/leave viewport.
No scroll event listener needed — much more efficient.
Use for: lazy loading images, infinite scroll, animations on scroll, ad tracking.

RESIZE OBSERVER:
Observes when element dimensions change.
Better than window.resize event (can watch individual elements).

MUTATION OBSERVER:
Watches for DOM changes — added/removed nodes, attribute changes.

requestAnimationFrame (rAF):
Schedule animation code to run before next repaint.
60fps = callback every 16ms.
More efficient than setTimeout for animations.
Cancel with cancelAnimationFrame().`,

        code_example: `// ── FETCH API ──
// GET request
async function fetchUser(id) {
  const response = await fetch(\`/api/users/\${id}\`);

  // MUST check ok — fetch doesn't throw on 404/500!
  if (!response.ok) {
    throw new Error(\`HTTP error! status: \${response.status}\`);
  }

  return response.json();
}

// POST request with body
async function createUser(data) {
  const response = await fetch('/api/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error(\`Failed: \${response.status}\`);
  return response.json();
}

// Fetch with timeout (fetch has no built-in timeout)
async function fetchWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}

// ── LOCALSTORAGE ──
// Store (must stringify objects)
localStorage.setItem('user', JSON.stringify({ name: 'Alice', id: 1 }));
localStorage.setItem('theme', 'dark');

// Retrieve (must parse objects)
const user = JSON.parse(localStorage.getItem('user'));
const theme = localStorage.getItem('theme') || 'light'; // default value

// Remove
localStorage.removeItem('user');
localStorage.clear(); // remove ALL

// Safe wrapper (handles JSON errors)
const storage = {
  get(key, fallback = null) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; } // storage full or disabled
  },
};

// ── INTERSECTION OBSERVER — Lazy Image Loading ──
const imageObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const img = entry.target;
      img.src = img.dataset.src; // load actual image
      img.classList.remove('lazy');
      observer.unobserve(img); // stop watching once loaded
    }
  });
}, { rootMargin: '200px' }); // start loading 200px before visible

document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));

// ── INFINITE SCROLL ──
const loadMoreObserver = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    loadMoreItems(); // fetch next page when sentinel visible
  }
}, { threshold: 0.1 });

loadMoreObserver.observe(document.getElementById('scroll-sentinel'));

// ── requestAnimationFrame — Smooth Animation ──
function animateProgress(element, targetWidth, duration = 1000) {
  const start = performance.now();
  const startWidth = 0;

  function update(currentTime) {
    const elapsed = currentTime - start;
    const progress = Math.min(elapsed / duration, 1); // 0 to 1

    // Ease-out: fast start, slow end
    const eased = 1 - Math.pow(1 - progress, 3);
    element.style.width = \`\${startWidth + (targetWidth - startWidth) * eased}%\`;

    if (progress < 1) requestAnimationFrame(update); // continue animation
  }

  requestAnimationFrame(update);
}`,

        interview_questions: `Q1: Why does fetch not throw on 404/500 errors?
A: Fetch only rejects (throws) on network-level failures (no internet, DNS failure). HTTP error status codes (400, 404, 500) are valid HTTP responses — fetch resolves with them. Always check response.ok or response.status.

Q2: What's the difference between localStorage and sessionStorage?
A: localStorage persists until explicitly cleared — survives tab close, browser restart. sessionStorage is cleared when the tab/window closes. Both are ~5MB, string-only, synchronous.

Q3: What is IntersectionObserver used for?
A: Efficiently detecting when elements enter or leave the viewport — without scroll event listeners (which fire on every scroll and can't be throttled). Used for lazy image loading, infinite scroll, scroll-triggered animations, ad viewability tracking.

Q4: What is requestAnimationFrame?
A: Browser API to schedule code before the next repaint (~60fps = every 16ms). More efficient than setTimeout for animations. Automatically pauses in background tabs. Use for smooth custom animations.`,

        common_mistakes: `• Not checking response.ok after fetch (silently getting error data)
• Storing sensitive data in localStorage (visible to all JS on the page)
• Using scroll event listeners for infinite scroll instead of IntersectionObserver
• Using setTimeout(fn, 16) for animations instead of requestAnimationFrame
• Forgetting to unobserve in IntersectionObserver after the action is done`,
      },

      // ═══ JS PERFORMANCE ════════════════════════════════════════
      {
        topic: 'js-performance',
        title: 'Debounce, Throttle, and Performance Optimization',
        slug: 'debounce-throttle-performance',
        difficulty: 'Medium',
        order_index: 1,
        description: 'Prevent performance issues from expensive operations. Debounce and throttle are asked in almost every senior interview.',
        theory: `DEBOUNCE:
Delay execution until after N milliseconds of silence.
If called again before delay, reset the timer.
Use when: search input (don't search on every keystroke), window resize handler, form validation.

THROTTLE:
Execute at most once per N milliseconds, regardless of how often called.
Use when: scroll handler, mousemove, rate-limiting button clicks.

KEY DIFFERENCE:
Debounce: wait for pause → then execute. (fires AFTER activity stops)
Throttle: execute, then wait N ms before firing again. (fires DURING activity, regularly)

MEMORY LEAKS (common causes):
1. Event listeners not removed when component unmounts
2. Closures holding references to large objects
3. setInterval never cleared
4. Detached DOM nodes referenced in JS
5. Global variables accumulating objects

PERFORMANCE TIPS:
- Avoid layout thrashing: don't mix reads and writes of DOM layout properties
  Bad: loop { read offsetWidth, write style.width } → reflow per iteration
  Good: read all, then write all → one reflow
- Use Web Workers for CPU-intensive tasks (doesn't block UI)
- Prefer CSS transforms/opacity for animations (GPU-accelerated)
- Use virtual scrolling for long lists (render only visible items)
- Avoid deep object cloning in hot paths`,

        code_example: `// ── DEBOUNCE IMPLEMENTATION ──
function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

// Usage: search input
const searchInput = document.getElementById('search');
const search = debounce(async (query) => {
  const results = await fetchResults(query);
  renderResults(results);
}, 300); // wait 300ms after user stops typing

searchInput.addEventListener('input', e => search(e.target.value));

// ── THROTTLE IMPLEMENTATION ──
function throttle(fn, limit) {
  let lastCall = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      return fn.apply(this, args);
    }
  };
}

// Usage: scroll handler
const handleScroll = throttle(() => {
  const scrollY = window.scrollY;
  updateScrollIndicator(scrollY);
}, 100); // execute at most every 100ms

window.addEventListener('scroll', handleScroll);

// ── DEBOUNCE WITH IMMEDIATE (leading edge) ──
function debounceImmediate(fn, delay) {
  let timer;
  return function(...args) {
    const callNow = !timer;
    clearTimeout(timer);
    timer = setTimeout(() => { timer = null; }, delay);
    if (callNow) fn.apply(this, args); // execute immediately
  };
}

// ── MEMORY LEAK PATTERNS AND FIXES ──

// ❌ Memory leak — event listener never removed
class ComponentLeak {
  constructor() {
    window.addEventListener('resize', this.onResize); // closure holds 'this'
  }
  onResize = () => { /* ... */ };
  destroy() {
    // Forgot to remove listener! Component destroyed but listener stays.
  }
}

// ✅ Fixed — remove listener on cleanup
class ComponentFixed {
  constructor() {
    this.onResize = this.handleResize.bind(this);
    window.addEventListener('resize', this.onResize);
  }
  handleResize() { /* ... */ }
  destroy() {
    window.removeEventListener('resize', this.onResize); // cleaned up
  }
}

// ❌ Memory leak — setInterval never cleared
let counter = 0;
setInterval(() => counter++, 1000); // runs forever!

// ✅ Fixed
const intervalId = setInterval(() => counter++, 1000);
// When done:
clearInterval(intervalId);

// ── LAYOUT THRASHING ──
// ❌ Bad — read/write mix causes reflow each iteration
elements.forEach(el => {
  const width = el.offsetWidth;         // READ → forces reflow
  el.style.width = (width * 2) + 'px'; // WRITE → invalidates layout
});

// ✅ Good — batch reads, then batch writes
const widths = elements.map(el => el.offsetWidth); // all READs first
elements.forEach((el, i) => el.style.width = (widths[i] * 2) + 'px'); // all WRITEs

// ── WEB WORKER for CPU-intensive work ──
// main.js
const worker = new Worker('worker.js');
worker.postMessage({ data: largeArray });
worker.onmessage = (e) => console.log('Result:', e.data); // non-blocking!

// worker.js (runs in separate thread)
self.onmessage = (e) => {
  const result = heavyComputation(e.data.data);
  self.postMessage(result);
};`,

        interview_questions: `Q1: What's the difference between debounce and throttle?
A: Debounce waits for N ms of inactivity before firing — good for search inputs. Throttle fires at most once per N ms — good for scroll handlers. Debounce: fires after activity stops. Throttle: fires regularly during activity.

Q2: Implement debounce from scratch.
A: Store a timer. Each call clears the previous timer and sets a new one with the delay. Only the last call (when timer finally expires) executes the function.

Q3: What is layout thrashing?
A: Forcing the browser to recalculate layout repeatedly by mixing DOM reads (offsetWidth) and writes (style.width) in a loop. Each read after a write triggers a full reflow. Fix: batch all reads, then all writes.

Q4: What causes memory leaks in JavaScript?
A: Event listeners not removed, closures holding references to large objects, setIntervals not cleared, detached DOM nodes referenced in JS variables, global variables accumulating objects over time.`,

        common_mistakes: `• Using debounce when throttle is needed (infinite scroll needs throttle, not debounce)
• Not cleaning up event listeners (React useEffect cleanup is critical)
• Mixing DOM reads and writes in loops (layout thrashing)
• Running heavy computation on the main thread instead of Web Worker
• Not knowing debounce implementation — asked in every senior interview`,
      },

      // ═══ REACT FUNDAMENTALS (MORE) ════════════════════════════
      {
        topic: 'react-fundamentals',
        title: 'Props, State, and Component Lifecycle',
        slug: 'props-state-lifecycle',
        difficulty: 'Easy',
        order_index: 2,
        description: 'The building blocks of React. Understand controlled vs uncontrolled, prop drilling, and when class lifecycle methods map to hooks.',
        theory: `PROPS:
Data passed from parent to child. READ ONLY in child.
Children cannot modify their props — one-way data flow.
Can pass anything: primitives, objects, arrays, functions, JSX.
Special prop: children — what's between component tags.

STATE:
Local data managed inside a component.
Changing state triggers re-render.
State updates are batched (React 18) and asynchronous.
State should be minimal — derive data from state instead of duplicating.

CONTROLLED vs UNCONTROLLED COMPONENTS:
Controlled: React manages the value (useState + onChange). 
  Single source of truth. Easy to validate, transform, sync.
Uncontrolled: DOM manages the value (useRef). 
  Simpler for file inputs, integrating non-React libraries.

LIFTING STATE UP:
When siblings need to share state → lift it to common parent.
Parent owns state + passes down as props + passes setter as callback.

DERIVED STATE:
Don't put everything in state. If something CAN be computed from state, compute it.
Bad: store both list AND filtered list in state.
Good: store only list in state, filter it during render.

CLASS LIFECYCLE → HOOKS MAPPING:
componentDidMount → useEffect(() => {}, [])
componentDidUpdate → useEffect(() => {}, [dep])
componentWillUnmount → useEffect(() => { return cleanup }, [])
shouldComponentUpdate → React.memo / useMemo
getDerivedStateFromProps → compute during render`,

        code_example: `// ── PROPS ──
function Button({ label, onClick, disabled = false, variant = 'primary', children }) {
  return (
    <button
      className={\`btn btn-\${variant}\`}
      onClick={onClick}
      disabled={disabled}
    >
      {children || label}
    </button>
  );
}

// Pass function as prop
<Button onClick={() => handleSave()} label="Save" />

// children prop
<Button variant="secondary">
  <Icon /> Save Changes
</Button>

// ── CONTROLLED vs UNCONTROLLED ──
// Controlled — React controls the value
function ControlledInput() {
  const [value, setValue] = useState('');

  return (
    <input
      value={value}                      // React controls this
      onChange={e => setValue(e.target.value)} // Update on change
    />
  );
}

// Uncontrolled — DOM controls the value
function UncontrolledInput() {
  const inputRef = useRef(null);

  const handleSubmit = () => {
    console.log(inputRef.current.value); // read DOM directly
  };

  return <input ref={inputRef} defaultValue="initial" />;
}

// ── LIFTING STATE UP ──
// ❌ Problem: siblings can't share state
function Parent() {
  return (
    <>
      <Sidebar /> {/* needs to know selected item */}
      <Content /> {/* needs to show selected item */}
    </>
  );
}

// ✅ Solution: lift state to common parent
function Parent() {
  const [selected, setSelected] = useState(null); // shared state

  return (
    <>
      <Sidebar onSelect={setSelected} /> {/* receives setter */}
      <Content item={selected} />        {/* receives value */}
    </>
  );
}

// ── DERIVED STATE ──
function TodoList({ todos }) {
  const [filter, setFilter] = useState('all');

  // ❌ Don't store filtered todos in state
  // const [filteredTodos, setFilteredTodos] = useState(todos);

  // ✅ Derive from existing state — auto-syncs
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.done;
    if (filter === 'done') return todo.done;
    return true;
  });

  const doneCount = todos.filter(t => t.done).length; // also derived

  return (
    <>
      <div>Done: {doneCount}/{todos.length}</div>
      {filteredTodos.map(todo => <Todo key={todo.id} {...todo} />)}
    </>
  );
}

// ── KEYS AND LISTS ──
// ❌ Never use index as key for reorderable/filterable lists
{todos.map((todo, index) => <Todo key={index} {...todo} />)}

// ✅ Use stable unique ID
{todos.map(todo => <Todo key={todo.id} {...todo} />)}`,

        interview_questions: `Q1: What's the difference between props and state?
A: Props are passed from parent (read-only in child). State is managed inside the component (can be changed with setState/useState). Props flow down, state is local.

Q2: What is a controlled component?
A: A form element whose value is controlled by React state. onChange updates state, state value drives the input. Single source of truth. Opposite: uncontrolled component (DOM owns the value, accessed via ref).

Q3: When should you lift state up?
A: When two sibling components need to share or sync state. Move the state to their nearest common ancestor, which passes it down as props and passes the setter as a callback.

Q4: What is derived state and why avoid storing it?
A: Data that can be computed from existing state/props. Don't store it separately because: doubles storage, easy to get out of sync, extra re-renders. Just compute during render.`,

        common_mistakes: `• Trying to modify props directly in child component
• Putting derived data in state (creates sync issues)
• Using index as key for dynamic lists
• Prop drilling 4+ levels deep (use Context instead)
• Storing the same data in multiple state variables that can get out of sync`,
      },

      // ═══ REACT PATTERNS ════════════════════════════════════════
      {
        topic: 'react-patterns',
        title: 'Higher-Order Components and Render Props',
        slug: 'hoc-render-props',
        difficulty: 'Hard',
        order_index: 1,
        description: 'Pre-hooks patterns for sharing logic. Still used in libraries like React Router (withRouter), Redux (connect). Understanding HOCs explains why hooks were invented.',
        theory: `HIGHER-ORDER COMPONENT (HOC):
A function that takes a component and returns a new enhanced component.
Pattern: const Enhanced = withSomething(BaseComponent)
Used by: Redux connect(), React Router withRouter(), Material UI withStyles()

PROBLEMS WITH HOC:
- "Wrapper hell" — deeply nested HOCs create complex component trees
- Props collision — HOC might inject a prop with same name as component's prop
- Hard to see which HOC provides which prop (debugging nightmare)
- TypeScript typing is painful

RENDER PROPS:
Component that takes a function as a prop. Function receives data, returns JSX.
<DataProvider render={data => <Child data={data} />} />
Also as children prop: <DataProvider>{data => <Child />}</DataProvider>

PROBLEMS WITH RENDER PROPS:
- Callback hell with nested providers
- Performance: new function reference each render (workaround: useMemo)

WHY HOOKS REPLACED BOTH:
Custom hooks extract the same logic as HOCs/render props but:
- No extra component in the tree
- No naming collisions (you control the destructured name)
- TypeScript types work naturally
- Compose multiple hooks easily

STILL RELEVANT TODAY:
HOCs: React.memo, React.forwardRef, Redux connect (legacy)
Render Props: React DevTools, Downshift (accessible autocomplete)`,

        code_example: `// ── HOC PATTERN ──
// withAuth HOC — redirects if not authenticated
function withAuth(WrappedComponent) {
  return function AuthenticatedComponent(props) {
    const { user, loading } = useAuth();

    if (loading) return <Spinner />;
    if (!user) return <Navigate to="/login" />;

    return <WrappedComponent {...props} user={user} />; // spread original props
  };
}

// withLogger HOC — logs renders
function withLogger(WrappedComponent) {
  return function LoggedComponent(props) {
    useEffect(() => {
      console.log(\`\${WrappedComponent.name} rendered with:, props\`);
    });
    return <WrappedComponent {...props} />;
  };
}

// Usage: compose HOCs
const Dashboard = withAuth(withLogger(DashboardBase));

// ── HOC PROBLEMS ──
// Props collision example:
function withData(Component) {
  return function(props) {
    const data = useFetchData();
    return <Component data={data} {...props} />; // what if props.data already exists?
  };
}

// ── RENDER PROPS PATTERN ──
class MouseTracker extends React.Component {
  state = { x: 0, y: 0 };

  handleMouseMove = (e) => {
    this.setState({ x: e.clientX, y: e.clientY });
  };

  render() {
    return (
      <div onMouseMove={this.handleMouseMove}>
        {/* render prop: pass data to child via function */}
        {this.props.render(this.state)}
      </div>
    );
  }
}

// Usage
<MouseTracker render={({ x, y }) => (
  <p>Mouse is at ({x}, {y})</p>
)} />

// children as render prop (cleaner syntax)
<MouseTracker>
  {({ x, y }) => <p>Mouse is at ({x}, {y})</p>}
</MouseTracker>

// ── CUSTOM HOOK (modern replacement) ──
// Same logic as MouseTracker, but no extra component
function useMousePosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handler = (e) => setPosition({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return position;
}

// Usage — much cleaner!
function MyComponent() {
  const { x, y } = useMousePosition();
  return <p>Mouse: ({x}, {y})</p>;
}

// ── COMPOUND COMPONENTS PATTERN ──
// Components that work together (like <select>/<option>)
function Tabs({ children, defaultTab }) {
  const [active, setActive] = useState(defaultTab);
  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

Tabs.Tab = function Tab({ name, children }) {
  const { active, setActive } = useContext(TabsContext);
  return (
    <button className={active === name ? 'active' : ''} onClick={() => setActive(name)}>
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ name, children }) {
  const { active } = useContext(TabsContext);
  return active === name ? <div>{children}</div> : null;
};

// Usage — intuitive API
<Tabs defaultTab="overview">
  <Tabs.Tab name="overview">Overview</Tabs.Tab>
  <Tabs.Tab name="details">Details</Tabs.Tab>
  <Tabs.Panel name="overview"><OverviewContent /></Tabs.Panel>
  <Tabs.Panel name="details"><DetailsContent /></Tabs.Panel>
</Tabs>`,

        interview_questions: `Q1: What is a Higher-Order Component?
A: A function that takes a component and returns a new enhanced component. Used to add shared behavior (auth checking, logging, data fetching) without modifying the original component. Redux connect() and React Router withRouter() are HOCs.

Q2: Why did hooks replace HOCs and render props?
A: HOCs create "wrapper hell" in component trees, have prop collision risks, and poor TypeScript support. Render props create callback nesting. Custom hooks extract the same logic without extra components, no naming conflicts, and compose naturally.

Q3: What is the compound component pattern?
A: Components designed to work together (like HTML select/option). Parent manages shared state via context, child components access it. Creates flexible, intuitive APIs. Examples: Tabs, Accordion, Dropdown.

Q4: What is a render prop?
A: A prop whose value is a function that returns JSX. The component calls this function to render its UI, passing data the caller needs. Replaced by custom hooks in most cases but still used in some libraries.`,

        common_mistakes: `• Still using HOCs when a custom hook would be cleaner
• HOC prop collision — not namespacing injected props
• Render prop performance: creating new function reference each render (use useCallback)
• Not knowing HOCs are still used (Redux connect, forwardRef, memo are HOCs)
• Not understanding compound components — asked in senior interviews`,
      },

      // ═══ REACT INTERNALS ═══════════════════════════════════════
      {
        topic: 'react-internals',
        title: 'React Fiber, Concurrent Mode, and Suspense',
        slug: 'react-fiber-concurrent',
        difficulty: 'Hard',
        order_index: 1,
        description: 'How React works under the hood. Fiber architecture enables concurrent rendering. Understanding this explains React\'s performance characteristics and new features.',
        theory: `REACT FIBER (React 16+):
The reconciler — the algorithm that computes what changed and what to update in the DOM.
Old: Stack reconciler — synchronous, couldn't be interrupted. Long renders = frozen UI.
New (Fiber): Work is broken into units. Can pause, resume, or abort work.

FIBER is a data structure (a JavaScript object) representing a unit of work.
Each React element has a corresponding Fiber node.
Fiber tree mirrors the component tree.

TWO PHASES:
1. Render phase (reconciliation): Compute what changed. CAN be interrupted.
2. Commit phase: Apply changes to real DOM. CANNOT be interrupted.

This separation allows React to:
- Pause rendering if more urgent work arrives (user typing)
- Resume paused work later
- Abort stale work
- Prioritize updates (urgent vs background)

CONCURRENT MODE (React 18):
Opt-in to concurrent features using createRoot() instead of ReactDOM.render()
useTransition: mark state updates as "non-urgent" (can be interrupted)
useDeferredValue: defer re-rendering for non-urgent values
startTransition: wrap non-urgent updates

SUSPENSE:
Pause rendering while data is loading. Show fallback UI.
Originally for lazy loading (React.lazy). 
Now: data fetching (with libraries like React Query, Next.js).
Error Boundary + Suspense = handle both loading and error states.

AUTOMATIC BATCHING (React 18):
React 17: only batches inside event handlers.
React 18: batches ALL updates (even in setTimeout, Promises, native events).`,

        code_example: `// ── CONCURRENT FEATURES ──

// createRoot — enables concurrent mode (React 18)
import { createRoot } from 'react-dom/client';
const root = createRoot(document.getElementById('root'));
root.render(<App />);

// ── useTransition — mark updates as non-urgent ──
function SearchResults({ query }) {
  const [isPending, startTransition] = useTransition();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    // Urgent: update input immediately (user sees their typing)
    const value = e.target.value;

    // Non-urgent: filtering can wait (can be interrupted if user keeps typing)
    startTransition(() => {
      setSearchQuery(value); // this update can be paused
    });
  };

  return (
    <>
      <input onChange={handleSearch} />
      {isPending && <Spinner />}
      <ExpensiveFilteredList query={searchQuery} /> {/* can be interrupted */}
    </>
  );
}

// ── useDeferredValue ──
function ProductList({ products, searchQuery }) {
  // Deferred value — React can show stale value while computing new one
  const deferredQuery = useDeferredValue(searchQuery);
  const isStale = deferredQuery !== searchQuery;

  const filtered = useMemo(
    () => products.filter(p => p.name.includes(deferredQuery)),
    [products, deferredQuery]
  );

  return (
    <div style={{ opacity: isStale ? 0.5 : 1 }}> {/* show stale UI dimmed */}
      {filtered.map(p => <Product key={p.id} {...p} />)}
    </div>
  );
}

// ── SUSPENSE + React.lazy ──
const HeavyChart = lazy(() => import('./HeavyChart'));

function Dashboard() {
  return (
    <Suspense fallback={<div>Loading chart...</div>}>
      <HeavyChart /> {/* shows fallback while loading */}
    </Suspense>
  );
}

// ── SUSPENSE for data fetching (with React Query) ──
function UserProfile({ userId }) {
  // React Query integrates with Suspense
  const { data: user } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchUser(userId),
    suspense: true, // throws promise, Suspense catches it
  });

  return <div>{user.name}</div>; // always has data here
}

// Wrap with Suspense + ErrorBoundary
<ErrorBoundary fallback={<Error />}>
  <Suspense fallback={<Spinner />}>
    <UserProfile userId={42} />
  </Suspense>
</ErrorBoundary>

// ── AUTOMATIC BATCHING ──
// React 17 — only batches inside event handlers
// React 18 — batches everywhere automatically!
setTimeout(() => {
  setCount(c => c + 1);
  setName('Alice');
  // React 18: ONE re-render
  // React 17: TWO re-renders
}, 1000);

// If you need to opt-out of batching (rare)
import { flushSync } from 'react-dom';
flushSync(() => setCount(c => c + 1)); // render immediately
flushSync(() => setName('Alice'));      // render immediately`,

        interview_questions: `Q1: What is React Fiber?
A: The reconciliation algorithm in React 16+. Represents work as a linked list of Fiber nodes (one per component). Unlike the old stack reconciler, Fiber can pause, resume, and prioritize rendering work. Enables concurrent features.

Q2: What is Concurrent Mode and what does it enable?
A: React 18's rendering mode (enabled with createRoot) that allows React to interrupt rendering for urgent work. Enables: useTransition (mark updates as non-urgent), useDeferredValue, automatic batching, Suspense for data fetching.

Q3: What is useTransition?
A: A hook that marks state updates as "non-urgent transitions." React can interrupt these updates if more urgent work arrives (user typing). Returns [isPending, startTransition]. Use for: search filtering, navigation, tab switching.

Q4: What is Suspense and how does it work?
A: A component that renders a fallback while its children are "suspended" (loading). A component suspends by throwing a Promise. React catches it, shows fallback, and re-renders when Promise resolves. Used with React.lazy and data fetching libraries.`,

        common_mistakes: `• Still using ReactDOM.render() instead of createRoot (misses concurrent features)
• Not knowing Fiber — commonly asked in senior/staff interviews
• Overusing useTransition (only for genuinely expensive updates)
• Not wrapping lazy components in Suspense (crashes without it)
• Not combining Suspense with ErrorBoundary (handles both loading and error states)`,
      },

      // ═══ REACT STATE (MORE) ════════════════════════════════════
      {
        topic: 'react-state',
        title: 'Redux Toolkit and Zustand — Modern State Management',
        slug: 'redux-zustand',
        difficulty: 'Medium',
        order_index: 2,
        description: 'When Context isn\'t enough. Redux Toolkit (modern Redux) and Zustand (simpler alternative). Know both for interviews.',
        theory: `WHEN CONTEXT + useReducer ISN'T ENOUGH:
Context: every consumer re-renders when context changes.
For global state with frequent updates: Context causes performance issues.
Need: selective re-renders, middleware (logging, side effects), devtools.

REDUX (Modern — Redux Toolkit):
Redux Toolkit (RTK) is the official, opinionated way to write Redux.
Eliminates boilerplate. Uses Immer for immutable state (write mutating code!).
Key concepts:
- Store: single source of truth
- Slice: reducer + actions together (RTK innovation)
- createAsyncThunk: handle async operations
- RTK Query: data fetching and caching (like React Query but built-in)

ZUSTAND (Simpler alternative):
Minimal API, no boilerplate.
No Provider needed — components subscribe directly.
Supports middleware (devtools, persist).
Better TypeScript support than Redux.
Growing fast in community.

WHEN TO USE WHAT:
Context + useReducer: small apps, simple global state
Redux Toolkit: large teams, complex state, need devtools, time-travel debugging
Zustand: medium apps, don't want Redux complexity
Jotai/Recoil: atomic state, fine-grained updates`,

        code_example: `// ── REDUX TOOLKIT ──
import { createSlice, createAsyncThunk, configureStore } from '@reduxjs/toolkit';

// createAsyncThunk — handle async operations
const fetchUser = createAsyncThunk('users/fetchById', async (userId) => {
  const response = await fetch(\`/api/users/\${userId}\`);
  return response.json();
});

// createSlice — reducer + actions together
const userSlice = createSlice({
  name: 'user',
  initialState: { data: null, loading: false, error: null },

  reducers: {
    // Can write "mutating" code — Immer handles immutability
    logout(state) {
      state.data = null; // looks mutating but Immer makes it safe
    },
    updateName(state, action) {
      if (state.data) state.data.name = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export const { logout, updateName } = userSlice.actions;

// Store setup
const store = configureStore({
  reducer: { user: userSlice.reducer },
  middleware: (getDefault) => getDefault(), // includes redux-thunk by default
});

// Usage in components
import { useSelector, useDispatch } from 'react-redux';

function Profile() {
  const { data: user, loading } = useSelector(state => state.user);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchUser(42));
  }, [dispatch]);

  return loading ? <Spinner /> : <div>{user?.name}</div>;
}

// ── ZUSTAND (much simpler) ──
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Create store — just a function!
const useUserStore = create(
  devtools( // Redux devtools support
    persist( // localStorage persistence
      (set, get) => ({
        user: null,
        loading: false,
        error: null,

        fetchUser: async (id) => {
          set({ loading: true, error: null });
          try {
            const user = await fetch(\`/api/users/\${id}\`).then(r => r.json());
            set({ user, loading: false });
          } catch (err) {
            set({ error: err.message, loading: false });
          }
        },

        logout: () => set({ user: null }),

        updateName: (name) => set(state => ({
          user: state.user ? { ...state.user, name } : null
        })),
      }),
      { name: 'user-storage' } // localStorage key
    )
  )
);

// Usage — no Provider needed!
function Profile() {
  const { user, loading, fetchUser } = useUserStore();

  useEffect(() => { fetchUser(42); }, []);

  return loading ? <Spinner /> : <div>{user?.name}</div>;
}

// Select specific state (prevents unnecessary re-renders)
const user = useUserStore(state => state.user);
const fetchUser = useUserStore(state => state.fetchUser);`,

        interview_questions: `Q1: When would you use Redux instead of Context?
A: When Context becomes a performance bottleneck (all consumers re-render on change), when you need Redux DevTools for debugging, time-travel debugging, complex side effect management, or when multiple teams need a structured, predictable state management pattern.

Q2: What did Redux Toolkit add over vanilla Redux?
A: Eliminated boilerplate: createSlice combines reducer+actions, Immer allows mutating-style code for immutability, createAsyncThunk handles async, configureStore sets up devtools and middleware automatically. Went from 200 lines to ~20 lines for same functionality.

Q3: What is Zustand and how does it differ from Redux?
A: Zustand is a minimalist state library. No Provider needed, no actions/reducers separation, simpler API. Good for medium-sized apps. Redux has more boilerplate but better devtools, middleware ecosystem, and is more established for large teams.

Q4: What is Immer and why does Redux Toolkit use it?
A: Immer lets you write seemingly mutating code that actually produces immutable updates. Redux requires immutable state. Immer tracks mutations and produces a new object behind the scenes. Much cleaner than spreading: state.user.name = 'Alice' instead of {...state, user: {...state.user, name: 'Alice'}}.`,

        common_mistakes: `• Using Redux for small apps (Context is enough)
• Not using Redux Toolkit (vanilla Redux is 5x more code for same result)
• Not understanding that useSelector causes re-render when selected value changes
• Putting everything in global state instead of local component state
• Not knowing Zustand exists — interviewers ask about alternatives to Redux`,
      },
    ];

    let count = 0;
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
      count++;
    }

    await client.query('COMMIT');
    console.log(`✅ JS/React Part 2 seeded — ${count} concepts added`);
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
