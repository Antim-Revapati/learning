const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const topics = [
      { name: 'OOP Principles', slug: 'lld-oop', order_index: 1, description: 'SOLID, DRY, KISS — the foundation of every LLD interview.' },
      { name: 'Design Patterns — Creational', slug: 'lld-creational', order_index: 2, description: 'Singleton, Factory, Abstract Factory, Builder, Prototype.' },
      { name: 'Design Patterns — Structural', slug: 'lld-structural', order_index: 3, description: 'Adapter, Bridge, Composite, Decorator, Facade, Proxy.' },
      { name: 'Design Patterns — Behavioral', slug: 'lld-behavioral', order_index: 4, description: 'Observer, Strategy, Command, Iterator, State, Template Method.' },
      { name: 'Classic LLD Problems', slug: 'lld-classic', order_index: 5, description: 'Top asked LLD problems at FAANG — Parking Lot, Elevator, Chess, etc.' },
      { name: 'Concurrency & Threading', slug: 'lld-concurrency', order_index: 6, description: 'Thread safety, locks, semaphores, producer-consumer, deadlock.' },
    ];

    const topicIds = {};
    for (const t of topics) {
      const res = await client.query(
        `INSERT INTO lld_topics (name, slug, description, order_index)
         VALUES ($1,$2,$3,$4) ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
        [t.name, t.slug, t.description, t.order_index]
      );
      topicIds[t.slug] = res.rows[0].id;
    }

    const questions = [
      // ── OOP PRINCIPLES ──────────────────────────────────────
      {
        topic: 'lld-oop',
        title: 'SOLID Principles with Real Examples',
        slug: 'solid-principles',
        difficulty: 'Medium',
        order_index: 1,
        companies: ['Amazon', 'Google', 'Microsoft', 'Meta'],
        description: 'Master the 5 SOLID principles with concrete Java/JavaScript examples. This is asked in almost every LLD interview to check your design thinking.',
        requirements: `Explain and implement each of the 5 SOLID principles:
1. Single Responsibility Principle (SRP)
2. Open/Closed Principle (OCP)
3. Liskov Substitution Principle (LSP)
4. Interface Segregation Principle (ISP)
5. Dependency Inversion Principle (DIP)`,
        key_concepts: `S — Single Responsibility: A class should have only ONE reason to change.
Bad: UserService handles both auth AND email sending.
Good: AuthService handles auth, EmailService handles emails.

O — Open/Closed: Open for extension, closed for modification.
Bad: Add if/else for each new shape to calculate area.
Good: Each shape implements an Area interface.

L — Liskov Substitution: Subclass should be usable wherever parent is used.
Bad: Square extends Rectangle but breaks when width != height.
Good: Both implement a Shape interface independently.

I — Interface Segregation: Don't force classes to implement unused methods.
Bad: Animal interface has fly(), swim(), run() — penguins can't fly.
Good: Flyable, Swimmable, Runnable as separate interfaces.

D — Dependency Inversion: Depend on abstractions, not concretions.
Bad: OrderService directly creates MySQLDatabase instance.
Good: OrderService depends on IDatabase interface, inject any DB.`,
        class_diagram: `// S — Single Responsibility
class User { name; email; password; }
class UserRepository { save(user); findById(id); }  // only DB ops
class EmailService { sendWelcome(user); }            // only emails
class AuthService { login(email, pass); logout(); }  // only auth

// O — Open/Closed  
interface Shape { area(): number; }
class Circle implements Shape { area() { return π * r²; } }
class Rectangle implements Shape { area() { return w * h; } }
// To add Triangle — just add new class, don't modify existing

// D — Dependency Inversion
interface IDatabase { save(data); find(id); }
class MySQLDatabase implements IDatabase { ... }
class MongoDB implements IDatabase { ... }
class OrderService {
  constructor(private db: IDatabase) {}  // inject dependency
}`,
        example_code: `// SOLID Example in JavaScript

// ❌ BAD — Violates SRP (UserService does too much)
class UserService {
  createUser(data) { /* create user */ }
  sendWelcomeEmail(user) { /* send email */ }  // not its job
  generateReport(users) { /* generate report */ }  // not its job
}

// ✅ GOOD — Each class has ONE responsibility
class UserRepository {
  async create(data) {
    return await db.query('INSERT INTO users...', data);
  }
  async findById(id) {
    return await db.query('SELECT * FROM users WHERE id = $1', [id]);
  }
}

class EmailService {
  async sendWelcome(user) {
    await mailer.send({ to: user.email, subject: 'Welcome!' });
  }
}

class UserController {
  constructor(userRepo, emailService) {
    this.userRepo = userRepo;
    this.emailService = emailService;
  }
  
  async register(data) {
    const user = await this.userRepo.create(data);
    await this.emailService.sendWelcome(user);
    return user;
  }
}

// ✅ Open/Closed — Add new payment without modifying existing
class PaymentProcessor {
  process(payment) { throw new Error('Implement me'); }
}

class CreditCardPayment extends PaymentProcessor {
  process(payment) { /* credit card logic */ }
}

class UPIPayment extends PaymentProcessor {
  process(payment) { /* UPI logic */ }
}

// To add Crypto — just new class, don't touch existing ones
class CryptoPayment extends PaymentProcessor {
  process(payment) { /* crypto logic */ }
}`
      },

      {
        topic: 'lld-oop',
        title: 'Abstract Classes vs Interfaces — When to use which?',
        slug: 'abstract-vs-interface',
        difficulty: 'Easy',
        order_index: 2,
        companies: ['Amazon', 'Google', 'Microsoft'],
        description: 'One of the most common interview questions. Understand the difference deeply with real use cases.',
        requirements: `Explain:
1. What is an abstract class? When to use?
2. What is an interface? When to use?
3. Can a class implement multiple interfaces?
4. Real world examples of each`,
        key_concepts: `Abstract Class:
- Has both abstract AND concrete methods
- Can have constructor, instance variables, state
- Use when: classes share common code (IS-A relationship)
- Single inheritance only

Interface:
- Only method signatures (contract)
- No state, no constructor
- Use when: defining capability/behavior (CAN-DO relationship)
- Multiple inheritance supported

Decision rule:
- "Is a ___" → Abstract class (Dog IS AN Animal)
- "Can do ___" → Interface (Bird CAN FLY, Plane CAN FLY)

Real examples:
- AbstractList in Java (abstract class) — common list operations
- Serializable in Java (interface) — capability to serialize
- Comparable (interface) — capability to compare`,
        class_diagram: `// Abstract Class — shared behavior
abstract class Animal {
  name: string;
  constructor(name: string) { this.name = name; }
  
  breathe() { console.log('breathing...'); }  // concrete — shared
  abstract makeSound(): void;  // abstract — each animal implements differently
}

class Dog extends Animal {
  makeSound() { console.log('Woof!'); }
}

// Interfaces — capabilities
interface Flyable { fly(): void; }
interface Swimmable { swim(): void; }
interface Runnable { run(): void; }

class Duck extends Animal implements Flyable, Swimmable {
  makeSound() { console.log('Quack!'); }
  fly() { console.log('Duck flying'); }
  swim() { console.log('Duck swimming'); }
}`,
        example_code: `// Real world: Payment system

// Abstract class — all payments share some behavior
abstract class Payment {
  protected amount: number;
  protected currency: string;
  
  constructor(amount: number, currency: string) {
    this.amount = amount;
    this.currency = currency;
  }
  
  // Shared concrete method
  validate(): boolean {
    return this.amount > 0 && this.currency.length === 3;
  }
  
  // Each payment type implements differently
  abstract process(): Promise<boolean>;
  abstract refund(): Promise<boolean>;
}

// Interface — additional capabilities
interface Recurring {
  scheduleNext(date: Date): void;
  cancel(): void;
}

interface Refundable {
  refund(amount: number): Promise<boolean>;
  getRefundStatus(id: string): string;
}

class CreditCardPayment extends Payment implements Recurring, Refundable {
  async process() { /* credit card API */ return true; }
  async refund(amount: number) { /* refund API */ return true; }
  scheduleNext(date: Date) { /* schedule */ }
  cancel() { /* cancel subscription */ }
  getRefundStatus(id: string) { return 'pending'; }
}`
      },

      {
        topic: 'lld-oop',
        title: 'Composition vs Inheritance — Why Composition Wins',
        slug: 'composition-vs-inheritance',
        difficulty: 'Medium',
        order_index: 3,
        companies: ['Google', 'Meta', 'Netflix', 'Uber'],
        description: '"Favor composition over inheritance" — a fundamental OOP rule. Know when to use each and why composition is usually better.',
        requirements: `1. Explain inheritance and its problems
2. Explain composition and how it solves those problems
3. Show a real example where inheritance fails and composition wins
4. When IS inheritance the right choice?`,
        key_concepts: `Inheritance problems:
- Tight coupling — subclass depends on parent's internals
- Fragile base class — parent change breaks all children
- Deep hierarchies become unmaintainable
- "Gorilla banana" problem — you wanted banana, got the gorilla and the jungle

Composition advantages:
- Loose coupling — components are independent
- Easy to swap behavior at runtime
- Reuse across unrelated classes
- Testable — mock individual components

Rule of thumb:
- Inheritance: IS-A relationship that truly holds at ALL times
- Composition: HAS-A or CAN-DO relationship`,
        class_diagram: `// BAD — Inheritance hierarchy getting messy
class Animal { eat() {} }
class FlyingAnimal extends Animal { fly() {} }
class SwimmingAnimal extends Animal { swim() {} }
// Duck can do both — which does it extend??
// What about FlyingSwimmingAnimal? 

// GOOD — Composition
interface FlyBehavior { fly(): void; }
interface SwimBehavior { swim(): void; }

class FlapWings implements FlyBehavior { fly() { /* flap */ } }
class NoFly implements FlyBehavior { fly() { throw 'Cannot fly'; } }
class SwimInWater implements SwimBehavior { swim() { /* swim */ } }

class Animal {
  constructor(
    private flyBehavior: FlyBehavior,
    private swimBehavior: SwimBehavior
  ) {}
  
  performFly() { this.flyBehavior.fly(); }
  performSwim() { this.swimBehavior.swim(); }
  
  // Can change behavior at RUNTIME
  setFlyBehavior(fb: FlyBehavior) { this.flyBehavior = fb; }
}

const duck = new Animal(new FlapWings(), new SwimInWater());
const penguin = new Animal(new NoFly(), new SwimInWater());`,
        example_code: `// Real example: Logger system
// Bad with inheritance:
class Logger {
  log(msg: string) { console.log(msg); }
}
class FileLogger extends Logger {
  log(msg: string) { writeToFile(msg); }
}
class DatabaseLogger extends FileLogger {
  // What if I want BOTH file AND database? Can't!
}

// Good with composition:
interface LogWriter {
  write(msg: string): void;
}

class ConsoleWriter implements LogWriter {
  write(msg: string) { console.log(msg); }
}

class FileWriter implements LogWriter {
  write(msg: string) { appendToFile('app.log', msg); }
}

class DatabaseWriter implements LogWriter {
  write(msg: string) { db.insertLog(msg); }
}

class Logger {
  private writers: LogWriter[];
  
  constructor(...writers: LogWriter[]) {
    this.writers = writers;
  }
  
  log(msg: string) {
    const timestamped = \`[\${new Date().toISOString()}] \${msg}\`;
    this.writers.forEach(w => w.write(timestamped));
  }
}

// Use any combination!
const logger = new Logger(
  new ConsoleWriter(),
  new FileWriter(),
  new DatabaseWriter()
);`
      },

      // ── CREATIONAL PATTERNS ─────────────────────────────────
      {
        topic: 'lld-creational',
        title: 'Singleton Pattern — Thread-safe Implementation',
        slug: 'singleton-pattern',
        difficulty: 'Easy',
        order_index: 1,
        companies: ['Amazon', 'Google', 'Microsoft', 'Meta'],
        description: 'Ensure only ONE instance of a class exists. Most asked design pattern in interviews. Know lazy initialization, eager initialization, and thread-safe versions.',
        requirements: `1. Implement basic Singleton
2. Implement thread-safe Singleton (double-checked locking)
3. Implement Singleton using Enum (Java best practice)
4. Real use cases: Logger, Config, Connection Pool
5. Problems with Singleton (global state, testing difficulty)`,
        key_concepts: `When to use Singleton:
- Shared resource with single access point
- Database connection pool
- Logger instance
- Configuration manager
- Cache manager

Thread safety issue:
- Two threads check instance == null simultaneously
- Both create new instances
- Race condition!

Solutions:
1. Eager initialization — create at class load (simple but wastes memory)
2. Synchronized method — thread safe but slow (lock every call)
3. Double-checked locking — fast and thread safe
4. Enum — best practice in Java, thread safe by JVM`,
        class_diagram: `class Singleton {
  private static instance: Singleton | null = null;
  private constructor() {}  // prevent external instantiation
  
  static getInstance(): Singleton {
    if (!Singleton.instance) {
      Singleton.instance = new Singleton();
    }
    return Singleton.instance;
  }
  
  doSomething() { /* ... */ }
}`,
        example_code: `// 1. Basic Singleton (not thread-safe)
class Logger {
  private static instance: Logger | null = null;
  private logs: string[] = [];
  
  private constructor() {}
  
  static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }
  
  log(message: string): void {
    const timestamp = new Date().toISOString();
    this.logs.push(\`[\${timestamp}] \${message}\`);
    console.log(\`[\${timestamp}] \${message}\`);
  }
  
  getLogs(): string[] {
    return [...this.logs];
  }
}

// Usage
const logger1 = Logger.getInstance();
const logger2 = Logger.getInstance();
console.log(logger1 === logger2); // true — same instance!

// 2. Database Connection Pool Singleton
class DatabasePool {
  private static instance: DatabasePool | null = null;
  private pool: Connection[] = [];
  private maxConnections = 10;
  
  private constructor() {
    // Initialize connection pool
    for (let i = 0; i < this.maxConnections; i++) {
      this.pool.push(new Connection());
    }
  }
  
  static getInstance(): DatabasePool {
    if (!DatabasePool.instance) {
      DatabasePool.instance = new DatabasePool();
    }
    return DatabasePool.instance;
  }
  
  getConnection(): Connection {
    const conn = this.pool.find(c => !c.isInUse());
    if (!conn) throw new Error('No available connections');
    conn.markInUse();
    return conn;
  }
  
  releaseConnection(conn: Connection): void {
    conn.markAvailable();
  }
}

// 3. Configuration Manager Singleton
class Config {
  private static instance: Config;
  private settings: Map<string, string> = new Map();
  
  private constructor() {
    // Load from env or config file
    this.settings.set('DB_HOST', process.env.DB_HOST || 'localhost');
    this.settings.set('PORT', process.env.PORT || '5000');
    this.settings.set('JWT_SECRET', process.env.JWT_SECRET || '');
  }
  
  static getInstance(): Config {
    if (!Config.instance) Config.instance = new Config();
    return Config.instance;
  }
  
  get(key: string): string {
    return this.settings.get(key) || '';
  }
}`
      },

      {
        topic: 'lld-creational',
        title: 'Factory Method Pattern',
        slug: 'factory-pattern',
        difficulty: 'Easy',
        order_index: 2,
        companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Adobe'],
        description: 'Create objects without specifying the exact class. Decouple object creation from usage. Foundation for many other patterns.',
        requirements: `1. Simple Factory (not a real pattern but useful)
2. Factory Method pattern
3. Abstract Factory pattern
4. When to use Factory vs direct instantiation
5. Real examples: Button factory, Payment factory, Logger factory`,
        key_concepts: `Simple Factory: One class creates objects — not a real GoF pattern
Factory Method: Subclasses decide which class to instantiate
Abstract Factory: Creates families of related objects

Use Factory when:
- You don't know in advance which class to instantiate
- You want to centralize object creation logic
- Easy to add new types without changing existing code

Key insight: Client code never uses 'new' directly
It asks the factory — "give me a payment processor"
The factory decides which concrete class to return`,
        class_diagram: `// Factory Method
abstract class Notification {
  abstract send(message: string): void;
  
  // Template method
  notify(message: string) {
    this.format(message);
    this.send(message);
  }
  
  format(message: string) { /* default formatting */ }
}

class EmailNotification extends Notification {
  send(message: string) { /* send email */ }
}
class SMSNotification extends Notification {
  send(message: string) { /* send SMS */ }
}
class PushNotification extends Notification {
  send(message: string) { /* send push */ }
}

class NotificationFactory {
  static create(type: string): Notification {
    switch(type) {
      case 'email': return new EmailNotification();
      case 'sms': return new SMSNotification();
      case 'push': return new PushNotification();
      default: throw new Error('Unknown notification type');
    }
  }
}`,
        example_code: `// Real example: Database driver factory

// Abstract product
interface DatabaseDriver {
  connect(url: string): Promise<void>;
  query(sql: string, params: any[]): Promise<any[]>;
  disconnect(): Promise<void>;
}

// Concrete products
class MySQLDriver implements DatabaseDriver {
  async connect(url: string) { console.log('MySQL connected:', url); }
  async query(sql: string, params: any[]) { return []; }
  async disconnect() { console.log('MySQL disconnected'); }
}

class PostgreSQLDriver implements DatabaseDriver {
  async connect(url: string) { console.log('PostgreSQL connected:', url); }
  async query(sql: string, params: any[]) { return []; }
  async disconnect() { console.log('PostgreSQL disconnected'); }
}

class MongoDBDriver implements DatabaseDriver {
  async connect(url: string) { console.log('MongoDB connected:', url); }
  async query(sql: string, params: any[]) { return []; }
  async disconnect() { console.log('MongoDB disconnected'); }
}

// Factory
class DatabaseDriverFactory {
  static create(type: 'mysql' | 'postgresql' | 'mongodb'): DatabaseDriver {
    switch (type) {
      case 'mysql': return new MySQLDriver();
      case 'postgresql': return new PostgreSQLDriver();
      case 'mongodb': return new MongoDBDriver();
      default: throw new Error(\`Unsupported database: \${type}\`);
    }
  }
}

// Usage — client doesn't know about concrete classes
const dbType = process.env.DB_TYPE as 'mysql' | 'postgresql' | 'mongodb';
const driver = DatabaseDriverFactory.create(dbType);
await driver.connect(process.env.DB_URL!);
const users = await driver.query('SELECT * FROM users', []);`
      },

      {
        topic: 'lld-creational',
        title: 'Builder Pattern',
        slug: 'builder-pattern',
        difficulty: 'Medium',
        order_index: 3,
        companies: ['Amazon', 'Google', 'Microsoft'],
        description: 'Construct complex objects step by step. Avoid telescoping constructors. Makes object creation readable and flexible.',
        requirements: `1. Implement Builder with fluent interface
2. Director class (optional)
3. When to use Builder vs Constructor
4. Real examples: Query Builder, HTTP Request Builder, Pizza Builder`,
        key_concepts: `Problem it solves:
Telescoping constructor anti-pattern:
new Pizza(size, crust, sauce, cheese, pepperoni, mushrooms, olives...)

Builder solution:
new PizzaBuilder()
  .size('large')
  .crust('thin')
  .addTopping('cheese')
  .addTopping('pepperoni')
  .build()

Use Builder when:
- Object has many optional parameters
- Object construction needs multiple steps
- Same construction process creates different representations

Key insight: Separates "what" (the product) from "how" (the steps)`,
        class_diagram: `class QueryBuilder {
  private table: string = '';
  private conditions: string[] = [];
  private columns: string[] = ['*'];
  private limitVal: number | null = null;
  private orderByCol: string | null = null;
  
  from(table: string): QueryBuilder { this.table = table; return this; }
  select(...cols: string[]): QueryBuilder { this.columns = cols; return this; }
  where(condition: string): QueryBuilder { this.conditions.push(condition); return this; }
  limit(n: number): QueryBuilder { this.limitVal = n; return this; }
  orderBy(col: string): QueryBuilder { this.orderByCol = col; return this; }
  
  build(): string {
    let query = \`SELECT \${this.columns.join(', ')} FROM \${this.table}\`;
    if (this.conditions.length) query += \` WHERE \${this.conditions.join(' AND ')}\`;
    if (this.orderByCol) query += \` ORDER BY \${this.orderByCol}\`;
    if (this.limitVal) query += \` LIMIT \${this.limitVal}\`;
    return query;
  }
}`,
        example_code: `// HTTP Request Builder — real world example
class HttpRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: any;
  timeout: number;
  retries: number;
  
  private constructor(builder: HttpRequestBuilder) {
    this.method = builder.method;
    this.url = builder.url;
    this.headers = builder.headers;
    this.body = builder.body;
    this.timeout = builder.timeout;
    this.retries = builder.retries;
  }
  
  async send(): Promise<Response> {
    return fetch(this.url, {
      method: this.method,
      headers: this.headers,
      body: this.body ? JSON.stringify(this.body) : undefined,
    });
  }
  
  static builder(url: string): HttpRequestBuilder {
    return new HttpRequestBuilder(url);
  }
}

class HttpRequestBuilder {
  method: string = 'GET';
  url: string;
  headers: Record<string, string> = {};
  body: any = null;
  timeout: number = 30000;
  retries: number = 0;
  
  constructor(url: string) { this.url = url; }
  
  post(): HttpRequestBuilder { this.method = 'POST'; return this; }
  put(): HttpRequestBuilder { this.method = 'PUT'; return this; }
  delete(): HttpRequestBuilder { this.method = 'DELETE'; return this; }
  
  withHeader(key: string, value: string): HttpRequestBuilder {
    this.headers[key] = value; return this;
  }
  
  withBody(data: any): HttpRequestBuilder { this.body = data; return this; }
  withTimeout(ms: number): HttpRequestBuilder { this.timeout = ms; return this; }
  withRetries(n: number): HttpRequestBuilder { this.retries = n; return this; }
  withAuth(token: string): HttpRequestBuilder {
    return this.withHeader('Authorization', \`Bearer \${token}\`);
  }
  
  build(): HttpRequest { return new HttpRequest(this); }
}

// Clean, readable usage
const response = await HttpRequest
  .builder('https://api.example.com/users')
  .post()
  .withAuth(token)
  .withHeader('Content-Type', 'application/json')
  .withBody({ name: 'John', email: 'john@example.com' })
  .withTimeout(5000)
  .withRetries(3)
  .build()
  .send();`
      },

      // ── STRUCTURAL PATTERNS ─────────────────────────────────
      {
        topic: 'lld-structural',
        title: 'Decorator Pattern',
        slug: 'decorator-pattern',
        difficulty: 'Medium',
        order_index: 1,
        companies: ['Amazon', 'Google', 'Microsoft', 'Meta'],
        description: 'Add behavior to objects dynamically without modifying the class. More flexible than inheritance. Used heavily in middleware, I/O streams, UI components.',
        requirements: `1. Implement Decorator pattern
2. How it differs from inheritance
3. Real examples: Coffee shop, I/O streams, middleware
4. When to use`,
        key_concepts: `Decorator wraps an object to add new behavior
Key insight: Decorator implements SAME interface as the wrapped object
This allows stacking decorators (chaining)

Real Java examples:
BufferedReader(new FileReader(filename))
— FileReader reads files
— BufferedReader adds buffering (wraps FileReader)

Use Decorator when:
- You want to add behavior to individual objects, not all
- Inheritance would lead to too many subclasses
- Behaviors should be combinable`,
        class_diagram: `interface Coffee {
  cost(): number;
  description(): string;
}

class SimpleCoffee implements Coffee {
  cost() { return 10; }
  description() { return 'Simple coffee'; }
}

// Decorator base
abstract class CoffeeDecorator implements Coffee {
  constructor(protected coffee: Coffee) {}
  cost() { return this.coffee.cost(); }
  description() { return this.coffee.description(); }
}

class MilkDecorator extends CoffeeDecorator {
  cost() { return this.coffee.cost() + 5; }
  description() { return this.coffee.description() + ', milk'; }
}

class SugarDecorator extends CoffeeDecorator {
  cost() { return this.coffee.cost() + 2; }
  description() { return this.coffee.description() + ', sugar'; }
}`,
        example_code: `// Real example: Middleware / Request Pipeline

interface RequestHandler {
  handle(request: Request): Response;
}

class BaseHandler implements RequestHandler {
  handle(request: Request): Response {
    return { status: 200, body: 'OK' };
  }
}

// Decorator base
abstract class HandlerDecorator implements RequestHandler {
  constructor(protected handler: RequestHandler) {}
  handle(request: Request): Response {
    return this.handler.handle(request);
  }
}

// Auth decorator
class AuthDecorator extends HandlerDecorator {
  handle(request: Request): Response {
    if (!request.headers['Authorization']) {
      return { status: 401, body: 'Unauthorized' };
    }
    return this.handler.handle(request);
  }
}

// Logging decorator
class LoggingDecorator extends HandlerDecorator {
  handle(request: Request): Response {
    console.log(\`[\${new Date()}] \${request.method} \${request.url}\`);
    const response = this.handler.handle(request);
    console.log(\`Response: \${response.status}\`);
    return response;
  }
}

// Rate limit decorator
class RateLimitDecorator extends HandlerDecorator {
  private requests = new Map<string, number>();
  
  handle(request: Request): Response {
    const ip = request.ip;
    const count = (this.requests.get(ip) || 0) + 1;
    this.requests.set(ip, count);
    
    if (count > 100) return { status: 429, body: 'Too Many Requests' };
    return this.handler.handle(request);
  }
}

// Stack decorators — easy to add/remove behaviors
const handler = new LoggingDecorator(
  new RateLimitDecorator(
    new AuthDecorator(
      new BaseHandler()
    )
  )
);

// Coffee example
let coffee: Coffee = new SimpleCoffee();      // ₹10
coffee = new MilkDecorator(coffee);            // ₹15
coffee = new SugarDecorator(coffee);           // ₹17
coffee = new MilkDecorator(coffee);            // ₹22 (double milk!)
console.log(coffee.description(), '=', coffee.cost());`
      },

      {
        topic: 'lld-structural',
        title: 'Observer Pattern',
        slug: 'observer-pattern',
        difficulty: 'Medium',
        order_index: 2,
        companies: ['Amazon', 'Google', 'Meta', 'Netflix'],
        description: 'Define a one-to-many dependency so when one object changes state, all dependents are notified. Foundation of event-driven systems, React state, etc.',
        requirements: `1. Implement Observer pattern
2. Push vs Pull model
3. Real examples: Event listeners, Stock ticker, News feed
4. How React useState is basically Observer`,
        key_concepts: `Subject (Observable) — maintains list of observers
Observer — gets notified when subject changes

Push model: Subject sends data to observers
Pull model: Observers fetch data from subject

Event emitter in Node.js IS the Observer pattern
React's useState with useEffect IS the Observer pattern
Kafka's pub/sub IS the Observer pattern at scale

Use when:
- Changes to one object require changing others
- You don't know how many objects need to change
- Objects should notify others without assumptions about who they are`,
        class_diagram: `interface Observer {
  update(data: any): void;
}

interface Subject {
  attach(observer: Observer): void;
  detach(observer: Observer): void;
  notify(): void;
}

class StockMarket implements Subject {
  private observers: Observer[] = [];
  private price: number = 0;
  
  attach(o: Observer) { this.observers.push(o); }
  detach(o: Observer) { this.observers = this.observers.filter(obs => obs !== o); }
  
  setPrice(price: number) {
    this.price = price;
    this.notify();
  }
  
  notify() { this.observers.forEach(o => o.update(this.price)); }
}`,
        example_code: `// Full implementation with real-world example

interface Observer<T> {
  update(data: T): void;
}

class EventEmitter<T> {
  private observers: Map<string, Observer<T>[]> = new Map();
  
  on(event: string, observer: Observer<T>): void {
    const existing = this.observers.get(event) || [];
    this.observers.set(event, [...existing, observer]);
  }
  
  off(event: string, observer: Observer<T>): void {
    const existing = this.observers.get(event) || [];
    this.observers.set(event, existing.filter(o => o !== observer));
  }
  
  emit(event: string, data: T): void {
    (this.observers.get(event) || []).forEach(o => o.update(data));
  }
}

// Real example: Order notification system
interface OrderEvent {
  orderId: string;
  status: 'placed' | 'confirmed' | 'shipped' | 'delivered';
  customerId: string;
}

class EmailNotifier implements Observer<OrderEvent> {
  update(event: OrderEvent): void {
    console.log(\`Email sent to customer \${event.customerId}: Order \${event.orderId} is \${event.status}\`);
  }
}

class SMSNotifier implements Observer<OrderEvent> {
  update(event: OrderEvent): void {
    console.log(\`SMS sent: Your order is \${event.status}\`);
  }
}

class InventoryService implements Observer<OrderEvent> {
  update(event: OrderEvent): void {
    if (event.status === 'placed') {
      console.log(\`Inventory: Reducing stock for order \${event.orderId}\`);
    }
  }
}

class AnalyticsService implements Observer<OrderEvent> {
  update(event: OrderEvent): void {
    console.log(\`Analytics: Tracking order event: \${event.status}\`);
  }
}

// Setup
const orderEmitter = new EventEmitter<OrderEvent>();
orderEmitter.on('order', new EmailNotifier());
orderEmitter.on('order', new SMSNotifier());
orderEmitter.on('order', new InventoryService());
orderEmitter.on('order', new AnalyticsService());

// When order is placed — all observers get notified automatically
orderEmitter.emit('order', {
  orderId: 'ORD-001',
  status: 'placed',
  customerId: 'CUST-123'
});`
      },

      {
        topic: 'lld-structural',
        title: 'Strategy Pattern',
        slug: 'strategy-pattern',
        difficulty: 'Medium',
        order_index: 3,
        companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Uber'],
        description: 'Define a family of algorithms, encapsulate each one, and make them interchangeable. Eliminates if/else chains for algorithm selection.',
        requirements: `1. Implement Strategy pattern
2. How it eliminates if/else
3. Real examples: Sorting, Payment, Discount calculation
4. Strategy vs Template Method`,
        key_concepts: `Strategy = swappable algorithm/behavior

Without Strategy:
if (type == 'credit') { processCreditCard(); }
else if (type == 'upi') { processUPI(); }
else if (type == 'crypto') { processCrypto(); }
// Adding new payment = modify this code = violates OCP

With Strategy:
context.setStrategy(new CreditCardStrategy());
context.execute();
// Adding new payment = just new class, don't touch existing

Use Strategy when:
- Multiple variants of an algorithm
- Switch statements selecting behavior
- Want to swap algorithms at runtime`,
        class_diagram: `interface SortStrategy {
  sort(data: number[]): number[];
}

class BubbleSortStrategy implements SortStrategy {
  sort(data: number[]): number[] { /* bubble sort */ return data; }
}

class QuickSortStrategy implements SortStrategy {
  sort(data: number[]): number[] { /* quick sort */ return data; }
}

class Sorter {
  private strategy: SortStrategy;
  
  constructor(strategy: SortStrategy) {
    this.strategy = strategy;
  }
  
  setStrategy(strategy: SortStrategy) {
    this.strategy = strategy;
  }
  
  sort(data: number[]): number[] {
    return this.strategy.sort(data);
  }
}`,
        example_code: `// Real example: Discount calculation

interface DiscountStrategy {
  calculate(price: number, context: OrderContext): number;
}

interface OrderContext {
  customerId: string;
  isPremium: boolean;
  orderTotal: number;
  couponCode?: string;
  itemCount: number;
}

class NoDiscount implements DiscountStrategy {
  calculate(price: number): number { return price; }
}

class PremiumCustomerDiscount implements DiscountStrategy {
  calculate(price: number, ctx: OrderContext): number {
    return ctx.isPremium ? price * 0.9 : price; // 10% off
  }
}

class BulkOrderDiscount implements DiscountStrategy {
  calculate(price: number, ctx: OrderContext): number {
    if (ctx.itemCount >= 10) return price * 0.8;
    if (ctx.itemCount >= 5) return price * 0.9;
    return price;
  }
}

class CouponDiscount implements DiscountStrategy {
  private coupons: Map<string, number> = new Map([
    ['SAVE10', 0.10],
    ['SAVE20', 0.20],
    ['FIRST50', 0.50],
  ]);
  
  calculate(price: number, ctx: OrderContext): number {
    const discount = this.coupons.get(ctx.couponCode || '') || 0;
    return price * (1 - discount);
  }
}

class OrderPricingService {
  private strategy: DiscountStrategy = new NoDiscount();
  
  setDiscountStrategy(strategy: DiscountStrategy) {
    this.strategy = strategy;
  }
  
  calculateFinalPrice(price: number, ctx: OrderContext): number {
    return this.strategy.calculate(price, ctx);
  }
}

// Usage — pick strategy based on context
const pricing = new OrderPricingService();

if (order.couponCode) {
  pricing.setDiscountStrategy(new CouponDiscount());
} else if (order.itemCount >= 5) {
  pricing.setDiscountStrategy(new BulkOrderDiscount());
} else if (customer.isPremium) {
  pricing.setDiscountStrategy(new PremiumCustomerDiscount());
}

const finalPrice = pricing.calculateFinalPrice(basePrice, order);`
      },

      // ── CLASSIC LLD PROBLEMS ─────────────────────────────────
      {
        topic: 'lld-classic',
        title: 'Design Parking Lot System',
        slug: 'lld-parking-lot',
        difficulty: 'Medium',
        order_index: 1,
        companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Uber', 'Adobe'],
        description: 'Most frequently asked LLD question. Design a parking lot with multiple floors, vehicle types, and billing system.',
        requirements: `Functional Requirements:
1. Multiple floors, each with many parking spots
2. Support different vehicle types: Motorcycle, Car, Bus/Truck
3. Find nearest available spot for a vehicle
4. Ticket on entry, bill on exit
5. Support different spot types: Compact, Large, Motorcycle

Non-functional:
- Multiple entry/exit points
- Handle concurrent access
- Support 10,000+ spots`,
        key_concepts: `Key entities: ParkingLot, Floor, ParkingSpot, Vehicle, Ticket, Payment

Design decisions:
1. Spot assignment — nearest spot algorithm
2. Spot types match vehicle types (motorcycle fits in any, bus needs large)
3. Billing by time — hourly rate
4. Ticket tracks entry time, spot, vehicle

Enums needed:
- VehicleType: MOTORCYCLE, CAR, BUS
- SpotType: COMPACT, LARGE, MOTORCYCLE
- SpotStatus: FREE, OCCUPIED

Patterns used:
- Singleton for ParkingLot
- Strategy for billing (hourly, flat, etc.)
- Factory for creating spots`,
        class_diagram: `// Enums
enum VehicleType { MOTORCYCLE, CAR, BUS }
enum SpotType { MOTORCYCLE, COMPACT, LARGE }
enum SpotStatus { FREE, OCCUPIED }

// Entities
class Vehicle {
  licensePlate: string;
  type: VehicleType;
}

class ParkingSpot {
  id: string;
  floor: number;
  type: SpotType;
  status: SpotStatus = SpotStatus.FREE;
  vehicle: Vehicle | null = null;
  
  canFit(vehicle: Vehicle): boolean {
    if (vehicle.type === VehicleType.MOTORCYCLE) return true;
    if (vehicle.type === VehicleType.CAR) return this.type !== SpotType.MOTORCYCLE;
    return this.type === SpotType.LARGE; // BUS
  }
}

class Ticket {
  id: string;
  vehicle: Vehicle;
  spot: ParkingSpot;
  entryTime: Date;
  exitTime: Date | null = null;
}

class ParkingFloor {
  floorNumber: number;
  spots: ParkingSpot[];
  
  findAvailableSpot(vehicle: Vehicle): ParkingSpot | null {
    return this.spots.find(s => s.status === SpotStatus.FREE && s.canFit(vehicle)) || null;
  }
}

class ParkingLot {
  private static instance: ParkingLot;
  floors: ParkingFloor[];
  activeTickets: Map<string, Ticket> = new Map();
  
  static getInstance(): ParkingLot { /* singleton */ }
  
  parkVehicle(vehicle: Vehicle): Ticket | null { /* ... */ }
  exitVehicle(ticket: Ticket): number { /* returns amount to pay */ }
}`,
        example_code: `class ParkingLot {
  private static instance: ParkingLot | null = null;
  private floors: ParkingFloor[] = [];
  private activeTickets: Map<string, Ticket> = new Map();
  private ticketCounter = 0;
  
  private constructor(numFloors: number, spotsPerFloor: number) {
    for (let f = 0; f < numFloors; f++) {
      this.floors.push(new ParkingFloor(f, spotsPerFloor));
    }
  }
  
  static getInstance(floors = 5, spots = 100): ParkingLot {
    if (!ParkingLot.instance) {
      ParkingLot.instance = new ParkingLot(floors, spots);
    }
    return ParkingLot.instance;
  }
  
  parkVehicle(vehicle: Vehicle): Ticket | null {
    // Find nearest available spot (scan from floor 0)
    for (const floor of this.floors) {
      const spot = floor.findAvailableSpot(vehicle);
      if (spot) {
        spot.status = SpotStatus.OCCUPIED;
        spot.vehicle = vehicle;
        
        const ticket: Ticket = {
          id: \`TKT-\${++this.ticketCounter}\`,
          vehicle,
          spot,
          entryTime: new Date(),
          exitTime: null,
        };
        
        this.activeTickets.set(ticket.id, ticket);
        return ticket;
      }
    }
    return null; // Lot is full
  }
  
  exitVehicle(ticketId: string): number {
    const ticket = this.activeTickets.get(ticketId);
    if (!ticket) throw new Error('Invalid ticket');
    
    ticket.exitTime = new Date();
    const durationHours = (ticket.exitTime.getTime() - ticket.entryTime.getTime()) / 3600000;
    const amount = this.calculateFee(ticket.spot.type, durationHours);
    
    // Free the spot
    ticket.spot.status = SpotStatus.FREE;
    ticket.spot.vehicle = null;
    this.activeTickets.delete(ticketId);
    
    return amount;
  }
  
  private calculateFee(spotType: SpotType, hours: number): number {
    const rates = {
      [SpotType.MOTORCYCLE]: 10,
      [SpotType.COMPACT]: 20,
      [SpotType.LARGE]: 40,
    };
    return Math.ceil(hours) * rates[spotType];
  }
  
  getAvailableSpots(): number {
    return this.floors.reduce((sum, floor) => 
      sum + floor.spots.filter(s => s.status === SpotStatus.FREE).length, 0
    );
  }
}

// Usage
const lot = ParkingLot.getInstance(3, 50);
const car = { licensePlate: 'MH01AB1234', type: VehicleType.CAR };
const ticket = lot.parkVehicle(car);
if (ticket) {
  console.log(\`Parked at Floor \${ticket.spot.floor}, Spot \${ticket.spot.id}\`);
  // ... 2 hours later
  const fee = lot.exitVehicle(ticket.id);
  console.log(\`Total fee: ₹\${fee}\`);
}`
      },

      {
        topic: 'lld-classic',
        title: 'Design Elevator System',
        slug: 'lld-elevator',
        difficulty: 'Hard',
        order_index: 2,
        companies: ['Amazon', 'Google', 'Microsoft', 'Goldman Sachs'],
        description: 'Design a multi-elevator system with intelligent floor scheduling. Tests your understanding of state machines, scheduling algorithms, and OOP design.',
        requirements: `Functional Requirements:
1. Multiple elevators in a building
2. External buttons (up/down) on each floor
3. Internal panel inside elevator
4. Assign elevator to request optimally
5. Handle concurrent requests

Scheduling algorithms to discuss:
- FCFS (First Come First Serve)
- SCAN (elevator algorithm — like disk scheduling)
- LOOK (optimized SCAN)`,
        key_concepts: `State machine for Elevator:
States: IDLE, MOVING_UP, MOVING_DOWN, DOOR_OPEN

Key entities:
- Building: contains all elevators and floors
- Elevator: has current floor, direction, queue of requests
- Request: external (floor button) or internal (destination button)
- ElevatorController: assigns requests to elevators

SCAN algorithm:
- Elevator goes in one direction until no more requests
- Then reverses
- Like a typewriter head on a hard disk

Assignment strategy:
- Nearest elevator in same direction
- Idle elevator closest to request
- Avoid sending elevator in opposite direction`,
        class_diagram: `enum Direction { UP, DOWN, IDLE }
enum ElevatorStatus { MOVING, IDLE, DOOR_OPEN }

class Request {
  floor: number;
  direction: Direction;  // external request
  destination?: number;  // internal request
}

class Elevator {
  id: number;
  currentFloor: number = 0;
  direction: Direction = Direction.IDLE;
  status: ElevatorStatus = ElevatorStatus.IDLE;
  requests: Set<number> = new Set();
  
  addRequest(floor: number): void { this.requests.add(floor); }
  move(): void { /* move to next floor in direction */ }
  openDoor(): void { /* open door, serve floor */ }
}

class ElevatorController {
  elevators: Elevator[];
  
  requestElevator(floor: number, direction: Direction): void {
    const best = this.findBestElevator(floor, direction);
    best.addRequest(floor);
  }
  
  private findBestElevator(floor: number, dir: Direction): Elevator {
    // Find nearest elevator moving in same direction, or idle closest
  }
}`,
        example_code: `class Elevator {
  id: number;
  currentFloor: number = 1;
  direction: Direction = Direction.IDLE;
  destinations: Set<number> = new Set();
  
  constructor(id: number) { this.id = id; }
  
  addDestination(floor: number): void {
    this.destinations.add(floor);
    if (this.direction === Direction.IDLE) {
      this.direction = floor > this.currentFloor ? Direction.UP : Direction.DOWN;
    }
  }
  
  step(): void {
    if (this.destinations.size === 0) {
      this.direction = Direction.IDLE;
      return;
    }
    
    // SCAN: keep going in current direction
    if (this.direction === Direction.UP) {
      const nextUp = [...this.destinations].filter(f => f > this.currentFloor).sort()[0];
      if (nextUp !== undefined) {
        this.currentFloor++;
      } else {
        this.direction = Direction.DOWN; // reverse
      }
    } else if (this.direction === Direction.DOWN) {
      const nextDown = [...this.destinations].filter(f => f < this.currentFloor).sort().reverse()[0];
      if (nextDown !== undefined) {
        this.currentFloor--;
      } else {
        this.direction = Direction.UP; // reverse
      }
    }
    
    // Serve floor if reached destination
    if (this.destinations.has(this.currentFloor)) {
      this.destinations.delete(this.currentFloor);
      console.log(\`Elevator \${this.id}: Opened doors at floor \${this.currentFloor}\`);
    }
  }
  
  // Cost function for assignment
  costToServe(floor: number): number {
    const dist = Math.abs(this.currentFloor - floor);
    if (this.direction === Direction.IDLE) return dist;
    
    // Penalty if elevator going wrong way
    const goingWrongWay = 
      (this.direction === Direction.UP && floor < this.currentFloor) ||
      (this.direction === Direction.DOWN && floor > this.currentFloor);
    
    return goingWrongWay ? dist + 20 : dist;
  }
}

class ElevatorSystem {
  private elevators: Elevator[];
  
  constructor(numElevators: number) {
    this.elevators = Array.from({ length: numElevators }, (_, i) => new Elevator(i + 1));
  }
  
  requestElevator(floor: number): void {
    // Assign to elevator with minimum cost
    const best = this.elevators.reduce((a, b) => 
      a.costToServe(floor) < b.costToServe(floor) ? a : b
    );
    best.addDestination(floor);
    console.log(\`Elevator \${best.id} assigned to floor \${floor}\`);
  }
}`
      },

      {
        topic: 'lld-classic',
        title: 'Design Chess Game',
        slug: 'lld-chess',
        difficulty: 'Hard',
        order_index: 3,
        companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
        description: 'Design a complete chess game system. Tests inheritance, polymorphism, and state management.',
        requirements: `Functional Requirements:
1. 8x8 chess board
2. All 6 piece types with correct movement rules
3. Turn-based play
4. Check and checkmate detection
5. Special moves: castling, en passant, pawn promotion`,
        key_concepts: `Key design decisions:
1. Piece hierarchy — abstract Piece with concrete subclasses
2. Board as 2D array of optional pieces
3. Each piece knows its valid moves
4. Game checks for check after each move

Piece hierarchy:
Piece (abstract)
├── King
├── Queen
├── Rook
├── Bishop
├── Knight
└── Pawn

Move validation:
1. Is destination within bounds?
2. Does piece type allow this movement?
3. Is own king in check after move?`,
        class_diagram: `enum Color { WHITE, BLACK }
enum PieceType { KING, QUEEN, ROOK, BISHOP, KNIGHT, PAWN }

class Position {
  row: number; col: number;
}

abstract class Piece {
  color: Color;
  type: PieceType;
  position: Position;
  hasMoved: boolean = false;
  
  abstract getValidMoves(board: Board): Position[];
  canMoveTo(pos: Position, board: Board): boolean {
    return this.getValidMoves(board).some(m => m.row === pos.row && m.col === pos.col);
  }
}

class King extends Piece {
  getValidMoves(board: Board): Position[] {
    // One step in any direction
    // Special: castling
  }
}

class Board {
  pieces: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
  
  getPiece(pos: Position): Piece | null { return this.pieces[pos.row][pos.col]; }
  movePiece(from: Position, to: Position): void { /* ... */ }
  isInCheck(color: Color): boolean { /* ... */ }
}

class Game {
  board: Board;
  currentTurn: Color = Color.WHITE;
  
  makeMove(from: Position, to: Position): boolean { /* ... */ }
  isCheckmate(color: Color): boolean { /* ... */ }
}`,
        example_code: `// Core implementation
class Position {
  constructor(public row: number, public col: number) {}
  isValid() { return this.row >= 0 && this.row < 8 && this.col >= 0 && this.col < 8; }
  equals(other: Position) { return this.row === other.row && this.col === other.col; }
}

abstract class Piece {
  hasMoved = false;
  constructor(public color: Color, public type: PieceType, public position: Position) {}
  abstract getValidMoves(board: Board): Position[];
}

class Knight extends Piece {
  getValidMoves(board: Board): Position[] {
    const moves = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    return moves
      .map(([dr, dc]) => new Position(this.position.row + dr, this.position.col + dc))
      .filter(pos => {
        if (!pos.isValid()) return false;
        const target = board.getPiece(pos);
        return !target || target.color !== this.color; // can't capture own piece
      });
  }
}

class Rook extends Piece {
  getValidMoves(board: Board): Position[] {
    const moves: Position[] = [];
    const directions = [[0,1],[0,-1],[1,0],[-1,0]];
    
    for (const [dr, dc] of directions) {
      let r = this.position.row + dr;
      let c = this.position.col + dc;
      
      while (r >= 0 && r < 8 && c >= 0 && c < 8) {
        const target = board.getPiece(new Position(r, c));
        if (!target) {
          moves.push(new Position(r, c));
        } else {
          if (target.color !== this.color) moves.push(new Position(r, c));
          break; // blocked
        }
        r += dr; c += dc;
      }
    }
    return moves;
  }
}

class Board {
  private grid: (Piece | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
  
  getPiece(pos: Position): Piece | null { return this.grid[pos.row][pos.col]; }
  
  movePiece(from: Position, to: Position): void {
    const piece = this.grid[from.row][from.col];
    if (!piece) return;
    this.grid[to.row][to.col] = piece;
    this.grid[from.row][from.col] = null;
    piece.position = to;
    piece.hasMoved = true;
  }
  
  isInCheck(color: Color): boolean {
    const king = this.findKing(color);
    if (!king) return false;
    
    // Check if any enemy piece can capture king
    return this.getAllPieces(color === Color.WHITE ? Color.BLACK : Color.WHITE)
      .some(piece => piece.getValidMoves(this).some(pos => pos.equals(king.position)));
  }
  
  private findKing(color: Color): Piece | null {
    for (const row of this.grid) {
      for (const piece of row) {
        if (piece?.color === color && piece.type === PieceType.KING) return piece;
      }
    }
    return null;
  }
  
  private getAllPieces(color: Color): Piece[] {
    return this.grid.flat().filter(p => p?.color === color) as Piece[];
  }
}`
      },

      {
        topic: 'lld-classic',
        title: 'Design Library Management System',
        slug: 'lld-library',
        difficulty: 'Medium',
        order_index: 4,
        companies: ['Amazon', 'Microsoft', 'Adobe', 'Flipkart'],
        description: 'Design a library system with book inventory, member management, borrowing, and fine calculation.',
        requirements: `Functional Requirements:
1. Book catalog with multiple copies
2. Member registration and management
3. Borrow and return books
4. Search books by title, author, ISBN
5. Fine calculation for overdue books
6. Reservation system for unavailable books`,
        key_concepts: `Key entities:
- Book: ISBN, title, author (one book, many copies)
- BookItem: physical copy of a book
- Member: registered library user
- Loan: tracks borrowing
- Reservation: waitlist for a book

Design decisions:
- Book vs BookItem distinction (important!)
- Fine calculation strategy
- Reservation queue (FIFO)
- Search implementation`,
        class_diagram: `class Book {
  isbn: string;
  title: string;
  author: string;
  category: string;
  items: BookItem[];
  
  getAvailableItems(): BookItem[] {
    return this.items.filter(i => i.status === 'AVAILABLE');
  }
}

class BookItem {
  id: string;
  book: Book;
  status: 'AVAILABLE' | 'BORROWED' | 'RESERVED';
  location: string; // shelf number
}

class Member {
  id: string;
  name: string;
  email: string;
  activeLoans: Loan[];
  reservations: Reservation[];
  
  canBorrow(): boolean { return this.activeLoans.length < 5; }
}

class Loan {
  id: string;
  member: Member;
  bookItem: BookItem;
  borrowDate: Date;
  dueDate: Date;
  returnDate: Date | null;
  
  calculateFine(): number {
    if (!this.returnDate || this.returnDate <= this.dueDate) return 0;
    const overdueDays = Math.ceil((this.returnDate.getTime() - this.dueDate.getTime()) / 86400000);
    return overdueDays * 5; // ₹5 per day
  }
}`,
        example_code: `class LibraryService {
  private books: Map<string, Book> = new Map(); // isbn -> Book
  private members: Map<string, Member> = new Map();
  private loans: Map<string, Loan> = new Map();
  private reservations: Map<string, Reservation[]> = new Map(); // isbn -> queue
  
  borrowBook(memberId: string, isbn: string): Loan {
    const member = this.members.get(memberId);
    if (!member) throw new Error('Member not found');
    if (!member.canBorrow()) throw new Error('Borrow limit reached (max 5)');
    
    const book = this.books.get(isbn);
    if (!book) throw new Error('Book not found');
    
    const availableItem = book.getAvailableItems()[0];
    if (!availableItem) {
      // Add to reservation queue
      this.reserve(memberId, isbn);
      throw new Error('No copies available. Added to waitlist.');
    }
    
    availableItem.status = 'BORROWED';
    
    const loan: Loan = {
      id: \`LOAN-\${Date.now()}\`,
      member,
      bookItem: availableItem,
      borrowDate: new Date(),
      dueDate: new Date(Date.now() + 14 * 86400000), // 2 weeks
      returnDate: null,
      calculateFine() { /* ... */ }
    };
    
    this.loans.set(loan.id, loan);
    member.activeLoans.push(loan);
    return loan;
  }
  
  returnBook(loanId: string): number {
    const loan = this.loans.get(loanId);
    if (!loan) throw new Error('Loan not found');
    
    loan.returnDate = new Date();
    loan.bookItem.status = 'AVAILABLE';
    
    // Remove from member's active loans
    const member = loan.member;
    member.activeLoans = member.activeLoans.filter(l => l.id !== loanId);
    
    // Check if anyone reserved this book
    const queue = this.reservations.get(loan.bookItem.book.isbn) || [];
    if (queue.length > 0) {
      const nextReservation = queue.shift()!;
      loan.bookItem.status = 'RESERVED';
      console.log(\`Notifying \${nextReservation.member.email}: Book is available\`);
    }
    
    return loan.calculateFine();
  }
  
  searchBooks(query: string): Book[] {
    const q = query.toLowerCase();
    return [...this.books.values()].filter(b => 
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.isbn.includes(q)
    );
  }
}`
      },

      {
        topic: 'lld-classic',
        title: 'Design Snake and Ladder Game',
        slug: 'lld-snake-ladder',
        difficulty: 'Easy',
        order_index: 5,
        companies: ['Amazon', 'Microsoft', 'Adobe', 'Flipkart'],
        description: 'Classic beginner LLD problem. Tests basic OOP and game state management.',
        requirements: `1. Board with 100 cells
2. Multiple players
3. Snakes and ladders at specific positions
4. Dice rolling
5. Win condition`,
        key_concepts: `Key classes:
- Board: 100 cells, snakes, ladders
- Player: name, current position
- Snake: head (top) to tail (bottom)
- Ladder: start (bottom) to end (top)
- Dice: roll 1-6
- Game: manages turn, win condition

Design tip: Snake and Ladder are both "jumps"
Can have a generic Jump class with start and end positions`,
        class_diagram: `class Jump {
  start: number;
  end: number;
  type: 'SNAKE' | 'LADDER';
}

class Player {
  name: string;
  position: number = 0;
}

class Dice {
  roll(): number { return Math.floor(Math.random() * 6) + 1; }
}

class Board {
  size: number = 100;
  jumps: Map<number, Jump> = new Map(); // start -> jump
  
  getJump(position: number): Jump | null {
    return this.jumps.get(position) || null;
  }
}

class Game {
  board: Board;
  players: Player[];
  currentPlayerIdx: number = 0;
  dice: Dice = new Dice();
  winner: Player | null = null;
  
  playTurn(): void {
    const player = this.players[this.currentPlayerIdx];
    const roll = this.dice.roll();
    let newPos = player.position + roll;
    
    if (newPos > this.board.size) return; // can't move
    
    const jump = this.board.getJump(newPos);
    if (jump) newPos = jump.end;
    
    player.position = newPos;
    if (newPos === this.board.size) this.winner = player;
    
    this.currentPlayerIdx = (this.currentPlayerIdx + 1) % this.players.length;
  }
}`,
        example_code: `// Complete implementation
const game = new Game();
game.addPlayer('Alice');
game.addPlayer('Bob');

// Add snakes (head, tail)
game.addSnake(99, 4);
game.addSnake(70, 55);
game.addSnake(52, 42);

// Add ladders (bottom, top)
game.addLadder(2, 38);
game.addLadder(7, 14);
game.addLadder(32, 44);

while (!game.isOver()) {
  const result = game.playTurn();
  console.log(result.message);
}
console.log(\`Winner: \${game.winner?.name}\`);`
      },

      // ── CONCURRENCY ─────────────────────────────────────────
      {
        topic: 'lld-concurrency',
        title: 'Producer-Consumer Problem',
        slug: 'producer-consumer',
        difficulty: 'Hard',
        order_index: 1,
        companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Netflix'],
        description: 'Classic synchronization problem. Producer adds items to a shared buffer, consumer removes them. Handle thread safety, blocking, and deadlock prevention.',
        requirements: `1. Bounded buffer (fixed capacity)
2. Producer blocks when buffer is full
3. Consumer blocks when buffer is empty
4. Multiple producers and consumers
5. Thread-safe implementation`,
        key_concepts: `This is the classic semaphore / mutex problem

Solutions:
1. Using wait/notify (Java monitors)
2. Using Semaphore
3. Using BlockingQueue (Java)

Key concepts:
- Mutex: Only one thread can access at a time
- Semaphore: Counting — allows N threads
- Deadlock: Thread A waits for B, B waits for A (never resolves)
- Race condition: Two threads read/modify same variable without sync

Real uses:
- Thread pool (producer = task submitter, consumer = worker thread)
- Message queue (Kafka producer/consumer)
- Print spooler`,
        class_diagram: `class BoundedBuffer<T> {
  private buffer: T[] = [];
  private capacity: number;
  
  constructor(capacity: number) { this.capacity = capacity; }
  
  // Blocks if full
  async produce(item: T): Promise<void> {
    while (this.buffer.length >= this.capacity) {
      await sleep(10); // wait and retry
    }
    this.buffer.push(item);
  }
  
  // Blocks if empty
  async consume(): Promise<T> {
    while (this.buffer.length === 0) {
      await sleep(10); // wait and retry
    }
    return this.buffer.shift()!;
  }
}`,
        example_code: `// Task Queue implementation (real use case)
class TaskQueue {
  private queue: Task[] = [];
  private capacity: number;
  private processing = false;
  
  constructor(capacity: number) {
    this.capacity = capacity;
  }
  
  async submit(task: Task): Promise<void> {
    // Producer — blocks if queue is full
    while (this.queue.length >= this.capacity) {
      console.log('Queue full, waiting...');
      await new Promise(r => setTimeout(r, 100));
    }
    this.queue.push(task);
    console.log(\`Task \${task.id} submitted. Queue size: \${this.queue.length}\`);
  }
  
  async process(): Promise<void> {
    // Consumer — blocks if queue is empty
    while (true) {
      while (this.queue.length === 0) {
        await new Promise(r => setTimeout(r, 50));
      }
      const task = this.queue.shift()!;
      console.log(\`Processing task \${task.id}...\`);
      await task.execute();
      console.log(\`Task \${task.id} completed\`);
    }
  }
}

// Simulate multiple producers and consumers
const queue = new TaskQueue(5);

// 3 producers
for (let p = 0; p < 3; p++) {
  (async () => {
    for (let i = 0; i < 10; i++) {
      await queue.submit({ id: \`P\${p}-T\${i}\`, execute: () => sleep(200) });
      await sleep(100);
    }
  })();
}

// 2 consumers
queue.process();
queue.process();`
      },

      {
        topic: 'lld-concurrency',
        title: 'Design a Thread Pool',
        slug: 'lld-thread-pool',
        difficulty: 'Hard',
        order_index: 2,
        companies: ['Google', 'Amazon', 'Microsoft', 'Goldman Sachs'],
        description: 'Implement a thread pool that reuses threads for task execution. Core concept behind Node.js event loop, Java ExecutorService, and all async frameworks.',
        requirements: `1. Fixed number of worker threads
2. Task queue for pending tasks
3. Workers pick tasks from queue
4. Graceful shutdown
5. Track active and completed tasks`,
        key_concepts: `Why thread pool?
- Thread creation is expensive (memory, OS resources)
- Reuse existing threads for multiple tasks
- Limit concurrency (prevent resource exhaustion)

Java's ExecutorService IS a thread pool
Node.js libuv IS a thread pool (for I/O)
Go goroutines work similarly

Components:
- Worker threads: N fixed threads, always running
- Task queue: FIFO queue of pending tasks
- Executor: API to submit tasks
- Shutdown mechanism: drain queue, stop workers`,
        class_diagram: `type Task = () => Promise<void>;

class Worker {
  id: number;
  isIdle: boolean = true;
  
  async execute(task: Task): Promise<void> {
    this.isIdle = false;
    await task();
    this.isIdle = true;
  }
}

class ThreadPool {
  private workers: Worker[];
  private taskQueue: Task[] = [];
  private isShuttingDown = false;
  
  constructor(poolSize: number) {
    this.workers = Array.from({ length: poolSize }, (_, i) => new Worker(i));
    this.startDispatcher();
  }
  
  submit(task: Task): void {
    if (this.isShuttingDown) throw new Error('Pool is shutting down');
    this.taskQueue.push(task);
  }
  
  private async startDispatcher(): Promise<void> {
    while (!this.isShuttingDown || this.taskQueue.length > 0) {
      const idleWorker = this.workers.find(w => w.isIdle);
      if (idleWorker && this.taskQueue.length > 0) {
        const task = this.taskQueue.shift()!;
        idleWorker.execute(task);
      }
      await sleep(10);
    }
  }
  
  async shutdown(): Promise<void> {
    this.isShuttingDown = true;
    while (this.workers.some(w => !w.isIdle)) {
      await sleep(100); // wait for active tasks
    }
  }
}`,
        example_code: `// Practical thread pool with metrics
class ThreadPool {
  private workers: Worker[] = [];
  private taskQueue: Task[] = [];
  private completedTasks = 0;
  private isShuttingDown = false;
  
  constructor(private poolSize: number) {
    for (let i = 0; i < poolSize; i++) {
      this.workers.push(new Worker(i));
    }
    this.dispatch();
  }
  
  submit(task: Task): Promise<void> {
    if (this.isShuttingDown) return Promise.reject('Shutting down');
    
    return new Promise((resolve, reject) => {
      this.taskQueue.push(async () => {
        try { await task(); resolve(); }
        catch(e) { reject(e); }
        finally { this.completedTasks++; }
      });
    });
  }
  
  private async dispatch(): Promise<void> {
    while (true) {
      if (this.isShuttingDown && this.taskQueue.length === 0) break;
      
      const idleWorker = this.workers.find(w => w.isIdle);
      if (idleWorker && this.taskQueue.length > 0) {
        idleWorker.execute(this.taskQueue.shift()!);
      }
      
      await new Promise(r => setTimeout(r, 5));
    }
  }
  
  getStats() {
    return {
      poolSize: this.poolSize,
      queuedTasks: this.taskQueue.length,
      activeWorkers: this.workers.filter(w => !w.isIdle).length,
      completedTasks: this.completedTasks,
    };
  }
  
  async shutdown(): Promise<void> {
    this.isShuttingDown = true;
    while (this.workers.some(w => !w.isIdle) || this.taskQueue.length > 0) {
      await new Promise(r => setTimeout(r, 100));
    }
    console.log('Thread pool shut down. Completed:', this.completedTasks, 'tasks');
  }
}

// Usage
const pool = new ThreadPool(4);

// Submit 20 tasks to 4 workers
for (let i = 0; i < 20; i++) {
  pool.submit(async () => {
    console.log(\`Task \${i} running on worker \${Date.now()}\`);
    await new Promise(r => setTimeout(r, Math.random() * 500));
  });
}

await pool.shutdown();
console.log(pool.getStats());`
      },
    ];

    for (const q of questions) {
      await client.query(
        `INSERT INTO lld_questions
         (topic_id, title, slug, difficulty, order_index, description, requirements, key_concepts, class_diagram, example_code, companies)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [topicIds[q.topic], q.title, q.slug, q.difficulty, q.order_index,
         q.description, q.requirements, q.key_concepts, q.class_diagram, q.example_code,
         JSON.stringify(q.companies)]
      );
    }

    await client.query('COMMIT');
    console.log('✅ LLD seed completed — 14 deep questions across 6 topics');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ LLD seed failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

seed();
// This file is complete — all questions included above
