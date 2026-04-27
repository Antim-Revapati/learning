const pool = require("../config/db");
const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const cases = [
      {
        title:
          "How Razorpay Processes ₹5 Lakh Crore in Payments — Indian Fintech at Scale",
        slug: "razorpay-payments-scale",
        company: "Razorpay",
        category: "backend",
        difficulty: "Hard",
        order_index: 11,
        tags: [
          "payments",
          "idempotency",
          "webhooks",
          "distributed-transactions",
          "fintech",
        ],
        description:
          "Razorpay processes payments for 8 million businesses across India. How do they guarantee payment reliability, implement webhooks at scale, handle UPI/cards/wallets, and maintain 99.99% uptime for mission-critical payments?",
        problem_statement: `Razorpay's engineering challenges:

Scale (2023):
- 8 million+ businesses using Razorpay
- ₹5 lakh crore+ annual GMV (Gross Merchandise Value)
- 450+ payment modes (UPI, cards, netbanking, wallets, EMI)
- Peak: Indian festivals (Diwali sales, IPL ticket sales) — 10x normal load
- Latency requirement: payment response < 3 seconds

Core challenges:
1. IDEMPOTENCY: Customer clicks "Pay" twice — charge only once
2. EXACTLY-ONCE DELIVERY: Webhook to merchant must fire exactly once, not zero or two
3. DISTRIBUTED TRANSACTIONS: Money leaves customer bank → arrives merchant account. Multiple systems involved.
4. UPI COMPLEXITY: 50+ banks, each with different reliability and response times
5. RECONCILIATION: Match payment records across Razorpay, banks, merchants at end of day`,

        solution: `IDEMPOTENCY — THE FOUNDATION:
Every payment request has a unique idempotency_key (order_id).
Before processing: check if key exists in idempotency store (Redis).
If exists: return cached response (payment was already processed).
If not: process payment, store result with key.

This handles: double-click, network retry, client timeout + retry.
Idempotency store in Redis with 24-hour TTL.

PAYMENT STATE MACHINE:
Payment is a state machine, not a simple transaction.
States: created → authorized → captured → settled
         created → failed
         authorized → refunded

Each state transition is an event stored immutably.
Event sourcing: current state = replay of all events.
Why: payment disputes, chargebacks, reconciliation all need audit trail.

UPI INTEGRATION — THE HARD PART:
UPI involves: customer bank + NPCI switch + merchant bank + Razorpay.
Any leg can fail or timeout.

Razorpay's approach:
1. Customer initiates UPI payment
2. Razorpay calls NPCI via UPI API
3. NPCI sends push notification to customer's bank
4. Customer approves on UPI app
5. Bank sends callback to Razorpay (can take 10-120 seconds)
6. Razorpay updates payment status, sends webhook to merchant

Problem: What if callback never comes?
Solution: Polling + timeout.
If no callback in 120 seconds → poll NPCI for status.
If payment success found → process.
If timeout → mark as failed, refund if bank charged.

WEBHOOK DELIVERY — EXACTLY ONCE:
Merchant needs to know when payment is confirmed.
Razorpay sends HTTP POST to merchant's webhook URL.

Reliability challenge:
- Merchant server might be down
- Merchant server responds slowly (timeout)
- Network error

Solution: Webhook queue with retry logic.
1. Payment confirmed → publish to Kafka
2. Webhook worker picks up → sends to merchant
3. If merchant server returns 200 → success, mark delivered
4. If failure → retry with exponential backoff (5s, 10s, 30s, 1m, 5m, 30m, 1h)
5. After 24 hours of failures → alert merchant, mark as exhausted

Exactly-once: merchant webhook handler must be idempotent!
Razorpay sends Razorpay-Signature header for verification.
Merchant should store processed payment IDs and ignore duplicates.

RECONCILIATION:
End of day: Razorpay records must match bank records must match merchant records.
Banks send settlement files (CSV) with all transactions.
Razorpay's reconciliation engine:
1. Parse settlement file
2. Match each entry to Razorpay payment record
3. Unmatched entries → investigation queue
4. Disputes: chargeback filed by customer → freeze funds → resolve

PEAK LOAD (IPL ticket sales):
When BCCI releases IPL tickets: 5M users trying to buy simultaneously.
Razorpay backend gets 100x normal load in 60 seconds.
Their approach:
- Pre-scale: auto-scale triggered before event based on announcement
- Queue: payment requests buffered in SQS
- Rate limiting: per-merchant rate limits to prevent one merchant killing others
- Circuit breakers: if HDFC is down, route to fallback payment methods`,

        key_decisions: `Decision 1: Event sourcing for payment state
Alternative: Update single record with latest status.
Why events: Payment audit trail is legally required in India. Disputes need full history.
Can replay events to rebuild state. Easy to add new derived views.
Cost: More storage, slightly more complex reads.

Decision 2: Webhook retries with exponential backoff
Alternative: Retry immediately, fail fast.
Why backoff: Merchant server recovering from crash needs time. Immediate retries make recovery harder.
Exponential backoff gives merchant time to recover.
Cost: Delayed webhook delivery (up to 24 hours in worst case).

Decision 3: Redis for idempotency store
Alternative: PostgreSQL for idempotency.
Why Redis: In-memory = microsecond lookup. Idempotency check is on the critical path of payment.
Adding 1ms DB query to critical path is unacceptable.
TTL support: automatically expires old keys.`,

        lessons_learned: `1. IDEMPOTENCY IS NOT OPTIONAL IN FINTECH
Every payment operation must be idempotent.
Network errors are normal. Retries are normal.
"Process this payment" must be safe to call 100 times.
Design idempotency from day 1 — adding it later means rewriting everything.

2. PAYMENT IS A DISTRIBUTED SYSTEM PROBLEM
Money doesn't move atomically. Multiple banks, NPCI, Razorpay all involved.
Any component can fail at any time.
Design for failure: timeouts, retries, fallbacks, reconciliation.
Eventual consistency: money WILL end up in the right place, just maybe not instantly.

3. RECONCILIATION IS THE SAFETY NET
No matter how good your system, edge cases cause mismatches.
A robust reconciliation system catches what the real-time system misses.
Many payment companies' real reliability comes from good reconciliation.

4. WEBHOOKS MUST HAVE RETRY LOGIC
HTTP POST to merchant server will fail sometimes.
Without retry: merchant never knows payment succeeded → doesn't ship order → customer complaint.
Good webhook system: retry with backoff, alert on sustained failure, provide webhook logs for merchants.

5. PEAK LOAD IS PREDICTABLE IN INDIA
IPL, Diwali, Big Billion Day, India vs Pakistan match — these are known.
Pre-scale before the event. Have a runbook. Test with load simulation.
Reactive scaling is too slow when load spikes in 60 seconds.`,

        code_example: `// Idempotent payment processing with webhook delivery

class PaymentProcessor {
  constructor(redis, db, kafkaProducer) {
    this.redis = redis;
    this.db = db;
    this.kafka = kafkaProducer;
  }

  async processPayment(request) {
    const { orderId, amount, customerId, paymentMethod } = request;
    const idempotencyKey = \`payment:\${orderId}\`;

    // Check idempotency
    const cached = await this.redis.get(idempotencyKey);
    if (cached) {
      console.log(\`Duplicate request for order \${orderId}, returning cached result\`);
      return JSON.parse(cached);
    }

    // Begin payment - create in 'created' state
    const payment = await this.db.query(
      \`INSERT INTO payments (order_id, amount, customer_id, status, created_at)
       VALUES ($1, $2, $3, 'created', NOW()) RETURNING id\`,
      [orderId, amount, customerId]
    );
    const paymentId = payment.rows[0].id;

    try {
      // Call payment gateway
      const gatewayResult = await this.callGateway({ paymentId, amount, paymentMethod });

      // Record state transition event
      await this.db.query(
        \`INSERT INTO payment_events (payment_id, event_type, event_data, created_at)
         VALUES ($1, 'captured', $2, NOW())\`,
        [paymentId, JSON.stringify(gatewayResult)]
      );

      // Update payment status
      await this.db.query(
        \`UPDATE payments SET status = 'captured', gateway_ref = $1 WHERE id = $2\`,
        [gatewayResult.transactionId, paymentId]
      );

      const result = { paymentId, status: 'captured', transactionId: gatewayResult.transactionId };

      // Cache for idempotency (24 hour TTL)
      await this.redis.setex(idempotencyKey, 86400, JSON.stringify(result));

      // Queue webhook for merchant
      await this.kafka.send({
        topic: 'payment-webhooks',
        messages: [{
          key: orderId,
          value: JSON.stringify({
            event: 'payment.captured',
            paymentId,
            orderId,
            amount,
            timestamp: new Date().toISOString(),
          })
        }]
      });

      return result;

    } catch (err) {
      // Record failure event
      await this.db.query(
        \`INSERT INTO payment_events (payment_id, event_type, event_data, created_at)
         VALUES ($1, 'failed', $2, NOW())\`,
        [paymentId, JSON.stringify({ error: err.message })]
      );

      await this.db.query(
        \`UPDATE payments SET status = 'failed' WHERE id = $1\`, [paymentId]
      );

      throw err;
    }
  }
}

// Webhook delivery with retry
class WebhookDelivery {
  async deliverWithRetry(webhook, maxAttempts = 7) {
    const delays = [5, 10, 30, 60, 300, 1800, 3600]; // seconds

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const response = await fetch(webhook.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Razorpay-Signature': this.generateSignature(webhook.payload),
          },
          body: JSON.stringify(webhook.payload),
          signal: AbortSignal.timeout(10000), // 10s timeout
        });

        if (response.ok) {
          await this.markDelivered(webhook.id, attempt + 1);
          return;
        }
      } catch (err) {
        console.log(\`Webhook attempt \${attempt + 1} failed: \${err.message}\`);
      }

      if (attempt < maxAttempts - 1) {
        await new Promise(r => setTimeout(r, delays[attempt] * 1000));
      }
    }

    await this.markExhausted(webhook.id);
    await this.alertMerchant(webhook.merchantId);
  }
}`,
      },

      {
        title:
          "How Swiggy Built Real-time Order Tracking — WebSockets at Scale",
        slug: "swiggy-realtime-tracking",
        company: "Swiggy",
        category: "backend",
        difficulty: "Medium",
        order_index: 12,
        tags: [
          "websockets",
          "real-time",
          "kafka",
          "geospatial",
          "push-notifications",
        ],
        description:
          "Swiggy shows you exactly where your delivery partner is in real-time. How do they track 300,000+ delivery partners simultaneously, push location updates to millions of customers, and maintain low latency across India?",
        problem_statement: `Swiggy's real-time tracking challenge:

Numbers:
- 300,000+ delivery partners across India
- Sending GPS every 3-5 seconds = 60,000-100,000 location updates/second
- Millions of active orders — each customer watching their delivery
- Tracking must be live, accurate, and smooth

The engineering problem: how do you push a partner's location to a specific customer in under 500ms, at this scale?

Naive approach: Customer polls server for location every 3 seconds.
Problem: 1 million customers × 1 request/3 seconds = 330,000 requests/second just for polling. Most with no new data.

Better: Push updates only when location changes.`,

        solution: `ARCHITECTURE: PUBLISH-SUBSCRIBE WITH WEBSOCKETS

Partner phone → location update → Kafka → Location service → Push to customer WebSocket.

DELIVERY PARTNER SIDE:
Swiggy app on partner's phone sends GPS every 3 seconds via HTTP POST.
Location service: validates, stores in Redis (current location), publishes to Kafka.

KAFKA AS MESSAGE BUS:
Topic: partner-locations
Partition by order_id — all updates for one order go to same partition.
Why partition by order: consumers processing an order always see updates in order.

Location event: { partnerId, orderId, lat, lng, timestamp, speed, heading }

CUSTOMER SIDE — WEBSOCKET:
When customer opens order tracking, they establish a WebSocket connection.
WebSocket server subscribes to Kafka topic for their order's partition.
When location event arrives → push to customer's WebSocket.

Result: partner location → customer screen in < 500ms.

SCALING WEBSOCKET SERVERS:
Problem: Customer's WebSocket might be on Server A. Partner's location arrives on Server B.
Solution: Redis Pub/Sub.
Server A subscribes to Redis channel: "order-{orderId}-location".
Server B receives partner update → publishes to Redis channel.
Server A receives from Redis → pushes to customer WebSocket.

This way ANY server can receive the partner update and route to correct customer.

GEOFENCING:
When does "preparing" become "picked up"?
When does "near you" notification trigger?

Geofence: virtual boundary around restaurant (100m radius) and customer address.
When partner enters restaurant geofence → trigger "partner arrived at restaurant".
When partner enters delivery geofence → trigger "partner nearby" notification.

Uses S2 geometry cells for efficient geofence checking.

FALLBACK — LONG POLLING:
Some networks don't support WebSockets (corporate firewalls, old browsers).
Fallback: long polling — client sends request, server holds it open until update.
Worse than WebSocket but better than regular polling.`,

        key_decisions: `Decision 1: WebSocket over SSE (Server-Sent Events)
Alternative: SSE — simpler, one-way push from server.
Why WebSocket: bidirectional — customer can send "I've received the order" ack.
Also: same connection handles control messages (order cancelled, partner changed).

Decision 2: Kafka partition by order_id
Alternative: Partition by partner_id.
Why order_id: Customer only cares about THEIR order. 
If partitioned by partner, consumer must filter across all orders.
By order: consumer gets only relevant events.

Decision 3: Redis Pub/Sub for cross-server routing
Alternative: Dedicated routing layer with connection registry.
Why Redis: Already in the stack. Pub/Sub is simple and fast.
Cost: Redis becomes a critical dependency for real-time features.`,

        lessons_learned: `1. WEBSOCKETS CHANGE YOUR ARCHITECTURE
HTTP: stateless, any server can handle any request.
WebSockets: stateful, connection persists with one server.
Need: load balancer with sticky sessions OR cross-server communication (Redis pub/sub).
Plan for this before building. Retrofitting is painful.

2. KAFKA MAKES REAL-TIME SYSTEMS MANAGEABLE
Without Kafka: location service directly calls WebSocket service. Tight coupling.
With Kafka: loose coupling. Location service publishes. WebSocket service subscribes.
Can add more consumers (analytics, ETA recalculation) without changing location service.

3. BATTERY AND BANDWIDTH MATTER FOR MOBILE APPS
Partner's phone sends GPS every 3 seconds — this drains battery.
Swiggy engineers had to balance: accuracy vs battery life.
5 seconds instead of 3: 40% less GPS wakes, significant battery saving.
Some accuracy lost. Track the tradeoff, measure real-world impact.

4. GRACEFUL DEGRADATION IS ESSENTIAL
WebSocket fails → fall back to long polling.
Long polling fails → fall back to regular polling.
Regular polling fails → show "tracking unavailable".
Users expect delivery apps to work even in bad network conditions.

5. ETA CALCULATION MUST RECALCULATE IN REAL-TIME
Static ETA at order time becomes wrong immediately.
Recalculate ETA every 30 seconds using: current partner location + current traffic.
Each Kafka location event triggers ETA recalculation.
Push new ETA to customer if it changes by > 2 minutes.`,

        code_example: `// Real-time location tracking with WebSocket + Redis Pub/Sub

// SERVER: WebSocket handler
const WebSocket = require('ws');
const Redis = require('ioredis');

class OrderTrackingServer {
  constructor() {
    this.wss = new WebSocket.Server({ port: 8080 });
    this.redis = new Redis();
    this.subscriber = new Redis(); // separate connection for pub/sub
    this.connections = new Map(); // orderId -> Set of WebSocket connections
  }

  start() {
    this.wss.on('connection', (ws, req) => {
      const orderId = this.parseOrderId(req.url);
      if (!orderId) { ws.close(); return; }

      // Register connection
      if (!this.connections.has(orderId)) {
        this.connections.set(orderId, new Set());
        // Subscribe to Redis channel for this order
        this.subscriber.subscribe(\`order:\${orderId}:location\`, (err) => {
          if (!err) console.log(\`Subscribed to order \${orderId}\`);
        });
      }
      this.connections.get(orderId).add(ws);

      // Send current partner location immediately
      this.sendCurrentLocation(ws, orderId);

      ws.on('close', () => {
        const orderConns = this.connections.get(orderId);
        orderConns?.delete(ws);
        if (orderConns?.size === 0) {
          this.connections.delete(orderId);
          this.subscriber.unsubscribe(\`order:\${orderId}:location\`);
        }
      });
    });

    // Listen for partner location updates from Redis
    this.subscriber.on('message', (channel, message) => {
      const orderId = channel.split(':')[1];
      const location = JSON.parse(message);
      this.broadcastToOrder(orderId, location);
    });
  }

  async sendCurrentLocation(ws, orderId) {
    const location = await this.redis.get(\`order:\${orderId}:current-location\`);
    if (location) ws.send(location);
  }

  broadcastToOrder(orderId, location) {
    const connections = this.connections.get(orderId) || new Set();
    const message = JSON.stringify(location);
    connections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) ws.send(message);
    });
  }

  parseOrderId(url) {
    return new URL(\`ws://localhost\${url}\`).searchParams.get('orderId');
  }
}

// PARTNER LOCATION RECEIVER: publishes to Redis
class LocationReceiver {
  constructor(redis, kafka) {
    this.redis = redis;
    this.kafka = kafka;
  }

  async receiveLocation(partnerId, orderId, lat, lng) {
    const location = { partnerId, orderId, lat, lng, timestamp: Date.now() };

    // Store current location (for new subscribers)
    await this.redis.setex(
      \`order:\${orderId}:current-location\`,
      3600, // 1 hour TTL
      JSON.stringify(location)
    );

    // Store in sorted set for route history (score = timestamp)
    await this.redis.zadd(
      \`order:\${orderId}:route\`,
      Date.now(),
      JSON.stringify({ lat, lng })
    );

    // Publish to Redis pub/sub (reaches all WebSocket servers)
    await this.redis.publish(
      \`order:\${orderId}:location\`,
      JSON.stringify(location)
    );

    // Publish to Kafka for analytics, ETA recalculation, etc.
    await this.kafka.send({
      topic: 'partner-locations',
      messages: [{ key: orderId, value: JSON.stringify(location) }]
    });
  }
}

// CLIENT: React hook for order tracking
function useOrderTracking(orderId) {
  const [location, setLocation] = useState(null);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);

  useEffect(() => {
    const ws = new WebSocket(\`wss://tracking.swiggy.com?orderId=\${orderId}\`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (event) => {
      const location = JSON.parse(event.data);
      setLocation(location);
    };

    // Reconnect on disconnect
    ws.onclose = () => {
      setTimeout(() => {
        // Reconnect logic
        wsRef.current = new WebSocket(\`wss://tracking.swiggy.com?orderId=\${orderId}\`);
      }, 2000);
    };

    return () => ws.close();
  }, [orderId]);

  return { location, connected };
}`,
      },
    ];

    for (const c of cases) {
      await client.query(
        `INSERT INTO case_studies (title, slug, company, category, difficulty, description, problem_statement, solution, key_decisions, lessons_learned, code_example, tags, order_index)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [
          c.title,
          c.slug,
          c.company,
          c.category,
          c.difficulty,
          c.description,
          c.problem_statement,
          c.solution,
          c.key_decisions,
          c.lessons_learned,
          c.code_example,
          JSON.stringify(c.tags),
          c.order_index,
        ],
      );
    }

    await client.query("COMMIT");
    console.log(`✅ Case studies part 3 — ${cases.length} more`);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ Failed:", err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};
seed();
