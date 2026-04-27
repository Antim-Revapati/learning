const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Add solution_approach column if not exists
    await client.query(`ALTER TABLE lld_questions ADD COLUMN IF NOT EXISTS solution_approach TEXT`);

    const questions = [
      // ═══════════════════════════════════════════════════════
      // OOP PRINCIPLES
      // ═══════════════════════════════════════════════════════
      {
        slug: 'solid-principles',
        key_concepts: `SOLID PRINCIPLES — The Foundation of Good Object-Oriented Design
═══════════════════════════════════════════════════════════════

These 5 principles were introduced by Robert C. Martin (Uncle Bob).
Every senior engineer is expected to know these deeply.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
S — SINGLE RESPONSIBILITY PRINCIPLE (SRP)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"A class should have only ONE reason to change."

This means: each class does exactly ONE thing and does it well.

BAD EXAMPLE (violates SRP):
class UserService {
  getUser(id) { /* database query */ }
  formatUserForEmail(user) { /* formatting logic */ }
  sendWelcomeEmail(user) { /* email sending */ }
  logUserActivity(user) { /* logging */ }
}
This class has 4 reasons to change: DB changes, email format changes, 
email provider changes, logging changes. That's wrong.

GOOD EXAMPLE (follows SRP):
class UserRepository { getUser(id) { /* only DB logic */ } }
class UserEmailFormatter { format(user) { /* only formatting */ } }
class EmailService { send(email) { /* only sending */ } }
class Logger { log(activity) { /* only logging */ } }

WHY IT MATTERS:
- Easier to test (each class tested independently)
- Easier to change (change one thing, only one class affected)
- Easier to understand (small focused classes)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
O — OPEN/CLOSED PRINCIPLE (OCP)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Open for extension, closed for modification."

You should be able to ADD new behavior WITHOUT changing existing code.

BAD EXAMPLE:
class PaymentProcessor {
  process(type, amount) {
    if (type === 'credit') { /* credit logic */ }
    else if (type === 'debit') { /* debit logic */ }
    else if (type === 'upi') { /* upi logic */ }
    // Every new payment type = modify this class!
  }
}

GOOD EXAMPLE:
interface PaymentMethod { process(amount): void; }
class CreditCard implements PaymentMethod { process(amount) { ... } }
class UPI implements PaymentMethod { process(amount) { ... } }
// Add new payment type = create new class, never touch existing code

HOW: Achieve OCP through interfaces, abstract classes, strategy pattern.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
L — LISKOV SUBSTITUTION PRINCIPLE (LSP)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Objects of a subclass should be replaceable with objects of 
the superclass without breaking the program."

If class B extends class A, you should be able to use B 
wherever A is used without anything breaking.

VIOLATION EXAMPLE (famous): 
class Rectangle {
  setWidth(w) { this.width = w; }
  setHeight(h) { this.height = h; }
  area() { return this.width * this.height; }
}
class Square extends Rectangle {
  setWidth(w) { this.width = w; this.height = w; } // both same!
  setHeight(h) { this.width = h; this.height = h; } // both same!
}
// Code that works with Rectangle BREAKS with Square:
function resize(rect) {
  rect.setWidth(5);
  rect.setHeight(10);
  // expects area = 50, but Square gives 100!
}

FIX: Square should NOT extend Rectangle. Both should implement Shape interface.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
I — INTERFACE SEGREGATION PRINCIPLE (ISP)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Clients should not be forced to depend on interfaces they don't use."

Many small specific interfaces > one big fat interface.

BAD EXAMPLE:
interface Animal {
  eat(): void;
  fly(): void;  // Dogs can't fly!
  swim(): void; // Eagles can't swim!
}
class Dog implements Animal {
  eat() { ... }
  fly() { throw new Error("Dogs can't fly!"); } // forced!
  swim() { ... }
}

GOOD EXAMPLE:
interface Eatable { eat(): void; }
interface Flyable { fly(): void; }
interface Swimmable { swim(): void; }

class Dog implements Eatable, Swimmable { eat() {...} swim() {...} }
class Eagle implements Eatable, Flyable { eat() {...} fly() {...} }

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
D — DEPENDENCY INVERSION PRINCIPLE (DIP)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"Depend on abstractions, not concretions."

High-level modules should not depend on low-level modules.
Both should depend on abstractions (interfaces).

BAD EXAMPLE:
class OrderService {
  private db = new MySQLDatabase(); // tightly coupled to MySQL!
  saveOrder(order) { this.db.save(order); }
}
// To switch to PostgreSQL, you must change OrderService!

GOOD EXAMPLE:
interface Database { save(data): void; }
class MySQLDatabase implements Database { save(data) {...} }
class PostgreSQL implements Database { save(data) {...} }

class OrderService {
  constructor(private db: Database) {} // depends on abstraction!
  saveOrder(order) { this.db.save(order); }
}
// Switch DB by just passing different implementation
new OrderService(new MySQLDatabase());
new OrderService(new PostgreSQL()); // works!

This is the foundation of Dependency Injection used in every framework.`,

        solution_approach: `HOW TO EXPLAIN SOLID IN AN INTERVIEW
════════════════════════════════════

When asked "Tell me about SOLID principles":

STEP 1: Give the one-line definition of each
STEP 2: Give a real-world example for each (use examples above)
STEP 3: Explain why each matters

MOST ASKED IN INTERVIEWS:
1. SRP — easiest to understand, asked most
2. OCP — how to make code extensible without breaking
3. DIP — foundation of dependency injection, asked in senior interviews

CONNECTING SOLID TO DESIGN PATTERNS:
- SRP → Observer pattern (separate concerns)
- OCP → Strategy pattern (extend without modifying)
- DIP → Factory pattern (depend on abstractions)

COMMON FOLLOW-UP QUESTIONS:
Q: "How do you know when a class violates SRP?"
A: When you describe the class using "AND" — "this class fetches users AND sends emails AND logs" — that's too many responsibilities.

Q: "How does DIP enable testing?"
A: By depending on interfaces, you can inject mock/fake implementations in tests without hitting real databases or APIs.`,
      },

      // ═══════════════════════════════════════════════════════
      // SINGLETON PATTERN
      // ═══════════════════════════════════════════════════════
      {
        slug: 'singleton-pattern',
        key_concepts: `SINGLETON PATTERN — Complete Theory
════════════════════════════════════════════════════════════

WHAT IS SINGLETON?
A Singleton ensures a class has ONLY ONE instance throughout 
the application's lifetime, and provides a global access point to it.

WHEN DO YOU NEED ONLY ONE INSTANCE?
- Database connection pool (expensive to create multiple)
- Logger (all code logs to same file)
- Configuration manager (one source of truth for config)
- Cache manager (one shared cache)
- Thread pool

HOW IT WORKS — THE MECHANICS:
1. Make the constructor PRIVATE (no one can call new Singleton())
2. Store the single instance in a static variable
3. Provide a static method getInstance() that:
   - Creates instance if it doesn't exist yet
   - Returns the existing instance if it does

THREAD SAFETY PROBLEM:
In multi-threaded environments, two threads can both check 
"instance == null" at the same time and both create instances!

SOLUTIONS:
1. Eager initialization: create at class loading time
2. Synchronized method: lock the whole method (slow)
3. Double-checked locking: only lock when instance is null
4. Bill Pugh Singleton: use inner static helper class (best in Java)

LAZY vs EAGER INITIALIZATION:
Lazy: create instance only when first needed (saves memory if never used)
Eager: create instance when class loads (simpler, thread-safe by default)

IS SINGLETON AN ANTI-PATTERN?
Some say yes! Problems with Singleton:
- Hard to test (global state = tests affect each other)
- Violates SRP (manages own lifecycle + does its job)
- Hidden dependencies (hard to see what uses it)

Modern alternative: Dependency Injection container manages single instances
without making the class itself a Singleton.

SINGLETON vs STATIC CLASS:
Static class: can't implement interfaces, can't be passed as parameter
Singleton: IS an object, can implement interfaces, can be injected`,

        solution_approach: `SOLUTION WALKTHROUGH — Singleton Pattern
═════════════════════════════════════════

PROBLEM: Design a Logger that:
- Only one instance exists
- All parts of app log to same file
- Thread-safe
- Lazy initialized

STEP 1: Identify what needs to be single
→ The Logger itself (one file, one writer)

STEP 2: Make constructor private
→ No one can do new Logger()

STEP 3: Create static instance variable
→ private static instance: Logger | null = null

STEP 4: Create getInstance() method
→ Check if null → create if yes → return

STEP 5: Add the actual functionality
→ log(), info(), error(), warn() methods

THREAD SAFETY IN JAVASCRIPT:
JavaScript is single-threaded (event loop), so basic Singleton
is automatically thread-safe in Node.js.
In Java/C++, you need synchronization.

INTERVIEW TIP:
Always mention the thread-safety concern even in JS interviews.
Shows you understand the broader concept.`,
      },

      // ═══════════════════════════════════════════════════════
      // FACTORY PATTERN  
      // ═══════════════════════════════════════════════════════
      {
        slug: 'factory-method-pattern',
        key_concepts: `FACTORY METHOD PATTERN — Complete Theory
════════════════════════════════════════════════════════════

WHAT IS FACTORY METHOD?
Factory Method is a creational pattern that provides an interface 
for creating objects but lets subclasses decide WHICH class to instantiate.

THE PROBLEM IT SOLVES:
Without Factory:
const shape = new Circle(); // tightly coupled to Circle
// If you want Triangle, you must change every place that says new Circle()!

With Factory:
const shape = ShapeFactory.create('circle');
// Change 'circle' to 'triangle' and it works everywhere!

THREE FACTORY VARIATIONS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. SIMPLE FACTORY (not a real pattern, but useful):
   One factory class with a static create() method.
   Uses if/else or switch to return different objects.
   
   class AnimalFactory {
     static create(type: string): Animal {
       if (type === 'dog') return new Dog();
       if (type === 'cat') return new Cat();
       throw new Error('Unknown animal');
     }
   }
   
   Problem: Adding new type = modifying factory (violates OCP)

2. FACTORY METHOD (the real pattern):
   Abstract factory method in base class.
   Each subclass overrides it to create specific product.
   
   abstract class Logistics {
     abstract createTransport(): Transport; // factory method
     
     planDelivery() {
       const transport = this.createTransport(); // uses factory method
       transport.deliver();
     }
   }
   class RoadLogistics extends Logistics {
     createTransport() { return new Truck(); }
   }
   class SeaLogistics extends Logistics {
     createTransport() { return new Ship(); }
   }

3. ABSTRACT FACTORY (family of factories):
   Creates families of related objects.
   Like a furniture factory that creates Chair + Sofa + Table all in same style.

WHEN TO USE FACTORY METHOD:
✅ You don't know exact class until runtime
✅ You want subclasses to control what gets created
✅ You want to encapsulate creation logic
✅ Creating objects requires complex setup

REAL WORLD EXAMPLES:
- React: createElement() is a factory
- Node.js: http.createServer() is a factory
- Database: connection.createStatement() is a factory
- UI Libraries: Button.create({ variant: 'primary' })`,

        solution_approach: `SOLUTION WALKTHROUGH — Notification Factory
═══════════════════════════════════════════

PROBLEM: Build a notification system that sends 
Email, SMS, or Push notifications. New notification 
types should be addable without changing existing code.

STEP 1: Define the Product Interface
→ interface Notification { send(message, recipient): void; }

STEP 2: Create Concrete Products  
→ class EmailNotification implements Notification
→ class SMSNotification implements Notification  
→ class PushNotification implements Notification

STEP 3: Create the Factory
→ class NotificationFactory {
     static create(type): Notification { ... }
   }

STEP 4: Use it
→ const notif = NotificationFactory.create('email');
→ notif.send('Hello', 'user@example.com');

ADDING A NEW TYPE:
→ Create WhatsAppNotification class
→ Add one line in factory: if (type === 'whatsapp') return new WhatsAppNotification()
→ ZERO changes to existing code!

KEY INSIGHT FOR INTERVIEW:
Factory pattern is OCP in action — open for extension (add new types),
closed for modification (don't touch existing code).`,
      },

      // ═══════════════════════════════════════════════════════
      // OBSERVER PATTERN
      // ═══════════════════════════════════════════════════════
      {
        slug: 'observer-pattern',
        key_concepts: `OBSERVER PATTERN — Complete Theory
════════════════════════════════════════════════════════════

WHAT IS OBSERVER?
Observer defines a ONE-TO-MANY dependency between objects.
When one object (Subject/Observable) changes state, 
ALL its dependents (Observers) are notified automatically.

REAL WORLD ANALOGY:
YouTube channel (Subject) → Subscribers (Observers)
When you upload a video, ALL subscribers get notified.
Subscribers can subscribe or unsubscribe anytime.

THE PROBLEM IT SOLVES:
Without Observer:
class StockPrice {
  updatePrice(price) {
    emailService.notify(price);    // tightly coupled!
    dashboard.refresh(price);      // tightly coupled!
    mobileApp.push(price);         // tightly coupled!
    // Adding new listener = modify this class!
  }
}

With Observer:
class StockPrice {
  updatePrice(price) {
    this.notifyAll(price); // doesn't know who's listening!
  }
}
// Listeners register themselves — StockPrice stays clean

COMPONENTS:
1. Subject (Observable): Has the data, manages list of observers
   - subscribe(observer)
   - unsubscribe(observer)
   - notify() — calls update() on all observers

2. Observer (interface): 
   - update(data) — called when subject changes

3. Concrete Observers: EmailService, Dashboard, MobileApp
   Each implements update() differently

PUSH vs PULL MODEL:
Push: Subject sends data directly to observers in notify(data)
Pull: Subject just says "I changed!", observers pull data they need
Push is more common. Pull is better when observers need different data.

JAVASCRIPT BUILT-IN OBSERVER:
EventEmitter in Node.js IS the Observer pattern!
  emitter.on('event', callback)   // subscribe
  emitter.emit('event', data)     // notify
  emitter.off('event', callback)  // unsubscribe

DOM Events also use Observer:
  button.addEventListener('click', handler) // subscribe
  button.click() // notify (internally)

React uses Observer indirectly — useState updates trigger re-renders.

OBSERVER vs PUBSUB:
Observer: direct reference between subject and observers (same process)
Pub/Sub: message broker in between (Kafka, RabbitMQ) — can be distributed

WHEN TO USE:
✅ One object's change requires updating others
✅ You don't know how many objects need to change
✅ Loose coupling between related objects needed
✅ Event systems, notifications, reactive programming`,

        solution_approach: `SOLUTION WALKTHROUGH — Stock Price Alert System
════════════════════════════════════════════════

PROBLEM: Build a stock price system where multiple 
clients (mobile app, email alerts, dashboard, trading bot) 
get notified when stock price changes.

STEP 1: Define Observer interface
→ interface Observer { update(stock: string, price: number): void; }

STEP 2: Define Subject interface
→ interface Subject {
     subscribe(observer: Observer): void;
     unsubscribe(observer: Observer): void;
     notify(): void;
   }

STEP 3: Implement Stock (the Subject)
→ class Stock implements Subject {
     private observers: Observer[] = [];
     private price: number = 0;
     
     subscribe(o) { this.observers.push(o); }
     unsubscribe(o) { this.observers = this.observers.filter(obs => obs !== o); }
     
     setPrice(price) {
       this.price = price;
       this.notify(); // auto-notify all when price changes
     }
     
     notify() {
       this.observers.forEach(o => o.update(this.name, this.price));
     }
   }

STEP 4: Create Concrete Observers
→ class EmailAlert implements Observer {
     update(stock, price) { sendEmail(\`\${stock} is now ₹\${price}\`); }
   }
→ class MobileApp implements Observer {
     update(stock, price) { pushNotification(\`\${stock}: ₹\${price}\`); }
   }
→ class TradingBot implements Observer {
     update(stock, price) {
       if (price < this.threshold) this.buyStock(stock);
     }
   }

STEP 5: Wire it up
→ const infosys = new Stock('INFY');
→ infosys.subscribe(new EmailAlert());
→ infosys.subscribe(new TradingBot(1400));
→ infosys.setPrice(1380); // both get notified automatically

INTERVIEW KEY POINT:
Observer = loose coupling. Stock doesn't know WHO is listening.
Adding a new listener (SMS, Telegram) = zero changes to Stock class.`,
      },

      // ═══════════════════════════════════════════════════════
      // STRATEGY PATTERN
      // ═══════════════════════════════════════════════════════
      {
        slug: 'strategy-pattern',
        key_concepts: `STRATEGY PATTERN — Complete Theory
════════════════════════════════════════════════════════════

WHAT IS STRATEGY?
Strategy defines a family of algorithms, encapsulates each one,
and makes them interchangeable. The algorithm can vary 
independently from clients that use it.

SIMPLE DEFINITION:
Instead of hardcoding an algorithm, put it in a separate class.
Swap algorithms at runtime without changing the context class.

THE PROBLEM IT SOLVES:
class Sorter {
  sort(data, type) {
    if (type === 'bubble') { /* bubble sort */ }
    else if (type === 'quick') { /* quick sort */ }
    else if (type === 'merge') { /* merge sort */ }
    // Adding new sort = modify Sorter class (violates OCP)
  }
}

WITH STRATEGY:
interface SortStrategy { sort(data: number[]): number[]; }
class BubbleSort implements SortStrategy { sort(data) {...} }
class QuickSort implements SortStrategy { sort(data) {...} }

class Sorter {
  constructor(private strategy: SortStrategy) {}
  sort(data) { return this.strategy.sort(data); }
  setStrategy(strategy) { this.strategy = strategy; } // swap at runtime!
}

REAL WORLD USES:
1. Payment processing (credit card, UPI, netbanking — all interchangeable)
2. Compression (zip, gzip, bzip — swap based on file type)
3. Authentication (OAuth, email/password, SSO)
4. Routing algorithms (fastest, shortest, avoid tolls)
5. Discount calculation (flat, percentage, buy-one-get-one)

STRATEGY vs FACTORY:
Factory: which object to CREATE
Strategy: which ALGORITHM to use

STRATEGY vs STATE:
Both have similar structure but different intent:
Strategy: the context doesn't change algorithm on its own (client sets it)
State: the object changes its own algorithm based on internal state

WHEN TO USE:
✅ You need different variants of an algorithm
✅ Algorithm needs to be swappable at runtime
✅ You want to eliminate conditionals (if/else chains)
✅ Multiple classes differ only in their behavior

STRATEGY = RUNTIME POLYMORPHISM
It's the pattern that makes polymorphism practical.
Instead of if/else → inject the right behavior.`,

        solution_approach: `SOLUTION WALKTHROUGH — Discount Calculator
══════════════════════════════════════════

PROBLEM: E-commerce cart with multiple discount types:
- Flat discount (₹100 off)
- Percentage discount (10% off)  
- Buy 2 Get 1 Free
- Seasonal discount (varies)
New discount types added regularly.

STEP 1: Define Strategy interface
→ interface DiscountStrategy {
     calculate(cartTotal: number, items: CartItem[]): number;
     // returns discount amount
   }

STEP 2: Implement each strategy
→ class FlatDiscount implements DiscountStrategy {
     constructor(private amount: number) {}
     calculate(total) { return Math.min(this.amount, total); }
   }

→ class PercentageDiscount implements DiscountStrategy {
     constructor(private percent: number) {}
     calculate(total) { return total * (this.percent / 100); }
   }

→ class BuyTwoGetOneFree implements DiscountStrategy {
     calculate(total, items) {
       // Sort by price, every 3rd item (lowest) is free
       const sorted = [...items].sort((a,b) => a.price - b.price);
       let discount = 0;
       for (let i = 0; i < sorted.length; i += 3) {
         discount += sorted[i].price; // every 3rd item free
       }
       return discount;
     }
   }

STEP 3: Context class (Shopping Cart)
→ class ShoppingCart {
     private discount: DiscountStrategy = new NoDiscount();
     
     setDiscountStrategy(strategy: DiscountStrategy) {
       this.discount = strategy;
     }
     
     checkout() {
       const total = this.calculateTotal();
       const discountAmount = this.discount.calculate(total, this.items);
       return total - discountAmount;
     }
   }

STEP 4: Usage
→ const cart = new ShoppingCart();
→ cart.addItem(laptop, 50000);
→ cart.addItem(mouse, 1500);

→ // Apply coupon
→ if (couponCode === 'FLAT500') {
→   cart.setDiscountStrategy(new FlatDiscount(500));
→ } else if (couponCode === 'SAVE10') {
→   cart.setDiscountStrategy(new PercentageDiscount(10));
→ }

→ cart.checkout(); // correct discount applied

ADDING NEW DISCOUNT TYPE:
→ Create SeasonalDiscount class implementing DiscountStrategy
→ Zero changes to ShoppingCart or other strategies!`,
      },

      // ═══════════════════════════════════════════════════════
      // DESIGN PARKING LOT
      // ═══════════════════════════════════════════════════════
      {
        slug: 'design-parking-lot',
        key_concepts: `DESIGN PARKING LOT — Theory First
════════════════════════════════════════════════════════════

WHY THIS PROBLEM IS ASKED:
Parking Lot tests your ability to:
1. Break a real system into classes
2. Apply OOP principles (inheritance, polymorphism)
3. Think about edge cases
4. Use appropriate design patterns

HOW TO APPROACH ANY LLD PROBLEM:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

STEP 1: Gather Requirements
Ask the interviewer:
- What types of vehicles? (motorcycle, car, truck)
- What types of spots? (small, medium, large)
- Multiple floors? Multiple entrances?
- Pricing model? (hourly, flat rate?)
- Any special features? (handicapped spots, EV charging?)

STEP 2: Identify Core Entities (nouns)
Read the problem and extract nouns:
→ Vehicle, Spot, Ticket, ParkingLot, Floor, EntrancePanel, ExitPanel

STEP 3: Identify Actions (verbs → methods)
→ park(), leave(), findSpot(), calculateFee(), generateTicket()

STEP 4: Define Relationships
→ ParkingLot HAS many Floors
→ Floor HAS many Spots
→ Spot IS-A type (SmallSpot, MediumSpot, LargeSpot)
→ Vehicle IS-A type (Motorcycle, Car, Truck)
→ Ticket BELONGS-TO a Vehicle and references a Spot

STEP 5: Apply Design Patterns
→ Strategy: for pricing (hourly vs flat rate)
→ Factory: for creating vehicles
→ Singleton: for ParkingLot (one lot in system)
→ Observer: notify when spots available

KEY DESIGN DECISIONS:
1. Which vehicle fits which spot?
   - Motorcycle → Small, Medium, Large (fits all)
   - Car → Medium, Large
   - Truck → Large only
   
2. How to find available spot efficiently?
   - Naive: scan all spots O(N) — bad for large lots
   - Better: maintain count per type, queue of available spots O(1)

3. How to handle multiple floors?
   - ParkingLot contains list of Floors
   - Each Floor contains list of Spots
   - Search floor by floor

4. Pricing strategy?
   - HourlyPricing: rate × hours
   - DailyPricing: flat rate per day
   - WeeklyPricing: discounted weekly rate

ENUM vs CONSTANTS:
Use enums for finite sets of values:
- VehicleType: MOTORCYCLE, CAR, TRUCK
- SpotType: SMALL, MEDIUM, LARGE
- SpotStatus: AVAILABLE, OCCUPIED, RESERVED`,

        solution_approach: `SOLUTION WALKTHROUGH — Step by Step
════════════════════════════════════

ENTITIES TO BUILD:
1. VehicleType enum (MOTORCYCLE, CAR, TRUCK)
2. SpotType enum (SMALL, MEDIUM, LARGE)
3. Vehicle abstract class → Motorcycle, Car, Truck extend it
4. ParkingSpot class with type, status, floor, spotNumber
5. ParkingFloor class with list of spots, methods to find spot
6. Ticket class with entry time, spot, vehicle
7. PricingStrategy interface → HourlyPricing, FlatPricing
8. ParkingLot class (Singleton) — main controller

CLASS RELATIONSHIPS:
ParkingLot (1) ──── (many) ParkingFloor
ParkingFloor (1) ──── (many) ParkingSpot
ParkingSpot ──── (0 or 1) Vehicle (when occupied)
Ticket ──── (1) Vehicle + (1) ParkingSpot

FINDING A SPOT ALGORITHM:
1. Determine vehicle type → get compatible spot types
2. For each floor: search for available compatible spot
3. Return first found spot (or null if full)
4. Mark spot as OCCUPIED
5. Create and return Ticket

CALCULATING FEE:
exitTime - entryTime = duration in hours
fee = Math.ceil(hours) × ratePerHour

For different vehicles:
Motorcycle: ₹20/hour
Car: ₹40/hour  
Truck: ₹80/hour

HANDLING EDGE CASES:
- Lot is full → throw ParkingLotFullException
- Invalid ticket → throw InvalidTicketException
- Vehicle already parked → check before parking
- Night charges → can be added to pricing strategy`,
      },

      // ═══════════════════════════════════════════════════════
      // DESIGN ELEVATOR
      // ═══════════════════════════════════════════════════════
      {
        slug: 'design-elevator-system',
        key_concepts: `ELEVATOR SYSTEM DESIGN — Theory
════════════════════════════════════════════════════════════

WHY ELEVATOR IS A GREAT LLD QUESTION:
It tests: State machines, Scheduling algorithms, OOP design.
It's complex enough to show depth but simple enough to implement.

CORE CONCEPTS TO UNDERSTAND:

1. ELEVATOR STATES (State Pattern):
Every elevator is always in one of these states:
- IDLE: not moving, waiting for request
- MOVING_UP: traveling upward
- MOVING_DOWN: traveling downward
- DOOR_OPEN: stopped, doors open
- MAINTENANCE: out of service

State determines what actions are valid.
Pressing "close door" only works in DOOR_OPEN state.
Moving only happens when NOT in DOOR_OPEN state.

2. REQUEST TYPES:
External Request: Person on floor presses UP or DOWN button
  → "I'm on floor 5, want to go UP"
  → Any elevator can serve this

Internal Request: Person inside elevator presses floor number
  → "Take me to floor 12"  
  → Only THIS elevator serves this

3. SCHEDULING ALGORITHMS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FCFS (First Come First Served):
Serve requests in order received.
Simple but inefficient — elevator zigzags.

SCAN (Elevator Algorithm — most realistic):
Move in one direction, serve all requests along the way.
When no more requests in this direction, reverse.
Like a real elevator! Efficient, no starvation.

LOOK Algorithm (improved SCAN):
Same as SCAN but only goes as far as the last request.
Doesn't go to top/bottom unnecessarily.

Example — SCAN algorithm:
Elevator at floor 3, going UP
Pending requests: 1, 5, 8, 2, 12
Order served: 5, 8, 12 → then reverses → 2, 1

4. MULTIPLE ELEVATORS — DISPATCHER:
When multiple elevators exist, need to decide WHICH elevator 
serves each external request.

Dispatcher strategies:
- Nearest elevator: send closest idle elevator
- Direction preference: prefer elevator already going in same direction
- Load balancing: distribute evenly

5. DESIGN PATTERNS USED:
State Pattern: elevator behavior changes based on state
Observer Pattern: floors observe elevator to know when it arrives
Strategy Pattern: interchangeable scheduling algorithms
Command Pattern: requests as command objects (undo is cancel)`,

        solution_approach: `SOLUTION WALKTHROUGH — Elevator System
════════════════════════════════════════

ENTITIES:
1. Direction enum: UP, DOWN, IDLE
2. ElevatorState enum: IDLE, MOVING, DOOR_OPEN, MAINTENANCE
3. Request class: { floor, direction, type (EXTERNAL/INTERNAL) }
4. Elevator class: main class managing movement
5. ElevatorController/Dispatcher: manages multiple elevators
6. Floor class (optional): has up/down buttons

ELEVATOR CLASS RESPONSIBILITIES:
- currentFloor: number
- state: ElevatorState
- direction: Direction
- pendingRequests: sorted set of floors to visit
- addRequest(floor): add to pending
- move(): advance to next floor
- openDoor() / closeDoor()
- processNextRequest(): determine where to go next

SCAN ALGORITHM IMPLEMENTATION:
pendingRequests split into two lists:
- upRequests: floors above current, sorted ascending
- downRequests: floors below current, sorted descending

If going UP:
  serve next item in upRequests
  when upRequests empty → switch to DOWN → serve downRequests

If going DOWN:
  serve next item in downRequests  
  when downRequests empty → switch to UP → serve upRequests

DISPATCHER LOGIC:
For each external request:
1. Find elevators already moving in same direction AND will pass requested floor
2. If found → assign to nearest such elevator
3. If not → find idle elevator closest to requested floor
4. If none idle → find elevator that will finish soonest

INTERVIEW TIPS:
- Start with single elevator, then extend to multiple
- Always mention the scheduling algorithm by name
- Draw state transition diagram for the elevator states
- Ask about number of elevators, floors before starting`,
      },
    ];

    for (const q of questions) {
      await client.query(
        `UPDATE lld_questions 
         SET key_concepts = $1, solution_approach = $2
         WHERE slug = $3`,
        [q.key_concepts, q.solution_approach, q.slug]
      );
      console.log(`✅ Updated: ${q.slug}`);
    }

    await client.query('COMMIT');
    console.log('\n✅ LLD complete theory added to all questions');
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
