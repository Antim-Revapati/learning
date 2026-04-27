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
        topic: 'lld-structural',
        title: 'Adapter and Facade Patterns',
        slug: 'adapter-facade-pattern',
        difficulty: 'Medium',
        order_index: 4,
        companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'],
        description: 'Two structural patterns that solve integration problems. Adapter converts incompatible interfaces. Facade simplifies complex subsystems.',
        requirements: `Adapter Pattern:
1. Implement adapter to make incompatible interfaces work together
2. Real example: legacy payment API integration
3. Object adapter vs Class adapter

Facade Pattern:
1. Implement facade to simplify a complex subsystem
2. Real example: home theater system
3. How it improves testability`,
        key_concepts: `ADAPTER:
Makes incompatible interfaces compatible. Like a power plug adapter.
Target interface: what your code expects
Adaptee: existing class with incompatible interface
Adapter: translates between them

Use when:
- Integrating third-party libraries with different interfaces
- Reusing legacy code with modern interface
- Multiple different APIs need to work the same way

FACADE:
Provides simplified interface to complex subsystem.
Like a TV remote — hides the complexity of hundreds of circuits.

Use when:
- Subsystem is complex (many classes, dependencies)
- Want simple public API for common use cases
- Improve testability (mock the facade, not 10 services)`,
        class_diagram: `// ADAPTER
interface PaymentProcessor { processPayment(amount: number, currency: string): boolean; }

// Legacy payment API (incompatible interface)
class LegacyPaymentGateway {
  makePayment(amountInCents: number, currencyCode: string): { success: boolean } {
    // old API format
    return { success: true };
  }
}

// Adapter — makes legacy work with modern interface
class LegacyPaymentAdapter implements PaymentProcessor {
  constructor(private legacy: LegacyPaymentGateway) {}
  
  processPayment(amount: number, currency: string): boolean {
    const amountInCents = Math.round(amount * 100); // convert
    const result = this.legacy.makePayment(amountInCents, currency);
    return result.success;
  }
}

// FACADE
class HomeTheaterFacade {
  constructor(
    private tv: TV,
    private amplifier: Amplifier,
    private dvdPlayer: DVDPlayer,
    private lights: Lights
  ) {}
  
  watchMovie(movie: string) {
    // Simple one-call instead of 6 separate calls
    this.lights.dim(30);
    this.tv.on();
    this.amplifier.on();
    this.amplifier.setVolume(5);
    this.dvdPlayer.on();
    this.dvdPlayer.play(movie);
  }
  
  endMovie() {
    this.lights.on();
    this.tv.off();
    this.amplifier.off();
    this.dvdPlayer.off();
  }
}`,
        example_code: `// Real-world: Unifying multiple payment providers

// Each payment provider has a different API
class StripeAPI {
  charge(amount: number, currency: string, token: string) {
    return fetch('/stripe/charge', { method: 'POST', body: JSON.stringify({amount, currency, source: token}) });
  }
}

class PayPalAPI {
  createPayment(totalAmount: number, currencyCode: string) {
    return fetch('/paypal/payment', { method: 'POST', body: JSON.stringify({amount: {total: totalAmount, currency: currencyCode}}) });
  }
}

class RazorpayAPI {
  initiatePayment(amountInPaisa: number, currency: string) {
    return fetch('/razorpay/orders', { method: 'POST', body: JSON.stringify({amount: amountInPaisa, currency}) });
  }
}

// Unified interface
interface PaymentGateway {
  pay(amount: number, currency: string, metadata: any): Promise<boolean>;
}

// Adapters
class StripeAdapter implements PaymentGateway {
  constructor(private stripe: StripeAPI) {}
  async pay(amount: number, currency: string, metadata: any) {
    const result = await this.stripe.charge(amount, currency, metadata.token);
    return result.ok;
  }
}

class PayPalAdapter implements PaymentGateway {
  constructor(private paypal: PayPalAPI) {}
  async pay(amount: number, currency: string, metadata: any) {
    const result = await this.paypal.createPayment(amount, currency);
    return result.ok;
  }
}

class RazorpayAdapter implements PaymentGateway {
  constructor(private razorpay: RazorpayAPI) {}
  async pay(amount: number, currency: string, metadata: any) {
    const amountInPaisa = amount * 100;
    const result = await this.razorpay.initiatePayment(amountInPaisa, currency);
    return result.ok;
  }
}

// Payment service — works with any provider!
class PaymentService {
  constructor(private gateway: PaymentGateway) {}
  
  async processOrder(orderId: string, amount: number) {
    const success = await this.gateway.pay(amount, 'INR', { orderId });
    if (!success) throw new Error('Payment failed');
    return { orderId, paid: true };
  }
}

// Switch providers by changing one line
const paymentService = new PaymentService(new StripeAdapter(new StripeAPI()));
// or: new PaymentService(new RazorpayAdapter(new RazorpayAPI()))`
      },

      {
        topic: 'lld-behavioral',
        title: 'Template Method and Iterator Patterns',
        slug: 'template-iterator-pattern',
        difficulty: 'Medium',
        order_index: 3,
        companies: ['Amazon', 'Google', 'Microsoft'],
        description: 'Template Method defines algorithm skeleton in base class, steps in subclasses. Iterator provides uniform traversal for different data structures.',
        requirements: `Template Method:
1. Implement with data export example (CSV vs JSON vs Excel)
2. How it enforces algorithm structure while allowing customization
3. Difference from Strategy pattern

Iterator Pattern:
1. Implement custom iterator for tree traversal
2. How it decouples traversal from data structure
3. JS built-in iteration protocol`,
        key_concepts: `TEMPLATE METHOD:
Abstract class defines the steps of an algorithm.
Some steps are abstract — subclasses must implement.
Some steps have default implementations — subclasses can override.

The template method calls all steps in order — subclasses can't change the sequence.

vs Strategy: 
Template Method uses inheritance (override methods).
Strategy uses composition (inject different algorithm objects).
Template Method: "please fill in these blanks in my algorithm"
Strategy: "which algorithm should I use?"

ITERATOR:
Provides a standard way to traverse a collection.
Collection doesn't expose its internal structure.
Client just calls next() and doesn't care HOW the collection is organized.
JS has built-in iteration protocol: Symbol.iterator + {next() → {value, done}}`,
        class_diagram: `// TEMPLATE METHOD
abstract class DataExporter {
  // Template method — defines the algorithm structure
  export(data: any[]): string {
    const prepared = this.prepareData(data);  // step 1
    const formatted = this.format(prepared);  // step 2 (abstract)
    return this.addHeader() + formatted + this.addFooter(); // step 3
  }
  
  prepareData(data: any[]) { return data.filter(Boolean); } // default implementation
  addHeader(): string { return ''; }  // default
  addFooter(): string { return ''; }  // default
  abstract format(data: any[]): string; // must override
}

class CSVExporter extends DataExporter {
  format(data: any[]): string {
    const keys = Object.keys(data[0]);
    const rows = data.map(row => keys.map(k => row[k]).join(','));
    return [keys.join(','), ...rows].join('\\n');
  }
  addHeader() { return 'sep=,\\n'; }
}

class JSONExporter extends DataExporter {
  format(data: any[]): string { return JSON.stringify(data, null, 2); }
}`,
        example_code: `// Report generation with Template Method
abstract class ReportGenerator {
  // Template method — can't be overridden
  generateReport(data: any) {
    this.validateData(data);
    const processed = this.processData(data);
    const formatted = this.formatReport(processed);
    this.sendReport(formatted);
  }
  
  validateData(data: any) {
    if (!data) throw new Error('No data provided');
  }
  
  abstract processData(data: any): any;
  abstract formatReport(data: any): string;
  
  sendReport(report: string) {
    console.log('Sending report:', report.substring(0, 100));
  }
}

class SalesReport extends ReportGenerator {
  processData(data: any) {
    return { total: data.reduce((sum: number, sale: any) => sum + sale.amount, 0), count: data.length };
  }
  formatReport(data: any): string {
    return \`Sales Report: \${data.count} sales, Total: ₹\${data.total}\`;
  }
}

class UserReport extends ReportGenerator {
  processData(data: any) {
    return { active: data.filter((u: any) => u.active).length, total: data.length };
  }
  formatReport(data: any): string {
    return \`User Report: \${data.active}/\${data.total} active users\`;
  }
}

// Iterator — Tree traversal
class TreeNode {
  constructor(public value: number, public left?: TreeNode, public right?: TreeNode) {}
}

// In-order iterator using generator
function* inOrder(node?: TreeNode): Generator<number> {
  if (!node) return;
  yield* inOrder(node.left);
  yield node.value;
  yield* inOrder(node.right);
}

const tree = new TreeNode(4,
  new TreeNode(2, new TreeNode(1), new TreeNode(3)),
  new TreeNode(6, new TreeNode(5), new TreeNode(7))
);

// Works with any traversal algorithm!
console.log([...inOrder(tree)]); // [1, 2, 3, 4, 5, 6, 7]
for (const val of inOrder(tree)) console.log(val);`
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
    console.log('✅ LLD Part 3 seeded');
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
