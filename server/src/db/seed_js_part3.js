const pool = require('../config/db');
const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const topicRes = await client.query(`SELECT id, slug FROM js_topics`);
    const topicIds = {};
    topicRes.rows.forEach(t => { topicIds[t.slug] = t.id; });

    const concepts = [
      {
        topic: 'js-async',
        title: 'Generators and Iterators',
        slug: 'generators-iterators',
        difficulty: 'Hard',
        order_index: 3,
        description: 'Generator functions that can pause and resume execution. Foundation of async/await internally.',
        theory: `ITERATOR PROTOCOL:
An object is iterable if it has a [Symbol.iterator] method returning an iterator.
An iterator has a next() method returning { value, done }.

Built-in iterables: Arrays, Strings, Maps, Sets, NodeLists.
for...of uses the iterator protocol internally.

GENERATORS:
function* — special function that can yield multiple values.
yield pauses execution, returns a value.
next() resumes execution until next yield.

Generator returns an iterator automatically.
Lazy evaluation — values computed on demand, not all at once.

KEY INSIGHT: async/await is built on generators + promises.
The async function internally creates a generator that yields promises.
The JS engine automatically calls .next() when each promise resolves.

USE CASES:
- Infinite sequences (IDs, pagination)
- Lazy data processing (only compute what you need)
- Custom iterables
- Async control flow (before async/await)`,
        code_example: `// ── BASIC GENERATOR ──
function* counter(start = 0) {
  while (true) {
    yield start++;
  }
}

const gen = counter(1);
console.log(gen.next()); // { value: 1, done: false }
console.log(gen.next()); // { value: 2, done: false }
// Infinite — only computed when requested

// ── FINITE GENERATOR ──
function* range(start, end, step = 1) {
  for (let i = start; i < end; i += step) {
    yield i;
  }
}

// Lazy — no array created, values computed one at a time
for (const n of range(0, 1000000)) {
  if (n > 5) break; // Only computed 6 values!
}

// ── CUSTOM ITERABLE ──
class LinkedList {
  constructor() { this.head = null; }
  add(val) { this.head = { val, next: this.head }; }
  
  [Symbol.iterator]() {
    let current = this.head;
    return {
      next() {
        if (current) {
          const value = current.val;
          current = current.next;
          return { value, done: false };
        }
        return { value: undefined, done: true };
      }
    };
  }
}

const list = new LinkedList();
list.add(3); list.add(2); list.add(1);
console.log([...list]); // [1, 2, 3] — spread uses iterator!
for (const val of list) console.log(val); // works!

// ── ID GENERATOR (real use case) ──
function* idGenerator(prefix = 'id') {
  let n = 1;
  while (true) {
    yield \`\${prefix}-\${n++}\`;
  }
}

const userIds = idGenerator('user');
const orderId = idGenerator('order');
console.log(userIds.next().value); // 'user-1'
console.log(userIds.next().value); // 'user-2'
console.log(orderId.next().value); // 'order-1'

// ── HOW async/await WORKS INTERNALLY ──
// async/await is syntactic sugar over generators + promises

// This async function:
async function fetchUser(id) {
  const user = await fetchFromDB(id);
  const posts = await fetchPosts(user.id);
  return posts;
}

// Is roughly equivalent to:
function fetchUserGen(id) {
  return runGenerator(function*() {
    const user = yield fetchFromDB(id);
    const posts = yield fetchPosts(user.id);
    return posts;
  });
}

function runGenerator(genFn) {
  const gen = genFn();
  function step(value) {
    const { value: promise, done } = gen.next(value);
    if (done) return Promise.resolve(promise);
    return promise.then(step); // resume when promise resolves
  }
  return step();
}`,
        interview_questions: `Q1: What is a generator function?
A: A function declared with function* that can pause execution with yield. Returns an iterator. Each call to .next() runs until the next yield, returning { value, done }.

Q2: What's the difference between return and yield in a generator?
A: yield pauses and returns a value — generator can continue. return ends the generator (done: true). A generator can yield many times but only return once.

Q3: How is async/await related to generators?
A: async/await is built on generators + promises. An async function is essentially a generator that automatically resumes when yielded promises resolve. The JS engine handles the .next() calls.

Q4: What are iterators and the iterator protocol?
A: The iterator protocol: an object with a next() method returning { value, done }. Any object implementing [Symbol.iterator] is iterable — usable with for...of, spread, destructuring.`,
        common_mistakes: `• Forgetting generators are lazy — nothing executes until .next() is called
• Not understanding that for...of calls .next() automatically
• Confusing the generator function (returns iterator) with the iterator itself
• Trying to use return inside a generator to yield a value (use yield instead)`,
      },

      {
        topic: 'js-performance',
        title: 'Memory Leaks — How to Find and Fix Them',
        slug: 'memory-leaks',
        difficulty: 'Hard',
        order_index: 2,
        description: 'Common causes of memory leaks in JavaScript. How to detect them with Chrome DevTools and fix them.',
        theory: `GARBAGE COLLECTION:
JS automatically frees memory when objects are no longer reachable.
An object is "reachable" if referenced from the root (global, call stack).
GC algorithm: mark-and-sweep — mark reachable objects, sweep the rest.

MEMORY LEAKS = objects that should be freed but aren't.
They stay in memory because something still references them accidentally.

COMMON CAUSES:

1. EVENT LISTENERS NOT REMOVED
element.addEventListener('click', handler);
element.remove(); // element gone, but handler still referenced in memory
Fix: element.removeEventListener('click', handler) before removal.

2. CLOSURES HOLDING LARGE OBJECTS
function setup() {
  const largeData = new Array(1000000).fill(0);
  return () => largeData[0]; // closure keeps ALL of largeData alive
}
Fix: Only keep what you need. largeData = null when done.

3. GLOBAL VARIABLES
function leak() { window.accidentalGlobal = 'huge data'; }
Fix: Always use var/let/const. 'use strict' catches this.

4. setInterval NOT CLEARED
const id = setInterval(fetchData, 1000);
// Component unmounts, but interval keeps running!
Fix: clearInterval(id) on cleanup.

5. DETACHED DOM NODES
const el = document.querySelector('#myDiv');
el.parentNode.removeChild(el); // el removed from DOM
// But 'el' variable still references it — not garbage collected
Fix: el = null after removing.

6. REACT — NOT CLEANING UP EFFECTS
useEffect(() => {
  const subscription = subscribe(handler);
  // No cleanup! Subscription leaks when component unmounts
  return () => subscription.unsubscribe(); // correct
}, []);

DETECTION WITH CHROME DEVTOOLS:
1. Open DevTools → Memory tab
2. Take heap snapshot
3. Do the action you suspect leaks (navigate, open modal)
4. Take another snapshot
5. Compare snapshots — look for objects that grew
Performance tab → Record → look for memory graph going up without coming down`,
        code_example: `// ── MEMORY LEAK EXAMPLES AND FIXES ──

// 1. EVENT LISTENER LEAK
class Modal {
  constructor() {
    this.handleKeydown = this.handleKeydown.bind(this);
  }
  
  open() {
    document.addEventListener('keydown', this.handleKeydown); // ⚠️
  }
  
  handleKeydown(e) {
    if (e.key === 'Escape') this.close();
  }
  
  close() {
    document.removeEventListener('keydown', this.handleKeydown); // ✅ cleanup!
    // Without this: modal object stays in memory as long as document lives
  }
}

// 2. REACT USEEFFECT CLEANUP
function DataComponent({ url }) {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    
    fetch(url, { signal: controller.signal })
      .then(res => res.json())
      .then(data => {
        if (isMounted) setData(data); // don't update unmounted component
      });
    
    return () => {
      isMounted = false;
      controller.abort(); // cancel fetch
    };
  }, [url]);
  
  return <div>{data?.name}</div>;
}

// 3. SETINTERVAL LEAK FIX IN REACT
function LiveTimer() {
  const [time, setTime] = useState(new Date());
  
  useEffect(() => {
    const id = setInterval(() => {
      setTime(new Date());
    }, 1000);
    
    return () => clearInterval(id); // ✅ cleanup on unmount
  }, []);
  
  return <div>{time.toLocaleTimeString()}</div>;
}

// 4. CLOSURE LEAK
// ❌ BAD — logs closure holds reference to bigData forever
function setupLogger() {
  const bigData = new Array(100000).fill({ x: 1 });
  
  return function log() {
    console.log('logging...'); // doesn't use bigData
    // But bigData is in scope so it stays in memory!
  };
}

// ✅ GOOD — only keep what you need
function setupLoggerFixed() {
  const bigData = new Array(100000).fill({ x: 1 });
  const summary = bigData.length; // only keep what we need
  // bigData goes out of scope here
  
  return function log() {
    console.log(\`\${summary} items processed\`);
  };
}

// 5. WEAK REFERENCES for caching (doesn't prevent GC)
const cache = new WeakMap(); // keys can be garbage collected

function processElement(element) {
  if (cache.has(element)) return cache.get(element);
  
  const result = expensiveOperation(element);
  cache.set(element, result); // won't prevent GC of element
  return result;
}`,
        interview_questions: `Q1: What is a memory leak in JavaScript?
A: Memory that's allocated but never freed — objects that should be garbage collected but aren't, because something still holds a reference to them. Over time, memory usage grows and app slows down.

Q2: Name 3 common causes of memory leaks.
A: 1) Event listeners not removed when elements are destroyed. 2) setInterval/setTimeout not cleared when component unmounts. 3) Closures holding references to large objects that are no longer needed.

Q3: How do you detect memory leaks?
A: Chrome DevTools → Memory tab → Take heap snapshots before and after a suspected action. Compare snapshots. Retained objects growing = memory leak. Also: Performance tab → memory graph growing without coming down.

Q4: How do you prevent memory leaks in React?
A: Return a cleanup function from useEffect. Clear intervals, remove event listeners, cancel fetch requests (AbortController), set isMounted = false to prevent state updates on unmounted components.`,
        common_mistakes: `• Not returning cleanup from useEffect (most common React memory leak)
• Adding event listeners to document/window inside components without removing them
• Forgetting to clearInterval/clearTimeout in cleanup
• Using regular Map for element caches (use WeakMap — allows GC)
• Long-running closures in React that capture stale state`,
      },

      {
        topic: 'react-state',
        title: 'Zustand — Modern State Management',
        slug: 'zustand-state-management',
        difficulty: 'Medium',
        order_index: 2,
        description: 'Zustand is the simplest state management library. No boilerplate, no providers, no actions. Just a store with state and actions.',
        theory: `WHY ZUSTAND OVER REDUX:
Redux requires: actions, reducers, action types, mapStateToProps, connect, Provider.
Zustand requires: create() with state + actions. That's it.

ZUSTAND CORE CONCEPTS:
1. create() — defines your store
2. useStore() — subscribe to state in any component
3. Selectors — subscribe to only part of the state

WHEN TO USE ZUSTAND:
- Global state (auth, cart, theme, notifications)
- State shared between non-parent-child components
- When Context API causes too many re-renders
- When Redux is overkill

ZUSTAND vs CONTEXT:
Context: every consumer re-renders when ANY context value changes.
Zustand: components only re-render when their specific slice changes.
Zustand is more performant for frequently changing state.

ZUSTAND vs REDUX:
Redux: excellent devtools, strict patterns, great for large teams.
Zustand: simpler, less boilerplate, great for smaller apps.

ZUSTAND PATTERNS:
- Slices: split store into domains (authSlice, cartSlice)
- Persist: save state to localStorage automatically
- Immer: mutate state directly (looks like mutation, is immutable)`,
        code_example: `// Install: npm install zustand

// ── BASIC STORE ──
import { create } from 'zustand';

const useCounterStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
}));

// Usage — no Provider needed!
function Counter() {
  const { count, increment, decrement } = useCounterStore();
  return (
    <div>
      <span>{count}</span>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
    </div>
  );
}

// ── SELECTOR — only re-render when count changes ──
function CountDisplay() {
  const count = useCounterStore((state) => state.count); // subscribe to only count
  return <div>{count}</div>;
}

// ── REAL WORLD: AUTH STORE ──
const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const { user, token } = await authAPI.login(credentials);
      set({ user, token, isLoading: false });
      localStorage.setItem('token', token);
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },

  logout: () => {
    set({ user: null, token: null });
    localStorage.removeItem('token');
  },
}));

// Use in any component — no props drilling!
function Header() {
  const { user, logout } = useAuthStore();
  if (!user) return <a href="/login">Login</a>;
  return <button onClick={logout}>Logout {user.name}</button>;
}

// ── PERSIST MIDDLEWARE ──
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => set((state) => ({
        items: [...state.items, item]
      })),
      removeItem: (id) => set((state) => ({
        items: state.items.filter(i => i.id !== id)
      })),
      total: () => get().items.reduce((sum, item) => sum + item.price, 0),
    }),
    {
      name: 'cart-storage', // localStorage key
      // items automatically saved to localStorage!
    }
  )
);`,
        interview_questions: `Q1: What problem does Zustand solve?
A: Global state management without Redux boilerplate. No actions, no reducers, no Provider. Components subscribe to exactly the state they need and re-render only when it changes.

Q2: How is Zustand different from React Context?
A: Context re-renders ALL consumers when ANY value changes. Zustand components re-render only when their specific subscribed slice changes. Zustand is more performant for frequently changing state.

Q3: How do you prevent unnecessary re-renders with Zustand?
A: Use selectors — pass a function to useStore that extracts only the needed piece. The component only re-renders when that specific value changes, not the whole store.

Q4: When would you choose Redux over Zustand?
A: Large enterprise apps with many developers (Redux enforces consistent patterns). When you need Redux DevTools time-travel debugging extensively. When team already knows Redux. For most apps, Zustand is simpler.`,
        common_mistakes: `• Subscribing to entire store (re-renders on every change) instead of using selectors
• Putting server state (data from API) in Zustand — use React Query/SWR instead
• Not using immer for complex nested state updates
• Forgetting that Zustand store is a singleton — persists between page navigations`,
      },

      {
        topic: 'react-hooks',
        title: 'useRef — Beyond DOM References',
        slug: 'useref-advanced',
        difficulty: 'Medium',
        order_index: 4,
        description: 'useRef is not just for DOM elements. It stores mutable values that persist across renders WITHOUT triggering re-renders — perfect for timers, previous values, and instance variables.',
        theory: `useRef RETURNS: { current: initialValue }
The .current property can be mutated without causing re-renders.
Persists across renders (unlike a local variable which resets).

THREE USE CASES:

1. DOM REFERENCES
const inputRef = useRef(null);
<input ref={inputRef} />
inputRef.current.focus(); // direct DOM access

2. MUTABLE VALUE WITHOUT RE-RENDER
Storing: timer IDs, WebSocket instances, previous values, animation frames.
Unlike state: changing .current does NOT re-render.
Unlike local variables: value persists between renders.

3. PREVIOUS VALUE PATTERN
const prevCount = useRef();
useEffect(() => { prevCount.current = count; });
// prevCount.current = count from PREVIOUS render

WHEN useRef vs useState:
setState triggers re-render — use for values that SHOULD update UI.
useRef — use for values that should NOT trigger re-render:
- Timers, intervals, animation IDs
- WebSocket, EventSource connections
- Tracking render counts (for debugging)
- Caching expensive computation results
- Storing "instance variables" (like class instance variables)`,
        code_example: `// ── 1. DOM REFERENCE ──
function AutoFocusInput() {
  const inputRef = useRef(null);
  
  useEffect(() => {
    inputRef.current.focus(); // focus on mount
  }, []);
  
  return <input ref={inputRef} placeholder="Auto-focused!" />;
}

// ── 2. TIMER WITHOUT RE-RENDER ISSUES ──
function Stopwatch() {
  const [display, setDisplay] = useState('00:00');
  const intervalRef = useRef(null); // store interval ID
  const startTimeRef = useRef(null);
  
  const start = () => {
    startTimeRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      const seconds = Math.floor(elapsed / 1000);
      const minutes = Math.floor(seconds / 60);
      setDisplay(\`\${String(minutes).padStart(2,'0')}:\${String(seconds%60).padStart(2,'0')}\`);
    }, 100);
  };
  
  const stop = () => {
    clearInterval(intervalRef.current); // ref always has current ID
    intervalRef.current = null;
  };
  
  useEffect(() => () => clearInterval(intervalRef.current), []); // cleanup
  
  return (
    <div>
      <span>{display}</span>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </div>
  );
}

// ── 3. PREVIOUS VALUE PATTERN ──
function usePrevious(value) {
  const ref = useRef(undefined);
  useEffect(() => { ref.current = value; });
  return ref.current; // returns value from PREVIOUS render
}

function Counter() {
  const [count, setCount] = useState(0);
  const prevCount = usePrevious(count);
  
  return (
    <div>
      <p>Current: {count} | Previous: {prevCount}</p>
      <button onClick={() => setCount(c => c + 1)}>+</button>
    </div>
  );
}

// ── 4. AVOID STALE CLOSURE WITH REF ──
// Problem: callback captures stale 'count'
function BadComponent() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count); // always 0! stale closure
    }, 1000);
    return () => clearInterval(id);
  }, []); // empty deps = captures count=0 forever
}

// Fix: store latest value in ref
function GoodComponent() {
  const [count, setCount] = useState(0);
  const countRef = useRef(count);
  countRef.current = count; // always update ref to latest
  
  useEffect(() => {
    const id = setInterval(() => {
      console.log(countRef.current); // always current! ✅
    }, 1000);
    return () => clearInterval(id);
  }, []); // empty deps OK — ref.current is always fresh
}`,
        interview_questions: `Q1: What is useRef and what does it return?
A: Returns { current: initialValue }. The .current property persists across renders but changes to it do NOT trigger re-renders. Used for DOM references, mutable instance variables, and values that should persist without causing re-renders.

Q2: When would you use useRef instead of useState?
A: When you need a mutable value that persists but SHOULDN'T trigger re-renders: timer IDs, WebSocket connections, previous values, render counts, values used inside callbacks but not displayed.

Q3: What is the stale closure problem and how does useRef fix it?
A: A callback in useEffect captures the variable value at creation time. If the variable changes, the callback still uses the old value. Fix: store the value in a ref and always read ref.current inside the callback — refs are always fresh.

Q4: Can you use useRef to store an object?
A: Yes — ref.current can be any value (number, string, object, function). When storing an object, you can mutate its properties directly without triggering re-renders. Useful for caching computed values.`,
        common_mistakes: `• Trying to use ref.current as dependency in useEffect (changes don't trigger re-runs)
• Using useRef when you actually want state (if UI should update, use useState)
• Not initializing ref: useRef() vs useRef(null) — the difference matters for DOM refs
• Reading ref.current during render and expecting it to be reactive`,
      },

      {
        topic: 'js-methods',
        title: 'Promises Under the Hood — Implementing Your Own',
        slug: 'implementing-promise',
        difficulty: 'Hard',
        order_index: 2,
        description: 'Implement a Promise from scratch to truly understand how they work. The most impressive thing you can do in a JS interview.',
        theory: `PROMISE STATES:
pending → fulfilled (with value)
pending → rejected (with reason)
Once settled, state is immutable.

PROMISE RESOLUTION:
When executor calls resolve(value):
- If value is a thenable (has .then), follow it
- Otherwise, fulfill with value

PROMISE CHAINING:
.then() returns a NEW promise.
The new promise is resolved with the return value of the handler.
If handler throws, new promise is rejected.

MICROTASK QUEUE:
Promise handlers (.then callbacks) run as microtasks.
Microtasks run after current task, before any setTimeout.
This is why Promises appear to run "asynchronously" but before timeouts.

IMPLEMENTING PROMISES:
The core insight: store handlers and call them when state changes.
For async resolution: handlers might be attached BEFORE resolution.
Solution: store pending handlers, flush them when resolved.`,
        code_example: `// Build Promise from scratch — understanding every piece
class MyPromise {
  #state = 'pending';
  #value = undefined;
  #handlers = [];

  constructor(executor) {
    const resolve = (value) => {
      if (this.#state !== 'pending') return;
      
      // If resolving with a thenable, follow it
      if (value && typeof value.then === 'function') {
        value.then(resolve, reject);
        return;
      }
      
      this.#state = 'fulfilled';
      this.#value = value;
      this.#runHandlers();
    };

    const reject = (reason) => {
      if (this.#state !== 'pending') return;
      this.#state = 'rejected';
      this.#value = reason;
      this.#runHandlers();
    };

    try {
      executor(resolve, reject);
    } catch (err) {
      reject(err);
    }
  }

  #runHandlers() {
    if (this.#state === 'pending') return;
    
    this.#handlers.forEach(({ onFulfilled, onRejected, resolve, reject }) => {
      // Run as microtask
      queueMicrotask(() => {
        const handler = this.#state === 'fulfilled' ? onFulfilled : onRejected;
        if (!handler) {
          // Pass through if no handler for this state
          this.#state === 'fulfilled' ? resolve(this.#value) : reject(this.#value);
          return;
        }
        try {
          resolve(handler(this.#value));
        } catch (err) {
          reject(err);
        }
      });
    });
    
    this.#handlers = [];
  }

  then(onFulfilled, onRejected) {
    return new MyPromise((resolve, reject) => {
      this.#handlers.push({ onFulfilled, onRejected, resolve, reject });
      this.#runHandlers(); // in case already settled
    });
  }

  catch(onRejected) {
    return this.then(undefined, onRejected);
  }

  finally(onFinally) {
    return this.then(
      (value) => { onFinally(); return value; },
      (reason) => { onFinally(); throw reason; }
    );
  }

  // Static methods
  static resolve(value) {
    return new MyPromise((resolve) => resolve(value));
  }

  static reject(reason) {
    return new MyPromise((_, reject) => reject(reason));
  }

  static all(promises) {
    return new MyPromise((resolve, reject) => {
      if (promises.length === 0) return resolve([]);
      const results = [];
      let remaining = promises.length;
      
      promises.forEach((p, i) => {
        MyPromise.resolve(p).then((value) => {
          results[i] = value;
          if (--remaining === 0) resolve(results);
        }).catch(reject);
      });
    });
  }

  static race(promises) {
    return new MyPromise((resolve, reject) => {
      promises.forEach(p => MyPromise.resolve(p).then(resolve).catch(reject));
    });
  }
}

// Test it!
const p = new MyPromise((resolve) => setTimeout(() => resolve(42), 100));
p.then(v => v * 2).then(v => console.log(v)); // 84

MyPromise.all([
  MyPromise.resolve(1),
  MyPromise.resolve(2),
  MyPromise.resolve(3),
]).then(console.log); // [1, 2, 3]`,
        interview_questions: `Q1: Can you implement a basic Promise?
A: [Use the code above]. Key parts: state machine (pending/fulfilled/rejected), handler queue for async resolution, .then() returning new Promise, queueMicrotask for async handlers.

Q2: Why do Promise handlers run as microtasks?
A: Even Promise.resolve().then(fn) is async. If handlers ran synchronously, code after .then() would run AFTER the handler, making reasoning about order harder. Microtask queue: runs after current task, before next setTimeout.

Q3: What happens if you return a Promise inside .then()?
A: The outer Promise waits for the inner one to resolve. This is called "assimilation" — then() automatically follows thenables. This is what makes promise chaining work correctly.

Q4: What does Promise.all do if one promise rejects?
A: Immediately rejects with the first rejection reason. Other promises continue running but their results are ignored. For "wait for all regardless of failures", use Promise.allSettled.`,
        common_mistakes: `• Thinking Promise.resolve() is synchronous — it always runs .then() as microtask
• Not understanding that .then() returns a NEW promise (enabling chaining)
• Forgetting Promise.all fails-fast (use allSettled for independent promises)
• Creating promises without handling rejection (unhandled rejection = crash)`,
      },
    ];

    for (const c of concepts) {
      const topicId = topicIds[c.topic];
      if (!topicId) { console.log(`Topic not found: ${c.topic}`); continue; }
      await client.query(
        `INSERT INTO js_concepts (topic_id, title, slug, difficulty, order_index, description, theory, code_example, common_mistakes, interview_questions)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [topicId, c.title, c.slug, c.difficulty, c.order_index,
         c.description, c.theory, c.code_example, c.common_mistakes, c.interview_questions]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ JS Part 3 seeded — ${concepts.length} more concepts`);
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
