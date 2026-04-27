const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Add solution_approach column to js_concepts too
    await client.query(`ALTER TABLE js_concepts ADD COLUMN IF NOT EXISTS solution_approach TEXT`);

    const concepts = [
      {
        slug: 'usestate-useeffect',
        theory: `useState and useEffect — The Two Most Important React Hooks
════════════════════════════════════════════════════════════

PART 1: useState — Managing State in Functional Components
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WHAT IS STATE?
State is data that changes over time and causes the component to re-render.
Think of state as your component's "memory".

Without state: component always shows same thing (like a static webpage)
With state: component reacts to user interactions, data loading, time passing

SYNTAX:
const [value, setValue] = useState(initialValue);
- value: current state value
- setValue: function to update state (triggers re-render)
- initialValue: what state starts as

IMPORTANT RULES ABOUT STATE UPDATES:
1. State updates are ASYNCHRONOUS
   setValue(newValue);
   console.log(value); // STILL shows old value! React hasn't re-rendered yet
   
2. State updates TRIGGER RE-RENDER
   Every time you call setValue(), React re-renders the component
   
3. Use FUNCTIONAL UPDATES when new state depends on old state:
   setCount(count + 1); // DANGEROUS if called multiple times quickly
   setCount(prev => prev + 1); // SAFE - always uses current value

4. State updates in same event are BATCHED (React 18):
   setName('Alice');
   setAge(25);
   // Only ONE re-render happens, not two

UPDATING OBJECTS AND ARRAYS IN STATE:
React uses shallow comparison. You must create NEW reference!

WRONG - mutating directly:
state.name = 'Alice'; // React doesn't detect this change!
setState(state); // won't re-render!

RIGHT - create new object:
setState({ ...state, name: 'Alice' }); // spread creates new object

WRONG - mutating array:
state.items.push(newItem); // mutates original!

RIGHT - create new array:
setState(prev => [...prev, newItem]); // new array

LAZY INITIALIZATION:
If initial value is expensive to compute:
const [data, setData] = useState(() => expensiveCompute()); // function runs once only

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PART 2: useEffect — Handling Side Effects
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WHAT IS A SIDE EFFECT?
Anything that affects something outside the component:
- Fetching data from API
- Subscribing to events
- Setting up timers
- Manually changing DOM
- Logging

WHY SEPARATE EFFECTS?
React's render function should be PURE (same output for same input, no side effects).
Effects are where impure code lives.

SYNTAX:
useEffect(() => {
  // side effect code
  return () => { // optional cleanup
    // runs before next effect OR component unmounts
  };
}, [dependencies]); // dependency array

THREE MODES:
1. No dependency array → runs after EVERY render (dangerous!)
   useEffect(() => { document.title = 'Page'; });

2. Empty array [] → runs ONCE after mount (like componentDidMount)
   useEffect(() => { fetchData(); }, []);

3. With dependencies → runs when dependencies change
   useEffect(() => { fetchUser(userId); }, [userId]);

THE DEPENDENCY ARRAY:
Include EVERY variable from component used inside the effect.
ESLint plugin (react-hooks/exhaustive-deps) tells you when you miss one.
Missing a dependency = STALE CLOSURE BUG

STALE CLOSURE — THE MOST COMMON BUG:
useEffect(() => {
  const id = setInterval(() => {
    console.log(count); // always prints 0! count is captured at mount
    setCount(count + 1); // always sets to 1!
  }, 1000);
  return () => clearInterval(id);
}, []); // [] means capture count = 0 forever

FIX: Use functional update or add count to deps:
setCount(prev => prev + 1); // doesn't need count from closure

CLEANUP FUNCTION:
Prevents memory leaks. Runs when:
- Component unmounts
- Before the effect runs again (due to deps change)

useEffect(() => {
  const subscription = subscribe(handler);
  return () => subscription.unsubscribe(); // cleanup!
}, []);

WITHOUT CLEANUP: subscription keeps running after component unmounts
= memory leak, errors in console ("Can't update state of unmounted component")`,

        solution_approach: `PRACTICAL SOLUTIONS — useState and useEffect
══════════════════════════════════════════════

SOLUTION 1: Counter with step
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Counter() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  
  return (
    <div>
      <p>Count: {count}</p>
      <input 
        type="number" 
        value={step} 
        onChange={e => setStep(Number(e.target.value))} 
      />
      <button onClick={() => setCount(prev => prev + step)}>+</button>
      <button onClick={() => setCount(prev => prev - step)}>-</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

SOLUTION 2: Data fetching with loading/error states
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    let cancelled = false; // prevent race condition
    
    setLoading(true);
    setError(null);
    
    fetch(\`/api/users/\${userId}\`)
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then(data => {
        if (!cancelled) { // don't update if component unmounted
          setUser(data);
          setLoading(false);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });
    
    return () => { cancelled = true; }; // cleanup
  }, [userId]); // re-fetch when userId changes
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!user) return null;
  
  return <div>{user.name}</div>;
}

SOLUTION 3: Real-time timer
━━━━━━━━━━━━━━━━━━━━━━━━━━━
function Timer() {
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  
  useEffect(() => {
    if (!isRunning) return; // don't start if paused
    
    const id = setInterval(() => {
      setSeconds(prev => prev + 1); // functional update - no stale closure
    }, 1000);
    
    return () => clearInterval(id); // cleanup when paused or unmounted
  }, [isRunning]); // re-run effect when isRunning changes
  
  return (
    <div>
      <p>{seconds}s</p>
      <button onClick={() => setIsRunning(r => !r)}>
        {isRunning ? 'Pause' : 'Start'}
      </button>
      <button onClick={() => { setIsRunning(false); setSeconds(0); }}>
        Reset
      </button>
    </div>
  );
}

SOLUTION 4: Form with validation
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function LoginForm() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  
  const updateField = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    // Clear error when user starts typing
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
  };
  
  const validate = () => {
    const newErrors = {};
    if (!form.email.includes('@')) newErrors.email = 'Invalid email';
    if (form.password.length < 6) newErrors.password = 'Min 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setSubmitting(true);
    try {
      await loginAPI(form.email, form.password);
      // redirect on success
    } catch (err) {
      setErrors({ api: err.message });
    } finally {
      setSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input value={form.email} onChange={updateField('email')} />
      {errors.email && <span>{errors.email}</span>}
      <input type="password" value={form.password} onChange={updateField('password')} />
      {errors.password && <span>{errors.password}</span>}
      {errors.api && <span>{errors.api}</span>}
      <button disabled={submitting}>
        {submitting ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}`,
      },

      {
        slug: 'usecallback-usememo',
        theory: `useCallback, useMemo and React.memo — Performance Optimization
════════════════════════════════════════════════════════════

THE CORE PROBLEM:
In React, EVERY render creates new function references and object references.
This matters because React.memo compares props by reference.
New reference = looks like "changed" to React = unnecessary re-render.

UNDERSTANDING REFERENCES IN JAVASCRIPT:
// Primitives: compared by VALUE
5 === 5 → true
'hello' === 'hello' → true

// Objects/Functions: compared by REFERENCE (memory address)
{} === {} → false! (different objects in memory)
(() => {}) === (() => {}) → false! (different functions)

// This means:
function Parent() {
  const handleClick = () => console.log('clicked'); // NEW function every render!
  return <Child onClick={handleClick} />; // Child always sees "new" prop
}
// Even if Parent renders for unrelated reason, Child also re-renders!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
React.memo — Memoizing a Component
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

React.memo wraps a component and prevents re-render if props haven't changed.
Compares props using shallow equality (Object.is for each prop).

const MemoizedChild = React.memo(function Child({ name, onClick }) {
  console.log('Child rendered');
  return <button onClick={onClick}>{name}</button>;
});

Now Child only re-renders if name or onClick actually changes.
BUT: if Parent creates new onClick function every render → still re-renders!
Solution: use useCallback for the function.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
useCallback — Memoizing a Function
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

useCallback(fn, deps) returns the SAME function reference across renders.
Only creates new function when dependencies change.

// Without useCallback - new function every render
const handleClick = () => doSomething(id);

// With useCallback - same function reference (unless id changes)
const handleClick = useCallback(() => doSomething(id), [id]);

WHEN useCallback IS USEFUL:
✅ Function passed to React.memo wrapped component
✅ Function used as useEffect dependency
✅ Function passed to child that is expensive to render

WHEN useCallback IS NOT USEFUL (over-optimization):
❌ Function not passed to memoized component (no benefit)
❌ Component that always re-renders anyway
❌ Trivial computations (memoization overhead > savings)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
useMemo — Memoizing a Value
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

useMemo(fn, deps) computes a value once and returns cached result.
Only recomputes when dependencies change.

// Without useMemo - sorts 10,000 items on EVERY render
const sortedList = items.sort((a, b) => a.price - b.price);

// With useMemo - only sorts when items changes
const sortedList = useMemo(
  () => [...items].sort((a, b) => a.price - b.price),
  [items]
);

WHEN useMemo IS USEFUL:
✅ Expensive computation (sorting large arrays, complex math)
✅ Creating objects that are passed to memoized children
✅ Derived state from props that is used in multiple places

WHEN useMemo IS NOT USEFUL:
❌ Simple calculations (a + b is faster without memoization)
❌ Values that change on every render anyway

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
THE GOLDEN RULE OF OPTIMIZATION:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PROFILE FIRST, OPTIMIZE SECOND.

React DevTools Profiler shows which components re-render and why.
Only add useCallback/useMemo when you have a measured performance problem.

Most apps are fast enough without manual memoization.
Premature optimization = harder to read code for no benefit.

THE DEPENDENCY ARRAY TRAP:
Objects and arrays in deps are compared by reference:
const options = { page, limit }; // new object every render!
useEffect(() => fetchData(options), [options]); // runs every render!

Fix:
useEffect(() => fetchData({ page, limit }), [page, limit]); // primitives ✅
// OR
const options = useMemo(() => ({ page, limit }), [page, limit]); // memoized ✅`,

        solution_approach: `PRACTICAL SOLUTIONS — useCallback and useMemo
═══════════════════════════════════════════════

SOLUTION 1: Preventing unnecessary child re-renders
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Parent that manages todos
function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all');
  const [inputValue, setInputValue] = useState('');
  
  // Without useCallback: new function every render → TodoItem always re-renders
  // With useCallback: same function reference (unless setTodos changes, which it never does)
  const handleDelete = useCallback((id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  }, []); // no deps because setTodos is stable
  
  const handleToggle = useCallback((id) => {
    setTodos(prev => prev.map(todo => 
      todo.id === id ? { ...todo, done: !todo.done } : todo
    ));
  }, []);
  
  // useMemo for expensive filtering
  const filteredTodos = useMemo(() => {
    console.log('Filtering todos...'); // only runs when todos or filter changes
    if (filter === 'all') return todos;
    if (filter === 'done') return todos.filter(t => t.done);
    return todos.filter(t => !t.done);
  }, [todos, filter]);
  
  const addTodo = () => {
    if (!inputValue.trim()) return;
    setTodos(prev => [...prev, { id: Date.now(), text: inputValue, done: false }]);
    setInputValue('');
  };
  
  return (
    <div>
      <input value={inputValue} onChange={e => setInputValue(e.target.value)} />
      <button onClick={addTodo}>Add</button>
      <select value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="all">All</option>
        <option value="done">Done</option>
        <option value="pending">Pending</option>
      </select>
      <div>{filteredTodos.map(todo => (
        <TodoItem 
          key={todo.id} 
          todo={todo} 
          onDelete={handleDelete}  // same reference!
          onToggle={handleToggle}  // same reference!
        />
      ))}</div>
    </div>
  );
}

// React.memo prevents re-render when props haven't changed
const TodoItem = React.memo(function TodoItem({ todo, onDelete, onToggle }) {
  console.log('TodoItem rendered:', todo.text); // only when this todo changes
  return (
    <div style={{ textDecoration: todo.done ? 'line-through' : 'none' }}>
      <span onClick={() => onToggle(todo.id)}>{todo.text}</span>
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </div>
  );
});

SOLUTION 2: Expensive calculation with useMemo
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function ProductCatalog({ products, sortBy, searchTerm }) {
  
  // Without useMemo: runs on every render (even when unrelated state changes)
  const processedProducts = useMemo(() => {
    // Step 1: filter
    const filtered = products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // Step 2: sort
    return filtered.sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [products, sortBy, searchTerm]); // only recompute when these change
  
  return (
    <div>
      <p>{processedProducts.length} products found</p>
      {processedProducts.map(p => <ProductCard key={p.id} product={p} />)}
    </div>
  );
}

SOLUTION 3: useCallback in custom hooks
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function useApi(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Stable function reference - won't cause infinite loops in useEffect
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(endpoint);
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [endpoint]); // re-create only when endpoint changes
  
  useEffect(() => {
    fetchData();
  }, [fetchData]); // fetchData as dep is safe because it's memoized
  
  return { data, loading, refetch: fetchData };
}`,
      },

      {
        slug: 'closures',
        solution_approach: `PRACTICAL SOLUTIONS — Closures
══════════════════════════════

SOLUTION 1: Private counter with closure
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function createCounter(initialValue = 0, step = 1) {
  let count = initialValue; // private variable
  let history = []; // private history
  
  return {
    increment() { 
      history.push(count);
      count += step; 
      return count; 
    },
    decrement() { 
      history.push(count);
      count -= step; 
      return count; 
    },
    reset() { count = initialValue; history = []; },
    getCount() { return count; },
    undo() { 
      if (history.length === 0) return count;
      count = history.pop(); 
      return count; 
    },
    getHistory() { return [...history]; } // return copy, not reference
  };
}

const counter = createCounter(10, 2);
console.log(counter.increment()); // 12
console.log(counter.increment()); // 14
console.log(counter.undo());      // 12
console.log(counter.count);       // undefined - private!

SOLUTION 2: Once function (runs only once)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function once(fn) {
  let called = false; // closure variable
  let result;
  
  return function(...args) {
    if (!called) {
      result = fn.apply(this, args);
      called = true;
    }
    return result; // always return same result
  };
}

const initializeApp = once(() => {
  console.log('App initialized!');
  return { initialized: true };
});

initializeApp(); // "App initialized!"
initializeApp(); // nothing (called is true)
initializeApp(); // nothing
// Very useful for initialization code that must run exactly once

SOLUTION 3: Partial Application with closure
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function multiply(a) {
  return function(b) {
    return a * b; // 'a' captured in closure
  };
}

const double = multiply(2);   // a = 2, remembered
const triple = multiply(3);   // a = 3, remembered
const times10 = multiply(10); // a = 10, remembered

console.log(double(5));  // 10
console.log(triple(5));  // 15
console.log(times10(5)); // 50

// Real use case: pre-configured functions
function makeRequest(baseURL) {
  return function(endpoint, options = {}) {
    return fetch(baseURL + endpoint, {
      headers: { 'Authorization': 'Bearer token' },
      ...options
    });
  };
}

const api = makeRequest('https://api.example.com');
api('/users');        // fetches https://api.example.com/users
api('/posts');        // fetches https://api.example.com/posts
api('/users', { method: 'POST', body: JSON.stringify(data) });

SOLUTION 4: Module pattern (before ES6 modules)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const ShoppingCart = (function() {
  // private
  let items = [];
  let discount = 0;
  
  function calculateTotal() {
    return items.reduce((sum, item) => sum + item.price * item.qty, 0);
  }
  
  // public API
  return {
    addItem(item) { items.push(item); },
    removeItem(id) { items = items.filter(i => i.id !== id); },
    applyDiscount(pct) { discount = pct; },
    checkout() {
      const total = calculateTotal();
      return total - (total * discount / 100);
    },
    getItemCount() { return items.length; }
  };
})(); // IIFE - runs immediately

ShoppingCart.addItem({ id: 1, name: 'Phone', price: 10000, qty: 1 });
ShoppingCart.applyDiscount(10);
console.log(ShoppingCart.checkout()); // 9000
console.log(ShoppingCart.items);      // undefined - private!`,
      },

      {
        slug: 'promises-async-await',
        solution_approach: `PRACTICAL SOLUTIONS — Promises and async/await
══════════════════════════════════════════════

SOLUTION 1: Sequential vs Parallel (most asked!)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// SEQUENTIAL - each waits for previous (SLOW - 3 seconds total)
async function loadProfileSequential(userId) {
  const user = await fetchUser(userId);       // 1 second
  const posts = await fetchPosts(userId);     // 1 second  
  const friends = await fetchFriends(userId); // 1 second
  return { user, posts, friends };
}

// PARALLEL - all start at same time (FAST - ~1 second total)
async function loadProfileParallel(userId) {
  const [user, posts, friends] = await Promise.all([
    fetchUser(userId),       // starts immediately
    fetchPosts(userId),      // starts immediately
    fetchFriends(userId),    // starts immediately
  ]);
  return { user, posts, friends };
}

// PARALLEL with independent error handling
async function loadProfileSafe(userId) {
  const results = await Promise.allSettled([
    fetchUser(userId),
    fetchPosts(userId),
    fetchFriends(userId),
  ]);
  
  return {
    user: results[0].status === 'fulfilled' ? results[0].value : null,
    posts: results[1].status === 'fulfilled' ? results[1].value : [],
    friends: results[2].status === 'fulfilled' ? results[2].value : [],
  };
}

SOLUTION 2: Retry with exponential backoff
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
async function fetchWithRetry(url, maxRetries = 3) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
      return await response.json();
    } catch (err) {
      if (attempt === maxRetries) throw err; // last attempt, give up
      
      const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
      console.log(\`Attempt \${attempt} failed. Retrying in \${delay}ms...\`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
}

// Usage
try {
  const data = await fetchWithRetry('/api/data', 3);
  console.log(data);
} catch (err) {
  console.error('All retries failed:', err);
}

SOLUTION 3: Promise with timeout
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function withTimeout(promise, ms, message = 'Request timed out') {
  const timeout = new Promise((_, reject) => 
    setTimeout(() => reject(new Error(message)), ms)
  );
  return Promise.race([promise, timeout]);
}

// Usage
try {
  const data = await withTimeout(
    fetch('/api/slow-endpoint'),
    5000,  // 5 second timeout
    'API took too long'
  );
} catch (err) {
  if (err.message === 'API took too long') {
    // handle timeout specifically
  }
}

SOLUTION 4: Queue of async tasks (concurrency limit)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// Process array of items, but max 3 at a time
async function processWithConcurrencyLimit(items, asyncFn, limit = 3) {
  const results = [];
  
  for (let i = 0; i < items.length; i += limit) {
    const batch = items.slice(i, i + limit);
    const batchResults = await Promise.all(batch.map(asyncFn));
    results.push(...batchResults);
    console.log(\`Processed batch \${Math.floor(i/limit) + 1}\`);
  }
  
  return results;
}

// Example: resize 100 images, 3 at a time
const images = Array.from({ length: 100 }, (_, i) => \`image_\${i}.jpg\`);
const resized = await processWithConcurrencyLimit(
  images,
  async (img) => resizeImage(img), // your async function
  3 // max 3 concurrent
);`,
      },
    ];

    for (const c of concepts) {
      if (c.theory) {
        await client.query(
          `UPDATE js_concepts SET theory = $1 WHERE slug = $2`,
          [c.theory, c.slug]
        );
      }
      if (c.solution_approach) {
        await client.query(
          `UPDATE js_concepts SET solution_approach = $1 WHERE slug = $2`,
          [c.solution_approach, c.slug]
        );
      }
      console.log(`✅ Updated: ${c.slug}`);
    }

    await client.query('COMMIT');
    console.log('\n✅ React/JS complete solutions added');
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
