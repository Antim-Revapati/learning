const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const topicRes = await client.query(`SELECT id, slug FROM lld_topics`);
    const topicIds = {};
    topicRes.rows.forEach(t => { topicIds[t.slug] = t.id; });

    const questions = [
      {
        topic: 'lld-creational',
        title: 'Abstract Factory Pattern',
        slug: 'abstract-factory-pattern',
        difficulty: 'Hard',
        order_index: 4,
        companies: ['Google', 'Amazon', 'Microsoft'],
        description: 'Create families of related objects without specifying concrete classes. Used when products from the same family need to work together.',
        requirements: `Design a cross-platform UI toolkit.
The same code should create Windows or macOS buttons, inputs, and dialogs.
Switching from Windows to Mac should require changing only ONE line.`,
        key_concepts: `Abstract Factory vs Factory Method:
Factory Method: One product, subclass decides which class
Abstract Factory: FAMILY of products, whole factory is swapped

Classic example: UI toolkit
WindowsFactory creates: WindowsButton, WindowsInput, WindowsDialog
MacFactory creates: MacButton, MacInput, MacDialog

You switch factories, everything changes together consistently.

When to use:
- Products must work together (Mac button in Windows dialog = broken)
- System should be independent of how products are created
- Multiple families of products, switch between them`,
        class_diagram: `// Abstract Products
interface Button { render(): void; click(): void; }
interface Input { render(): void; getValue(): string; }
interface Dialog { show(): void; }

// Concrete Products — Windows
class WindowsButton implements Button { render() { console.log('Windows Button'); } click() {} }
class WindowsInput implements Input { render() { console.log('Windows Input'); } getValue() { return ''; } }
class WindowsDialog implements Dialog { show() { console.log('Windows Dialog'); } }

// Concrete Products — Mac
class MacButton implements Button { render() { console.log('Mac Button'); } click() {} }
class MacInput implements Input { render() { console.log('Mac Input'); } getValue() { return ''; } }
class MacDialog implements Dialog { show() { console.log('Mac Dialog'); } }

// Abstract Factory
interface UIFactory {
  createButton(): Button;
  createInput(): Input;
  createDialog(): Dialog;
}

// Concrete Factories
class WindowsUIFactory implements UIFactory {
  createButton() { return new WindowsButton(); }
  createInput() { return new WindowsInput(); }
  createDialog() { return new WindowsDialog(); }
}

class MacUIFactory implements UIFactory {
  createButton() { return new MacButton(); }
  createInput() { return new MacInput(); }
  createDialog() { return new MacDialog(); }
}

// Client — only knows about interfaces, not concrete classes
class Application {
  constructor(private factory: UIFactory) {}
  
  buildUI() {
    const btn = this.factory.createButton();
    const input = this.factory.createInput();
    btn.render();
    input.render();
  }
}`,
        example_code: `// Real example: Database abstraction with query builders

interface DatabaseConfig {
  createConnection(): Connection;
  createQueryBuilder(): QueryBuilder;
  createMigrationRunner(): MigrationRunner;
}

class MySQLConfig implements DatabaseConfig {
  createConnection() { return new MySQLConnection(); }
  createQueryBuilder() { return new MySQLQueryBuilder(); }
  createMigrationRunner() { return new MySQLMigrationRunner(); }
}

class PostgreSQLConfig implements DatabaseConfig {
  createConnection() { return new PGConnection(); }
  createQueryBuilder() { return new PGQueryBuilder(); }
  createMigrationRunner() { return new PGMigrationRunner(); }
}

class SQLiteConfig implements DatabaseConfig {
  createConnection() { return new SQLiteConnection(); }
  createQueryBuilder() { return new SQLiteQueryBuilder(); }
  createMigrationRunner() { return new SQLiteMigrationRunner(); }
}

// The ORM — doesn't know which database
class ORM {
  private conn: Connection;
  private qb: QueryBuilder;
  
  constructor(config: DatabaseConfig) {
    this.conn = config.createConnection();
    this.qb = config.createQueryBuilder();
  }
  
  async findAll(table: string) {
    return this.qb.select('*').from(table).execute(this.conn);
  }
}

// Switch from MySQL to PostgreSQL in ONE line
const orm = new ORM(
  process.env.DB_TYPE === 'mysql' ? new MySQLConfig() : new PostgreSQLConfig()
);`
      },

      {
        topic: 'lld-behavioral',
        title: 'Command Pattern',
        slug: 'command-pattern',
        difficulty: 'Medium',
        order_index: 1,
        companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'],
        description: 'Encapsulate a request as an object. Enables undo/redo, queuing operations, and logging. Used in text editors, game input systems, and job queues.',
        requirements: `1. Implement Command pattern with execute and undo
2. Build a text editor with undo/redo history
3. Explain how it enables queuing and logging
4. Show macro commands (composite commands)`,
        key_concepts: `Command pattern converts actions into objects.
Each command has execute() and undo() methods.

Benefits:
- Undo/redo: keep command history, call undo()
- Queue commands: store and execute later
- Log commands: save to disk, replay on crash recovery
- Macro commands: batch multiple commands

Real uses:
- Text editors (Ctrl+Z)
- Database transactions
- Job queues (Celery, Bull)
- Network request batching
- Game input recording/playback`,
        class_diagram: `interface Command {
  execute(): void;
  undo(): void;
}

class TypeCommand implements Command {
  constructor(private doc: Document, private text: string, private position: number) {}
  execute() { this.doc.insert(this.text, this.position); }
  undo() { this.doc.delete(this.position, this.text.length); }
}

class DeleteCommand implements Command {
  private deletedText: string = '';
  constructor(private doc: Document, private position: number, private length: number) {}
  execute() {
    this.deletedText = this.doc.getText(this.position, this.length);
    this.doc.delete(this.position, this.length);
  }
  undo() { this.doc.insert(this.deletedText, this.position); }
}

class CommandHistory {
  private history: Command[] = [];
  private undone: Command[] = [];
  
  execute(cmd: Command) { cmd.execute(); this.history.push(cmd); this.undone = []; }
  undo() { const cmd = this.history.pop(); if (cmd) { cmd.undo(); this.undone.push(cmd); } }
  redo() { const cmd = this.undone.pop(); if (cmd) { cmd.execute(); this.history.push(cmd); } }
}`,
        example_code: `// Full text editor with undo/redo
class TextDocument {
  private content: string = '';
  
  insert(text: string, position: number): void {
    this.content = this.content.slice(0, position) + text + this.content.slice(position);
  }
  
  delete(position: number, length: number): void {
    this.content = this.content.slice(0, position) + this.content.slice(position + length);
  }
  
  getText(): string { return this.content; }
  getSlice(pos: number, len: number): string { return this.content.slice(pos, pos + len); }
}

interface Command {
  execute(): void;
  undo(): void;
  description: string;
}

class InsertCommand implements Command {
  description: string;
  constructor(private doc: TextDocument, private text: string, private pos: number) {
    this.description = \`Insert "\${text}" at \${pos}\`;
  }
  execute() { this.doc.insert(this.text, this.pos); }
  undo() { this.doc.delete(this.pos, this.text.length); }
}

class DeleteCommand implements Command {
  private deleted: string = '';
  description: string;
  constructor(private doc: TextDocument, private pos: number, private len: number) {
    this.description = \`Delete \${len} chars at \${pos}\`;
  }
  execute() {
    this.deleted = this.doc.getSlice(this.pos, this.len);
    this.doc.delete(this.pos, this.len);
  }
  undo() { this.doc.insert(this.deleted, this.pos); }
}

// Macro command — group multiple commands
class MacroCommand implements Command {
  description = 'Macro';
  constructor(private commands: Command[]) {}
  execute() { this.commands.forEach(c => c.execute()); }
  undo() { [...this.commands].reverse().forEach(c => c.undo()); }
}

class Editor {
  private doc = new TextDocument();
  private history: Command[] = [];
  private future: Command[] = [];
  
  run(cmd: Command) {
    cmd.execute();
    this.history.push(cmd);
    this.future = [];
    console.log(\`Did: \${cmd.description}\`);
    console.log(\`Content: "\${this.doc.getText()}"\`);
  }
  
  undo() {
    const cmd = this.history.pop();
    if (!cmd) return console.log('Nothing to undo');
    cmd.undo();
    this.future.push(cmd);
    console.log(\`Undid: \${cmd.description}\`);
  }
  
  redo() {
    const cmd = this.future.pop();
    if (!cmd) return console.log('Nothing to redo');
    cmd.execute();
    this.history.push(cmd);
    console.log(\`Redid: \${cmd.description}\`);
  }
}

// Usage
const editor = new Editor();
editor.run(new InsertCommand(editor['doc'], 'Hello', 0)); // "Hello"
editor.run(new InsertCommand(editor['doc'], ' World', 5)); // "Hello World"
editor.undo(); // back to "Hello"
editor.redo(); // "Hello World" again`
      },

      {
        topic: 'lld-behavioral',
        title: 'State Pattern',
        slug: 'state-pattern',
        difficulty: 'Medium',
        order_index: 2,
        companies: ['Amazon', 'Google', 'Netflix', 'Uber'],
        description: 'Allow an object to alter its behavior when its internal state changes. Eliminates complex if/else or switch statements for state-dependent behavior.',
        requirements: `1. Implement State pattern for a vending machine
2. States: Idle, HasMoney, Dispensing, OutOfStock
3. Transitions between states
4. Why State pattern over switch statements`,
        key_concepts: `Without State pattern:
class VendingMachine {
  dispense() {
    if (state == 'idle') { ... }
    else if (state == 'has_money') { ... }
    else if (state == 'out_of_stock') { ... }
  }
}
Adding new state = modify ALL methods. Violates OCP.

With State pattern:
Each state is its own class with all behaviors for that state.
Machine delegates to current state object.
Adding new state = new class, don't touch existing.

Real uses:
- Order status (placed→confirmed→shipped→delivered)
- Traffic light controller
- Game character states (idle/running/jumping/dead)
- TCP connection states`,
        class_diagram: `interface State {
  insertCoin(machine: VendingMachine): void;
  selectProduct(machine: VendingMachine): void;
  dispense(machine: VendingMachine): void;
}

class IdleState implements State {
  insertCoin(machine: VendingMachine) { machine.setState(new HasMoneyState()); console.log('Coin inserted'); }
  selectProduct() { console.log('Insert coin first'); }
  dispense() { console.log('Insert coin first'); }
}

class HasMoneyState implements State {
  insertCoin() { console.log('Coin already inserted'); }
  selectProduct(machine: VendingMachine) { machine.setState(new DispensingState()); }
  dispense() { console.log('Select a product first'); }
}

class DispensingState implements State {
  insertCoin() { console.log('Please wait, dispensing...'); }
  selectProduct() { console.log('Already dispensing'); }
  dispense(machine: VendingMachine) {
    console.log('Product dispensed!');
    machine.reduceStock();
    machine.setState(machine.hasStock() ? new IdleState() : new OutOfStockState());
  }
}

class VendingMachine {
  private state: State = new IdleState();
  private stock: number = 5;
  setState(s: State) { this.state = s; }
  reduceStock() { this.stock--; }
  hasStock() { return this.stock > 0; }
  insertCoin() { this.state.insertCoin(this); }
  selectProduct() { this.state.selectProduct(this); }
  dispense() { this.state.dispense(this); }
}`,
        example_code: `// Order lifecycle with State pattern
interface OrderState {
  confirm(order: Order): void;
  ship(order: Order): void;
  deliver(order: Order): void;
  cancel(order: Order): void;
}

class PlacedState implements OrderState {
  confirm(order: Order) { order.setState(new ConfirmedState()); order.log('Order confirmed'); }
  ship() { throw new Error('Cannot ship — order not confirmed'); }
  deliver() { throw new Error('Cannot deliver — order not confirmed'); }
  cancel(order: Order) { order.setState(new CancelledState()); order.log('Order cancelled'); }
}

class ConfirmedState implements OrderState {
  confirm() { throw new Error('Already confirmed'); }
  ship(order: Order) { order.setState(new ShippedState()); order.log('Order shipped'); }
  deliver() { throw new Error('Cannot deliver — order not shipped'); }
  cancel(order: Order) { order.setState(new CancelledState()); order.log('Order cancelled'); }
}

class ShippedState implements OrderState {
  confirm() { throw new Error('Already confirmed'); }
  ship() { throw new Error('Already shipped'); }
  deliver(order: Order) { order.setState(new DeliveredState()); order.log('Order delivered'); }
  cancel() { throw new Error('Cannot cancel — already shipped'); }
}

class DeliveredState implements OrderState {
  confirm() { throw new Error('Already delivered'); }
  ship() { throw new Error('Already delivered'); }
  deliver() { throw new Error('Already delivered'); }
  cancel() { throw new Error('Cannot cancel — already delivered'); }
}

class Order {
  private state: OrderState = new PlacedState();
  private logs: string[] = [];
  
  setState(state: OrderState) { this.state = state; }
  log(msg: string) { this.logs.push(\`[\${new Date().toISOString()}] \${msg}\`); }
  
  confirm() { this.state.confirm(this); }
  ship() { this.state.ship(this); }
  deliver() { this.state.deliver(this); }
  cancel() { this.state.cancel(this); }
  getLogs() { return this.logs; }
}

const order = new Order();
order.confirm();  // Placed → Confirmed
order.ship();     // Confirmed → Shipped
order.deliver();  // Shipped → Delivered`
      },

      {
        topic: 'lld-classic',
        title: 'Design ATM Machine',
        slug: 'lld-atm',
        difficulty: 'Hard',
        order_index: 6,
        companies: ['Amazon', 'Google', 'Goldman Sachs', 'JPMorgan'],
        description: 'Design a complete ATM system with card authentication, balance inquiry, withdrawal, deposit, and transaction history.',
        requirements: `Functional Requirements:
1. Card insertion and PIN authentication
2. Balance inquiry
3. Cash withdrawal with denomination logic
4. Cash deposit
5. Transaction history
6. Handle insufficient funds, wrong PIN, network errors

Non-functional:
- Secure authentication (3 wrong PIN → card blocked)
- Transaction atomicity (either fully succeeds or fully fails)
- Audit trail for all transactions`,
        key_concepts: `ATM uses State pattern for its modes:
States: Idle, CardInserted, PINEntered, TransactionInProgress, CardEjected

Key design decisions:
1. Card validation — check if card valid AND not blocked
2. PIN — hash stored, never plain text. 3 attempts max.
3. Withdrawal — check balance first, then dispense cash, then debit account
   (if dispense fails, don't debit — atomicity!)
4. Denomination algorithm — how to give ₹1700 using ₹500, ₹200, ₹100 notes

Security:
- PIN never stored, only hash
- Session timeout after 60 seconds of inactivity
- Card blocked after 3 wrong PINs`,
        class_diagram: `class Card {
  cardNumber: string;
  holderName: string;
  expiryDate: Date;
  isBlocked: boolean = false;
}

class Account {
  accountNumber: string;
  balance: number;
  card: Card;
  transactions: Transaction[];
}

class CashDispenser {
  denominations: Map<number, number>; // denomination → count
  
  canDispense(amount: number): boolean { /* check if possible */ }
  dispense(amount: number): Map<number, number> { /* denomination algo */ }
}

class ATM {
  private state: ATMState = new IdleState();
  private cashDispenser: CashDispenser;
  private currentCard: Card | null = null;
  private wrongPinCount: number = 0;
  
  insertCard(card: Card): void { this.state.insertCard(this, card); }
  enterPIN(pin: string): void { this.state.enterPIN(this, pin); }
  withdraw(amount: number): void { this.state.withdraw(this, amount); }
  ejectCard(): void { this.state.ejectCard(this); }
}`,
        example_code: `class CashDispenser {
  private denominations = new Map<number, number>([
    [2000, 10], [500, 20], [200, 30], [100, 50]
  ]);
  
  canDispense(amount: number): boolean {
    return this.getBreakdown(amount) !== null;
  }
  
  dispense(amount: number): Map<number, number> {
    const breakdown = this.getBreakdown(amount);
    if (!breakdown) throw new Error('Cannot dispense exact amount');
    
    // Deduct from inventory
    breakdown.forEach((count, denom) => {
      this.denominations.set(denom, this.denominations.get(denom)! - count);
    });
    
    return breakdown;
  }
  
  private getBreakdown(amount: number): Map<number, number> | null {
    const result = new Map<number, number>();
    let remaining = amount;
    
    for (const [denom] of [...this.denominations.entries()].sort((a, b) => b[0] - a[0])) {
      const available = this.denominations.get(denom)!;
      const needed = Math.min(Math.floor(remaining / denom), available);
      if (needed > 0) { result.set(denom, needed); remaining -= needed * denom; }
    }
    
    return remaining === 0 ? result : null;
  }
}

class ATMSession {
  private wrongPinCount = 0;
  private readonly MAX_PIN_ATTEMPTS = 3;
  
  async authenticate(card: Card, pin: string): Promise<boolean> {
    if (card.isBlocked) throw new Error('Card is blocked. Contact your bank.');
    
    const storedHash = await db.getCardPinHash(card.cardNumber);
    const valid = await bcrypt.compare(pin, storedHash);
    
    if (!valid) {
      this.wrongPinCount++;
      if (this.wrongPinCount >= this.MAX_PIN_ATTEMPTS) {
        await db.blockCard(card.cardNumber);
        throw new Error('Too many wrong attempts. Card blocked.');
      }
      throw new Error(\`Wrong PIN. \${this.MAX_PIN_ATTEMPTS - this.wrongPinCount} attempts remaining.\`);
    }
    
    this.wrongPinCount = 0;
    return true;
  }
  
  async withdraw(account: Account, amount: number, dispenser: CashDispenser) {
    if (amount % 100 !== 0) throw new Error('Amount must be in multiples of 100');
    if (amount > account.balance) throw new Error('Insufficient balance');
    if (!dispenser.canDispense(amount)) throw new Error('ATM cannot dispense this amount');
    
    // Transaction — all or nothing
    await db.beginTransaction();
    try {
      await db.debitAccount(account.accountNumber, amount);
      const notes = dispenser.dispense(amount);
      await db.logTransaction(account.accountNumber, 'WITHDRAWAL', amount);
      await db.commit();
      return notes;
    } catch (err) {
      await db.rollback();
      throw new Error('Transaction failed. No money deducted.');
    }
  }
}`
      },

      {
        topic: 'lld-classic',
        title: 'Design Online Shopping Cart',
        slug: 'lld-shopping-cart',
        difficulty: 'Medium',
        order_index: 7,
        companies: ['Amazon', 'Flipkart', 'Microsoft', 'Adobe'],
        description: 'Design a shopping cart system with product catalog, cart management, pricing rules, discount application, and order placement.',
        requirements: `Functional Requirements:
1. Product catalog with inventory
2. Add/remove/update items in cart
3. Apply discount codes and offers
4. Calculate total with taxes
5. Place order and reduce inventory
6. Handle concurrent users modifying same inventory`,
        key_concepts: `Design patterns used:
- Strategy: for different discount strategies
- Observer: notify inventory when order placed
- Factory: for different payment processors
- Decorator: for tax/discount layering on price

Key challenges:
- Concurrent inventory updates (two users buy last item)
  Solution: Optimistic locking or DB-level transactions
  
- Price consistency: price when added to cart vs at checkout
  Solution: Cart stores snapshot price, warn if price changed

- Discount priority: which discount applies first?
  Solution: Priority system with Strategy pattern`,
        class_diagram: `class Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

class CartItem {
  product: Product;
  quantity: number;
  snapshotPrice: number; // price when added
}

class Cart {
  userId: string;
  items: CartItem[];
  
  addItem(product: Product, qty: number): void { /* ... */ }
  removeItem(productId: string): void { /* ... */ }
  updateQuantity(productId: string, qty: number): void { /* ... */ }
  getTotal(): number { return this.items.reduce((sum, i) => sum + i.snapshotPrice * i.quantity, 0); }
}

interface DiscountStrategy {
  apply(cart: Cart): number; // returns discount amount
}

class PercentageDiscount implements DiscountStrategy {
  constructor(private percent: number) {}
  apply(cart: Cart) { return cart.getTotal() * (this.percent / 100); }
}

class FlatDiscount implements DiscountStrategy {
  constructor(private amount: number) {}
  apply(cart: Cart) { return Math.min(this.amount, cart.getTotal()); }
}

class BuyOneGetOneDiscount implements DiscountStrategy {
  apply(cart: Cart) { /* find pairs, discount half */ return 0; }
}`,
        example_code: `class ShoppingCartService {
  async addToCart(userId: string, productId: string, quantity: number): Promise<void> {
    const product = await db.getProduct(productId);
    if (!product) throw new Error('Product not found');
    if (product.stock < quantity) throw new Error('Insufficient stock');
    
    let cart = await db.getCart(userId) || new Cart(userId);
    const existing = cart.items.find(i => i.product.id === productId);
    
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.items.push({
        product,
        quantity,
        snapshotPrice: product.price, // snapshot at time of adding
      });
    }
    
    await db.saveCart(cart);
  }
  
  async checkout(userId: string, couponCode?: string): Promise<Order> {
    const cart = await db.getCart(userId);
    if (!cart?.items.length) throw new Error('Cart is empty');
    
    // Check for price changes
    const priceWarnings: string[] = [];
    for (const item of cart.items) {
      const currentPrice = (await db.getProduct(item.product.id)).price;
      if (currentPrice !== item.snapshotPrice) {
        item.snapshotPrice = currentPrice; // update to current
        priceWarnings.push(\`\${item.product.name} price changed to ₹\${currentPrice}\`);
      }
    }
    
    let total = cart.getTotal();
    
    // Apply discount
    if (couponCode) {
      const coupon = await db.getCoupon(couponCode);
      if (!coupon || coupon.expiresAt < new Date()) throw new Error('Invalid coupon');
      const strategy = this.getDiscountStrategy(coupon);
      total -= strategy.apply(cart);
    }
    
    // Apply tax (18% GST)
    const tax = total * 0.18;
    const finalTotal = total + tax;
    
    // Create order with transaction (atomic)
    const order = await db.transaction(async (trx) => {
      // Reserve inventory
      for (const item of cart.items) {
        const updated = await trx.decrementStock(item.product.id, item.quantity);
        if (updated === 0) throw new Error(\`\${item.product.name} out of stock\`);
      }
      
      // Create order
      const order = await trx.createOrder({ userId, items: cart.items, total: finalTotal, tax });
      await trx.clearCart(userId);
      return order;
    });
    
    return { ...order, warnings: priceWarnings };
  }
  
  private getDiscountStrategy(coupon: Coupon): DiscountStrategy {
    switch (coupon.type) {
      case 'PERCENTAGE': return new PercentageDiscount(coupon.value);
      case 'FLAT': return new FlatDiscount(coupon.value);
      case 'BOGO': return new BuyOneGetOneDiscount();
      default: return new PercentageDiscount(0);
    }
  }
}`
      },
    ];

    for (const q of questions) {
      const topicId = topicIds[q.topic];
      if (!topicId) { console.log(`Topic not found: ${q.topic}`); continue; }

      await client.query(
        `INSERT INTO lld_questions
         (topic_id, title, slug, difficulty, order_index, description, requirements, key_concepts, class_diagram, example_code, companies)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [topicId, q.title, q.slug, q.difficulty, q.order_index,
         q.description, q.requirements, q.key_concepts, q.class_diagram, q.example_code,
         JSON.stringify(q.companies)]
      );
    }

    await client.query('COMMIT');
    console.log('✅ LLD Part 2 seeded — 5 more deep questions added');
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
