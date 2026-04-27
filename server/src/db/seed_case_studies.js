const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cases = [

      // ═══════════════════════════════════════════════════════════════
      // SYSTEM / ARCHITECTURE CASE STUDIES
      // ═══════════════════════════════════════════════════════════════
      {
        title: 'How Netflix Serves 250 Million Users Without Going Down',
        slug: 'netflix-architecture',
        company: 'Netflix',
        category: 'architecture',
        difficulty: 'Hard',
        order_index: 1,
        tags: ['microservices', 'resilience', 'cdn', 'chaos-engineering'],
        description: 'Netflix serves 250M+ subscribers streaming video simultaneously. How do they maintain 99.99% uptime, handle peak loads (like when a new season drops), and recover from failures automatically?',
        problem_statement: `Netflix in 2008 had a monolith that crashed regularly. On August 2008, a database corruption took Netflix offline for 3 days. They had a single point of failure. As they grew to millions of users, the monolith couldn't scale — one service going down took everything down.

Key challenges:
1. Scale from thousands to hundreds of millions of users
2. Global distribution — users in 190+ countries
3. Peak loads when new seasons drop (Squid Game launch crashed many systems)
4. Video streaming requires low latency and high bandwidth
5. Maintain 99.99% uptime (less than 1 hour downtime per year)`,

        solution: `Netflix's solution was a complete architectural transformation over 7 years (2008-2015).

1. MICROSERVICES MIGRATION
Netflix broke the monolith into 700+ independent microservices.
Each service: independently deployable, independently scalable, owns its data.
Teams: "Two pizza teams" — small teams own their services end-to-end.
Result: A failure in recommendations doesn't affect video playback.

2. AWS CLOUD MIGRATION
Moved everything to AWS (multiple regions: US-East, US-West, EU, Asia).
Services run across multiple Availability Zones.
If one zone fails, traffic automatically routes to others.
No single data center = no single point of failure.

3. CDN — OPEN CONNECT
Netflix built their OWN CDN (Open Connect Appliances).
Physical boxes placed inside ISP data centers (Comcast, AT&T, etc.).
Pre-populate the boxes with popular content during off-peak hours.
80% of Netflix traffic served from ISP's own building — never hits the internet!
Result: Lower latency, lower cost, better quality.

4. CHAOS ENGINEERING — CHAOS MONKEY
Netflix deliberately kills random services in production.
If a service can't handle failure, they find out during business hours not 3am.
Chaos Monkey → Chaos Kong (kills entire AWS regions) → Chaos Gorilla.
"If it hurts, do it more often" — forced them to build truly resilient systems.

5. CIRCUIT BREAKERS (Hystrix)
When a downstream service is slow/down, stop calling it.
Instead: return cached/default data immediately.
Circuit states: Closed → Open (failures) → Half-open (retry).
Prevents cascade failures: one slow service doesn't freeze everything.

6. STATELESS SERVICES
All Netflix microservices are stateless.
State lives in databases, caches (EVCache = Netflix's Memcached).
Any instance can serve any request.
Horizontal scaling: add more instances during peak, remove during off-peak.

7. API GATEWAY (Zuul)
Single entry point for all client requests.
Handles: authentication, routing, rate limiting, A/B testing.
Clients call one endpoint; Zuul fans out to correct microservices.`,

        key_decisions: `Decision 1: Move to microservices (not just "cloud")
Alternative: Scale the monolith vertically (bigger servers).
Why microservices won: Independent scaling, independent deployments, team autonomy.
Cost: Increased operational complexity, need for service discovery, distributed tracing.

Decision 2: Build own CDN instead of using Akamai/Cloudflare
Alternative: Pay existing CDN provider.
Why own CDN won: Netflix is too large — they control quality, save billions, can optimize for video specifically.
Cost: Massive capital investment, ISP partnerships, ongoing maintenance.

Decision 3: Chaos Engineering in PRODUCTION
Alternative: Test in staging environment.
Why production: Staging never perfectly mirrors production. Real failures happen with real load.
Cost: Actual user impact during chaos experiments (mitigated by careful scheduling).

Decision 4: Polyglot persistence (different DB for different services)
Each service picks the right database for its needs.
User data: MySQL (relational, ACID)
Recommendations: Cassandra (high write throughput)
Search: Elasticsearch
Cache: EVCache (Memcached-based)
Cost: Operational complexity, no single DB team expertise applies everywhere.`,

        lessons_learned: `1. FAILURE IS INEVITABLE — DESIGN FOR IT
Don't ask "will it fail?" — ask "when it fails, what happens?"
Netflix's mantra: "Everything fails, all the time." (Werner Vogels, AWS)
Build fallbacks, graceful degradation, circuit breakers from day 1.

2. MICROSERVICES COMPLEXITY IS REAL
Microservices solve scaling problems but create operational complexity.
You need: service discovery, distributed tracing, API gateway, centralized logging.
Don't adopt microservices for a small team — monolith first.

3. CDN IS NOT OPTIONAL AT SCALE
Static content (images, videos, JS bundles) should NEVER come from origin servers at scale.
CDN: lower latency, lower origin load, cheaper bandwidth.
Netflix serves 15% of global internet traffic — CDN made this possible.

4. STATELESS = HORIZONTAL SCALE
Any state in memory = can't scale horizontally.
Move state to external store (Redis, DB). Embrace stateless service design.

5. DEPLOY FREQUENTLY, FAIL FAST
Netflix does thousands of deploys per day.
Small, frequent changes are safer than big, infrequent ones.
If something breaks, it's easier to find and rollback.

6. METRICS EVERYTHING
You can't improve what you don't measure.
Netflix tracks: streaming quality (bitrate, buffering), business metrics (hours watched), infrastructure metrics (latency, error rates).
Alerts on anomalies before users notice.`,

        code_example: `// Circuit Breaker Pattern (inspired by Netflix Hystrix)
// This is the pattern that prevented Netflix cascade failures

class CircuitBreaker {
  constructor(fn, options = {}) {
    this.fn = fn;
    this.failureThreshold = options.failureThreshold || 5;
    this.successThreshold = options.successThreshold || 2;
    this.timeout = options.timeout || 60000; // 1 minute

    this.state = 'CLOSED'; // CLOSED = working, OPEN = failing, HALF_OPEN = testing
    this.failureCount = 0;
    this.successCount = 0;
    this.lastFailureTime = null;
  }

  async call(...args) {
    if (this.state === 'OPEN') {
      // Check if enough time has passed to retry
      if (Date.now() - this.lastFailureTime > this.timeout) {
        this.state = 'HALF_OPEN';
        console.log('Circuit breaker: HALF_OPEN — trying again');
      } else {
        // Return fallback immediately without calling the service
        throw new Error('Circuit breaker is OPEN — service unavailable');
      }
    }

    try {
      const result = await this.fn(...args);
      this.onSuccess();
      return result;
    } catch (err) {
      this.onFailure();
      throw err;
    }
  }

  onSuccess() {
    this.failureCount = 0;
    if (this.state === 'HALF_OPEN') {
      this.successCount++;
      if (this.successCount >= this.successThreshold) {
        this.state = 'CLOSED';
        this.successCount = 0;
        console.log('Circuit breaker: CLOSED — service recovered');
      }
    }
  }

  onFailure() {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.failureThreshold || this.state === 'HALF_OPEN') {
      this.state = 'OPEN';
      console.log('Circuit breaker: OPEN — stopping calls to failing service');
    }
  }
}

// Usage: Wrap unreliable service calls
const recommendationService = new CircuitBreaker(
  async (userId) => {
    const response = await fetch(\`/api/recommendations/\${userId}\`);
    if (!response.ok) throw new Error('Recommendation service failed');
    return response.json();
  },
  { failureThreshold: 5, timeout: 30000 }
);

// In your application code
async function getRecommendations(userId) {
  try {
    return await recommendationService.call(userId);
  } catch (err) {
    // Fallback to popular content when circuit is open
    console.log('Using fallback recommendations');
    return getPopularContent();
  }
}

// Netflix's Chaos Monkey concept in code
class ChaosMonkey {
  constructor(probability = 0.001) { // 0.1% chance of killing a service
    this.probability = probability;
  }

  maybeKill(serviceName) {
    if (Math.random() < this.probability) {
      console.log(\`🐒 Chaos Monkey killed: \${serviceName}\`);
      throw new Error(\`Service \${serviceName} was killed by Chaos Monkey\`);
    }
  }
}`,
      },

      {
        title: 'How Uber Handles 15 Million Rides Per Day — Real-time Matching at Scale',
        slug: 'uber-realtime-matching',
        company: 'Uber',
        category: 'system',
        difficulty: 'Hard',
        order_index: 2,
        tags: ['geospatial', 'real-time', 'kafka', 'microservices', 'matching'],
        description: 'Uber matches millions of riders with drivers in seconds, across 10,000+ cities, in real-time. How do they track driver locations, run matching algorithms, calculate surge pricing, and handle all of this at massive scale?',
        problem_statement: `Uber's core engineering challenge: match a rider requesting a ride with the nearest available driver in under 1 second, globally, millions of times per day.

Specific challenges:
1. Driver location updates: 1 million+ active drivers each sending GPS location every 4 seconds = 15,000 writes/second just for locations
2. Geospatial matching: Find all drivers within 2km radius of a rider instantly
3. Surge pricing: Calculate real-time supply/demand ratios for each micro-zone
4. ETA calculation: Accurate arrival time considering traffic, route
5. Fault tolerance: A driver matching failure = customer lost forever`,

        solution: `DRIVER LOCATION TRACKING:

Architecture: Drivers' phones send GPS coordinates every 4 seconds via WebSocket.
Uber's supply service receives these and stores in:
- In-memory store (Redis) for current location — sub-millisecond reads
- Persistent store (Cassandra) for history — high write throughput

Why not MySQL? 15,000+ writes/second would kill a traditional SQL DB.
Cassandra: designed for high-throughput writes, eventual consistency is fine for location.

GEOSPATIAL MATCHING — S2 GEOMETRY:
Google's S2 library divides Earth into cells at multiple levels.
Level 12 cell ≈ 3.3 km² — roughly neighborhood size.
Level 15 cell ≈ 50 m² — roughly a city block.

How matching works:
1. Rider requests ride at location (lat, lng)
2. Convert to S2 cell at level 12
3. Look up drivers in that cell AND neighboring cells (8 neighbors)
4. Filter by: available status, vehicle type, rating
5. Rank by estimated pickup time (not just distance — traffic matters!)
6. Send offer to top N drivers simultaneously
7. First to accept gets the ride

This is O(1) lookup — no scanning all drivers globally!

SURGE PRICING ENGINE:
Uber divides cities into hexagons (H3 library by Uber — open sourced).
For each hexagon, track in real-time:
- Demand: ride requests in last 5 minutes
- Supply: available drivers

Surge multiplier = f(demand/supply ratio)
If demand/supply > 2x → surge kicks in to:
1. Attract more drivers to the area
2. Reduce demand (higher price = fewer requests)

System processes this for thousands of hexagons across 10,000 cities.
Kafka streams location updates → Flink (stream processing) → surge calculator → pricing API.

ETA CALCULATION:
Simple: straight-line distance ÷ average speed = wrong!
Uber's approach:
1. Real-time traffic data from HERE Maps and their own historical data
2. Machine learning model trained on billions of historical trips
3. Inputs: time of day, day of week, weather, special events
4. Output: ETA with 95% accuracy within 2 minutes`,

        key_decisions: `Decision 1: WebSocket over HTTP polling for driver location
HTTP polling every 4 seconds: 1M drivers × 15 requests/min = 15M requests/min. 
WebSocket: persistent connection, driver pushes updates.
Result: 10x fewer connections to manage, lower latency.

Decision 2: Redis for current location, Cassandra for history
Redis: entire driver location index fits in RAM. Reads in <1ms.
Cassandra: append-only writes for location history. Scales linearly.
Alternative: Single PostgreSQL — couldn't handle write throughput.

Decision 3: Show surge price BEFORE confirming ride
Alternative: Charge surge without upfront warning.
Why transparency won: Users who see and accept surge don't churn.
Hidden surge = massive backlash (and eventually regulation).

Decision 4: Offer ride to multiple drivers simultaneously
Alternative: Offer to nearest, wait, then try next on decline.
Problem: Cascade of timeouts when drivers don't respond.
Solution: Offer to top 3 simultaneously, first to accept wins.
Result: Faster matching, better reliability.`,

        lessons_learned: `1. GEOSPATIAL PROBLEMS NEED GEOSPATIAL SOLUTIONS
Don't store lat/lng in a regular SQL column and SELECT WHERE latitude BETWEEN...
Use: S2 cells, H3 hexagons, PostGIS, or Elasticsearch geo queries.
Proper geospatial indexing = O(1) vs O(n) for nearby search.

2. STREAM PROCESSING IS THE FUTURE OF REAL-TIME
Kafka + Flink/Spark Streaming = process millions of events per second.
Batch processing (run a job every hour) can't power real-time features.
Uber's surge pricing would be useless if it ran hourly instead of per-second.

3. READ-HEAVY VS WRITE-HEAVY — DESIGN DIFFERENTLY
Driver location: write-heavy (15K writes/sec) → Cassandra
Rider profile: read-heavy → MySQL with caching
Don't use the same database architecture for both.

4. IN-MEMORY = SPEED, BUT PLAN FOR FAILURE
Uber keeps driver locations in Redis (RAM).
RAM is volatile — what if Redis crashes?
Solution: Redis persistence + standby replica + rebuild from Cassandra on failure.
Design for the restart, not just the happy path.

5. ML IN PRODUCTION IS DIFFERENT FROM ML IN NOTEBOOKS
Uber's ETA model runs on millions of requests per second.
Model must be: fast (ms inference), versioned, A/B testable, monitored for drift.
Separate ML serving infrastructure from business logic.`,

        code_example: `// S2-inspired geospatial driver matching
// Simplified version of how Uber finds nearby drivers

class GeoIndex {
  constructor() {
    // In production: Redis with geospatial commands
    // Here: simplified grid-based approach
    this.cells = new Map(); // cellKey -> Set of driverIds
    this.drivers = new Map(); // driverId -> { lat, lng, status, ... }
  }

  // Convert lat/lng to cell key (simplified S2)
  latLngToCell(lat, lng, precision = 2) {
    const cellLat = Math.floor(lat * Math.pow(10, precision)) / Math.pow(10, precision);
    const cellLng = Math.floor(lng * Math.pow(10, precision)) / Math.pow(10, precision);
    return \`\${cellLat}:\${cellLng}\`;
  }

  // Get neighboring cells (8 neighbors + current)
  getNeighboringCells(lat, lng, precision = 2) {
    const step = 1 / Math.pow(10, precision);
    const cells = [];
    for (let dlat = -1; dlat <= 1; dlat++) {
      for (let dlng = -1; dlng <= 1; dlng++) {
        cells.push(this.latLngToCell(lat + dlat * step, lng + dlng * step, precision));
      }
    }
    return cells;
  }

  // Driver updates location every 4 seconds
  updateDriverLocation(driverId, lat, lng) {
    const driver = this.drivers.get(driverId);

    // Remove from old cell
    if (driver) {
      const oldCell = this.latLngToCell(driver.lat, driver.lng);
      this.cells.get(oldCell)?.delete(driverId);
    }

    // Add to new cell
    const newCell = this.latLngToCell(lat, lng);
    if (!this.cells.has(newCell)) this.cells.set(newCell, new Set());
    this.cells.get(newCell).add(driverId);

    this.drivers.set(driverId, { lat, lng, lastUpdate: Date.now() });
  }

  // Find nearby available drivers for a ride request
  findNearbyDrivers(riderLat, riderLng, radiusKm = 2) {
    const nearbyCells = this.getNeighboringCells(riderLat, riderLng);
    const candidates = new Set();

    // Collect all drivers in nearby cells
    for (const cellKey of nearbyCells) {
      const driversInCell = this.cells.get(cellKey) || new Set();
      driversInCell.forEach(id => candidates.add(id));
    }

    // Filter and rank by distance + ETA
    return [...candidates]
      .map(driverId => {
        const driver = this.drivers.get(driverId);
        const distance = this.haversineDistance(riderLat, riderLng, driver.lat, driver.lng);
        const etaMinutes = this.estimateETA(distance);
        return { driverId, distance, etaMinutes, ...driver };
      })
      .filter(d => d.distance <= radiusKm)
      .sort((a, b) => a.etaMinutes - b.etaMinutes) // nearest ETA first
      .slice(0, 5); // top 5 drivers
  }

  haversineDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI/180) *
              Math.cos(lat2 * Math.PI/180) * Math.sin(dLng/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }

  estimateETA(distanceKm) {
    // Simplified: assume 30km/h average in city
    return Math.ceil(distanceKm / 30 * 60);
  }
}

// Surge pricing calculation
class SurgePricing {
  calculateMultiplier(demand, supply) {
    if (supply === 0) return 3.0; // max surge when no drivers
    const ratio = demand / supply;

    if (ratio < 1.0) return 1.0;   // no surge
    if (ratio < 1.5) return 1.2;   // 1.2x
    if (ratio < 2.0) return 1.5;   // 1.5x
    if (ratio < 3.0) return 2.0;   // 2.0x
    return Math.min(3.0, ratio);    // cap at 3x
  }
}`,
      },

      {
        title: 'How WhatsApp Sends 100 Billion Messages Per Day With Only 50 Engineers',
        slug: 'whatsapp-messaging',
        company: 'WhatsApp',
        category: 'backend',
        difficulty: 'Hard',
        order_index: 3,
        tags: ['messaging', 'erlang', 'websocket', 'ejabberd', 'frugality'],
        description: 'When Facebook acquired WhatsApp in 2014 for $19 billion, WhatsApp had 450 million users and only 32 engineers. How did they build a system handling 100B messages/day with a tiny team and minimal cost?',
        problem_statement: `WhatsApp's engineering challenge: real-time messaging at massive scale.

Numbers at acquisition (2014):
- 450 million active users
- 18 billion messages received per day
- 36 billion messages sent per day
- 32 engineers total (now ~50)
- Single most important metric: MESSAGE DELIVERY RELIABILITY

Challenges:
1. Real-time delivery: Messages must arrive within seconds, not minutes
2. Offline delivery: User might be offline — store and deliver when online
3. Read receipts: ✓ delivered, ✓✓ read — requires acknowledgment protocol  
4. End-to-end encryption: Messages must be unreadable in transit
5. Media: Photos, videos, audio — large binary data alongside small text messages
6. Multi-device: Same account on phone + tablet + desktop`,

        solution: `TECHNOLOGY CHOICE — ERLANG:
WhatsApp chose Erlang, a 1986 language designed for telecom switches.
Why? Erlang was built for: millions of concurrent connections, fault tolerance, hot code reloading (update without restart).
One Erlang process per connection — millions of lightweight processes.
Erlang's "Let it crash" philosophy: processes crash cleanly and restart.

vs Node.js: Erlang has better multi-core usage, proven reliability at scale.
vs Java: Erlang has lighter-weight concurrency (actors vs threads).

XMPP PROTOCOL (modified):
WhatsApp started with ejabberd — open source XMPP server.
XMPP = protocol for real-time messaging (originally for instant messaging).
WhatsApp heavily modified ejabberd:
- Custom extensions for read receipts, media, groups
- Store-and-forward for offline messages
- Binary encoding instead of XML (smaller payload, faster parsing)

CONNECTION MANAGEMENT:
WebSocket/TCP persistent connection from phone to WhatsApp server.
When connection drops (network switch, background), messages queue server-side.
When reconnected: server delivers queued messages.

MESSAGE FLOW:
1. Alice sends message → Alice's phone → Alice's server node
2. Server stores message in queue → Sends delivery ACK to Alice
3. Server determines Bob's server node (via consistent hashing on phone number)
4. Forwards message to Bob's server node
5. Bob's server holds message until Bob is online
6. Bob comes online → Message delivered → Bob's phone sends received ACK
7. Server sends ✓✓ read receipt to Alice when Bob opens chat

END-TO-END ENCRYPTION (Signal Protocol):
WhatsApp adopted Signal Protocol in 2016.
Each device has a unique key pair (public + private).
Messages encrypted with recipient's public key.
Only recipient's private key can decrypt — WhatsApp servers see only ciphertext.
Even WhatsApp cannot read your messages.

MEDIA HANDLING:
Text messages: go through WhatsApp servers (tiny — few hundred bytes)
Media (photos/videos): Upload to separate media server (similar to S3)
Share only the media URL + encryption key in the chat message
Recipient downloads media directly from media server
Server never sees decrypted media content

GROUPS:
Group message = one message per recipient (fan-out at server)
1000-person group, 1 message = 1000 individual message deliveries
Client-side encryption: sender encrypts once per recipient
Groups > 1000 people: WhatsApp uses broadcast lists (one-to-many without mutual encryption)`,

        key_decisions: `Decision 1: Erlang over Java/Node.js
Alternative: Build on Java (everyone knows it) or Node.js (team expertise).
Why Erlang: Telecom-grade reliability. One process per connection = millions of concurrent users on one server.
WhatsApp ran 2 million+ connections per server. Java would need 10x more servers.
Cost: Smaller talent pool, steep learning curve.

Decision 2: Modify existing XMPP server (ejabberd) vs build from scratch
Alternative: Build custom messaging protocol and server.
Why ejabberd: Proven, fast to market. Then customize what matters.
Cost: Erlang codebase hard to maintain for non-Erlang experts.

Decision 3: Store NO messages on server after delivery
Alternative: Store messages on server (like iMessage, Telegram).
Why no storage: Privacy, cost, simplicity. Messages live on devices.
Cost: No cross-device message sync until multi-device support added years later.

Decision 4: No ads, no games, no bloat
WhatsApp's founders explicitly rejected ads and extra features.
Focused 100% on reliability and simplicity.
Cost: Less revenue than competitors.
Result: Product people actually love and trust.`,

        lessons_learned: `1. RIGHT TOOL FOR THE JOB — even if unpopular
Erlang was unusual choice. Every recruiter said "good luck hiring."
But Erlang's properties (actor model, fault tolerance) were perfect for messaging.
Don't default to the popular choice — evaluate fit to your problem.

2. SMALL TEAMS MOVE FASTER AND BUILD BETTER SYSTEMS
WhatsApp: 32 engineers, 450M users.
Google Buzz: ~100 engineers, few million users, died.
Constraints force elegant solutions. Extra engineers add communication overhead.

3. DO ONE THING EXTREMELY WELL
WhatsApp: just messaging. Fast, reliable, private.
vs competitors who added: payments, games, news, bots, channels.
Users came to WhatsApp BECAUSE it was simple.
Feature creep is often product death.

4. FRUGALITY IS A FEATURE
WhatsApp's cost per user was fraction of competitors.
Efficient architecture = less servers = less cost = can offer free service.
When you grow to 2B users, even a $0.001 cost per user per day = $730M/year.

5. DELIVERY RELIABILITY > DELIVERY SPEED
WhatsApp prioritized: every message WILL arrive (eventually).
Even if delayed, users trust WhatsApp. Messages don't disappear.
Compare to SMS: no delivery confirmation, messages can silently fail.
The ✓ checkmarks are a trust mechanism, not just a feature.

6. PROTOCOL DESIGN MATTERS LONG-TERM
WhatsApp's custom XMPP binary protocol was efficient from day 1.
Adding encryption later was painful — required protocol changes.
Design for privacy, extensibility, and efficiency upfront.`,

        code_example: `// Message delivery with acknowledgment protocol
// Simplified version of WhatsApp's store-and-forward

class MessageQueue {
  constructor() {
    this.pending = new Map();   // messageId -> message (undelivered)
    this.delivered = new Set(); // messageId (delivered, awaiting read)
  }

  store(messageId, message) {
    this.pending.set(messageId, {
      ...message,
      timestamp: Date.now(),
      retries: 0,
    });
  }

  markDelivered(messageId) {
    const msg = this.pending.get(messageId);
    if (msg) {
      this.pending.delete(messageId);
      this.delivered.add(messageId);
      return true;
    }
    return false;
  }

  getPendingForUser(userId) {
    return [...this.pending.values()].filter(m => m.recipientId === userId);
  }
}

class MessagingServer {
  constructor() {
    this.connections = new Map();  // userId -> WebSocket
    this.queues = new Map();       // userId -> MessageQueue
    this.messageId = 0;
  }

  // User connects (opens app)
  onConnect(userId, ws) {
    this.connections.set(userId, ws);

    // Deliver any queued messages
    const queue = this.queues.get(userId);
    if (queue) {
      const pending = queue.getPendingForUser(userId);
      pending.forEach(msg => this.deliver(userId, msg));
    }

    ws.on('close', () => {
      this.connections.delete(userId);
    });

    ws.on('message', (data) => {
      const { type, messageId } = JSON.parse(data);
      if (type === 'ACK_DELIVERED') this.handleDeliveryAck(messageId, userId);
      if (type === 'ACK_READ') this.handleReadAck(messageId, userId);
    });
  }

  // Send message from sender to recipient
  async send(senderId, recipientId, content) {
    const messageId = \`msg_\${++this.messageId}\`;
    const message = { messageId, senderId, recipientId, content, timestamp: Date.now() };

    // Initialize queue if needed
    if (!this.queues.has(recipientId)) {
      this.queues.set(recipientId, new MessageQueue());
    }

    // Store for delivery
    this.queues.get(recipientId).store(messageId, message);

    // Send delivery ACK to sender immediately (✓ single tick)
    this.sendToUser(senderId, { type: 'MSG_SENT', messageId });

    // Try to deliver if recipient is online
    if (this.connections.has(recipientId)) {
      this.deliver(recipientId, message);
    }

    return messageId;
  }

  deliver(userId, message) {
    const ws = this.connections.get(userId);
    if (ws) {
      ws.send(JSON.stringify({ type: 'NEW_MESSAGE', ...message }));
    }
  }

  // Recipient's phone acknowledged receipt (✓✓ double tick)
  handleDeliveryAck(messageId, recipientId) {
    const queue = this.queues.get(recipientId);
    if (queue?.markDelivered(messageId)) {
      // Notify sender that message was delivered
      const message = queue.delivered.has(messageId);
      // In real system: look up sender and notify them
      console.log(\`Message \${messageId} delivered to \${recipientId}\`);
    }
  }

  sendToUser(userId, data) {
    const ws = this.connections.get(userId);
    ws?.send(JSON.stringify(data));
  }
}`,
      },

      // ═══════════════════════════════════════════════════════════════
      // FRONTEND / REACT CASE STUDIES
      // ═══════════════════════════════════════════════════════════════
      {
        title: 'How Facebook Rebuilt the Web with React — Birth of Component Architecture',
        slug: 'facebook-react-birth',
        company: 'Meta',
        category: 'frontend',
        difficulty: 'Medium',
        order_index: 4,
        tags: ['react', 'virtual-dom', 'component-architecture', 'performance'],
        description: 'In 2011, Facebook was struggling with performance and code maintainability. Engineers created React as an internal tool to solve specific problems. How did they arrive at the component model, virtual DOM, and one-way data flow?',
        problem_statement: `Facebook's 2011 engineering crisis:

1. CHAT NOTIFICATION BUG (The Catalyst)
Facebook's notification bar showed new messages. The count was frequently wrong.
Team fixed it, it broke elsewhere. Fixed that, the original bug came back.
Two-way data binding (the Angular/Knockout style) created complex, unpredictable updates.
When data changed, it triggered cascading UI updates that were impossible to reason about.

2. PERFORMANCE
As Facebook's feed grew more complex (photos, videos, ads, likes, comments), the DOM updates became slow.
Re-rendering large DOM trees on every small data change was expensive.
Manipulating the DOM is the most expensive operation in a browser.

3. MAINTAINABILITY
Template-based approach (Mustache, Handlebars) separated logic and view.
But they were always deeply coupled — changing one broke the other.
Large codebase had jQuery spaghetti — impossible to understand which code owned which DOM nodes.`,

        solution: `Jordan Walke (Facebook engineer) had an idea in 2011:
What if we treat UI as a pure function of state?
UI = f(state) — given the same state, always render the same UI.

INSIGHT 1: COMPONENTS
Instead of templates + controllers, treat each UI element as a self-contained component.
A component owns its state and renders its own UI.
Composition: complex UIs are just trees of simple components.
Like functions: each component takes inputs (props), returns UI.

INSIGHT 2: VIRTUAL DOM
Directly manipulating the DOM is slow.
What if we manipulate a JavaScript object (virtual DOM) instead?
Virtual DOM = JS object representation of what the DOM should look like.
Algorithm: diff old vDOM vs new vDOM → apply only the differences to real DOM.
This is called reconciliation.

INSIGHT 3: ONE-WAY DATA FLOW
Angular/Knockout: two-way binding (data ↔ view — both can change each other).
React: data flows in ONE direction: State → Component → UI.
UI events call functions that update state.
State updates trigger re-render.
Predictable, traceable, debuggable.

WHY JSX:
Initially controversial — mixing HTML in JavaScript?!
But: templates (Handlebars) had the same coupling, just uglier.
JSX makes component composition obvious and type-checkable.
It compiles to React.createElement() calls — just JavaScript.

THE RESULT:
Facebook launched React internally (2011) → React Chat → Newsfeed.
Open sourced at JSConf US (2013).
Community resistance: "Why is HTML in JavaScript?!"
Then: adoption exploded because it actually worked.`,

        key_decisions: `Decision 1: Virtual DOM instead of direct DOM manipulation
Alternative: Smart DOM diffing (like Knockout) without virtual DOM.
Why vDOM: Enables React to compute optimal updates without knowing the current DOM state.
Enables server-side rendering (no browser DOM needed).
Enables React Native (render to native views instead of DOM).
Cost: Memory overhead of maintaining two trees.

Decision 2: One-way data flow instead of two-way binding
Alternative: Two-way binding (Angular 1 style) — less code to write.
Why one-way: Predictable, traceable, easier to debug.
When notification counter bug struck Facebook, one-way flow made the source of truth clear.
Cost: More verbose — must explicitly handle UI → state updates.

Decision 3: JSX (HTML-in-JavaScript) despite community resistance
Alternative: Template DSL or separate files (like Vue .vue files).
Why JSX: Leverages full JavaScript power in templates. No special template syntax to learn.
Type-checking templates. Component composition is clean.
Cost: Initial WTF reaction from everyone who saw it.

Decision 4: Re-render everything, diff to optimize
Alternative: Fine-grained reactivity (like Svelte/Vue) — only update what changed.
Why full re-render: Simpler mental model. No need to track exactly what changed.
Diffing algorithm handles optimization automatically.
Cost: React.memo, useCallback needed to prevent unnecessary work.`,

        lessons_learned: `1. SOLVE YOUR OWN REAL PROBLEM, THEN GENERALIZE
React was born from a real, painful problem at Facebook (the notification bug).
Not a theoretical "better way to do UI."
The best developer tools come from real pain, not academic elegance.

2. CONTROVERSIAL IDEAS CAN BE REVOLUTIONARY
JSX was universally mocked at 2013 JSConf.
"You're mixing concerns! Separation of concerns!"
But JSX was the right choice for the component model.
Don't let the "that's not how it's done" crowd stop you.

3. SIMPLE MENTAL MODEL WINS LONG-TERM
React's "UI = f(state)" is simple enough to fit on a napkin.
This simplicity meant anyone could learn and contribute to it.
Complex systems that optimize everything are hard to teach, debug, and extend.

4. THE DOM IS SLOW — BATCH YOUR UPDATES
Every DOM manipulation triggers layout recalculation.
React's lesson: batch all changes, apply once.
In your own code: avoid multiple DOM reads/writes in loops. Use document fragments.

5. DECLARATIVE > IMPERATIVE FOR UI
Imperative: "Find the element, remove class, add class, update text."
Declarative: "The button should be red and say 'Loading'."
Declarative code is easier to understand and less error-prone.
React popularized declarative UI — now Vue, Svelte, Angular all follow this model.`,

        code_example: `// The evolution React was trying to solve

// ── BEFORE REACT: jQuery imperative spaghetti ──
// Notification counter — the actual bug Facebook had
let count = 0;

function updateNotificationCount(newCount) {
  count = newCount;
  // Manual DOM manipulation
  $('#notification-count').text(count);
  if (count > 0) {
    $('#notification-badge').show();
    $('#notification-icon').addClass('has-notifications');
  } else {
    $('#notification-badge').hide();
    $('#notification-icon').removeClass('has-notifications');
  }
  // Forgot to update the page title! That's the bug.
  // And 10 other places that read 'count'
}

// Two-way binding problem:
// Data changes → triggers UI update → UI change triggers data change → infinite loop!

// ── AFTER: React's approach — UI = f(state) ──

// State is the single source of truth
const [notifications, setNotifications] = useState([]);

// UI is derived from state — PURE FUNCTION
function NotificationIcon({ notifications }) {
  const count = notifications.filter(n => !n.read).length;
  
  // This component CANNOT have the bug above
  // All UI derived from same 'count' — no way to forget to update something
  return (
    <div className={\`notification-icon \${count > 0 ? 'has-notifications' : ''}\`}>
      {count > 0 && (
        <span className="badge">{count}</span>
      )}
    </div>
  );
}

// The same state drives everything
function App() {
  const [notifications, setNotifications] = useState([]);

  // Mark all read
  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    // NotificationIcon, PageTitle, all re-render automatically
    // IMPOSSIBLE to forget to update something
  };

  return (
    <>
      <title>{notifications.filter(n => !n.read).length} notifications</title>
      <NotificationIcon notifications={notifications} />
      <NotificationList notifications={notifications} />
      <button onClick={markAllRead}>Mark all read</button>
    </>
  );
}

// ── Virtual DOM in action ──
// React creates this JS object:
const oldVDOM = {
  type: 'div',
  props: { className: 'chat' },
  children: [
    { type: 'span', props: { className: 'badge' }, children: ['3'] }
  ]
};

// New state: 4 notifications
const newVDOM = {
  type: 'div',
  props: { className: 'chat' },
  children: [
    { type: 'span', props: { className: 'badge' }, children: ['4'] } // only text changed
  ]
};

// React's diff: only update span's text node
// Real DOM operation: textNode.nodeValue = '4'
// NOT: destroy and recreate the entire div`,
      },

      {
        title: 'How Flipkart Built India\'s Most Visited Website — Performance at Scale',
        slug: 'flipkart-performance',
        company: 'Flipkart',
        category: 'performance',
        difficulty: 'Medium',
        order_index: 5,
        tags: ['performance', 'pwa', 'caching', 'cdn', 'big-billion-day'],
        description: 'Flipkart handles 500M+ page views during Big Billion Day sale. How do they handle 100x normal traffic, maintain sub-second load times, and serve millions of concurrent users across India including users on 2G connections?',
        problem_statement: `Flipkart's Big Billion Day challenge (India's version of Black Friday):

Scale:
- Normal traffic: 5M page views/day
- Big Billion Day: 500M+ page views/day (100x spike)
- Users on all network conditions: 4G, 3G, 2G (often 2G in tier 2-3 cities)
- High failure = massive revenue loss (₹1 crore/minute during peak)

Specific challenges:
1. Traffic spike prediction and handling (can't buy 100x servers permanently)
2. Slow networks — India's average mobile speed was 10 Mbps in 2016
3. Product catalog: millions of SKUs, prices changing by the minute
4. Checkout: must be reliable even when browse/search is degraded
5. Flash sales: 1 million users trying to buy 10,000 phones at exactly 12:00:00`,

        solution: `ARCHITECTURE: MICROSERVICES + SEPARATE SCALING

Flipkart broke into independent services by business capability:
- Catalog service (product data) — scales massively for browse traffic
- Search service (Elasticsearch) — scales for search queries
- Cart service — stateful, needs reliability
- Checkout service — most critical, over-provisioned, never on sale servers
- Payment service — isolated completely, maximum reliability

Key insight: Checkout reliability > everything else. A failed browse is annoying. A failed checkout is lost revenue and lost customer trust.

CACHING STRATEGY — MULTI-LAYER:

Layer 1: Browser cache — static assets (images, JS, CSS) with 1-year TTL
Layer 2: CDN (Akamai) — HTML pages, API responses, near user
Layer 3: Application cache (Redis) — product data, prices
Layer 4: Database — only for writes and cache misses

Cache warming: Before Big Billion Day, pre-populate caches with expected popular products.
Result: 80% of requests served from cache, never hitting origin.

PROGRESSIVE WEB APP (PWA) — Flipkart Lite:
In 2015, Flipkart shut down their mobile website and forced app installs.
Result: 60% of users didn't install → never returned.
Solution: Built Flipkart Lite — a PWA (Progressive Web App).

PWA features they implemented:
- Service worker: cache assets, work offline
- Web App Manifest: "Add to home screen"
- Push notifications: reachable without app

Result: 70% increase in conversions, 3x time spent on site. Users without storage for app could still shop.

CDN STRATEGY:
India has massive variance in network conditions.
Flipkart had CDN nodes in: Mumbai, Delhi, Bangalore, Chennai, Hyderabad, Kolkata, Pune.
Most CDN providers only have Mumbai.
Custom CDN routing: route user to nearest node based on IP geolocation.

BIG BILLION DAY PREPARATION:
- Load testing: Simulate 100x traffic 2 months before
- Chaos testing: Kill services to see what breaks
- Dark launches: Ship features but keep them off, enable during sale
- Feature flags: Can disable non-critical features instantly if system stressed
- Auto-scaling: Rules to add servers when CPU > 70%
- Circuit breakers: If recommendation service slow, return empty recommendations (don't wait)`,

        key_decisions: `Decision 1: PWA over mobile app (for mobile web users)
Alternative: Keep forcing app installs.
Why PWA: 60% uninstall rate can't be ignored. PWA reaches users with no storage.
Result: 3x more user sessions, 40% higher re-engagement vs previous mobile site.

Decision 2: Isolate checkout from rest of infrastructure
Alternative: All services share infrastructure.
Why isolation: During traffic spike, browse/search can be degraded. Checkout must never be.
Over-provision checkout servers. Separate caches. Separate database replicas.
Result: Checkout stayed up even when homepage was slow.

Decision 3: Cache product prices with TTL instead of real-time fetch
Alternative: Real-time price fetch on every page load (accurate but slow).
Why caching: Price changes every 5-10 minutes, not every second.
Cache with 60-second TTL — user might see price that's 60 seconds old, but page loads fast.
At scale: real-time price fetch would kill the database.

Decision 4: Read replicas with eventual consistency for product catalog
Alternative: All reads from primary database (consistent but can't scale reads).
Why replicas: Product catalog is 90% reads. 10 read replicas = 10x read throughput.
Accept that replicas might be 1-2 seconds behind primary.
For price display, this is fine. For checkout (final price), always read from primary.`,

        lessons_learned: `1. PLAN FOR PEAK, NOT AVERAGE
Your 99th percentile traffic is what kills you, not average.
Design, load test, and provision for peak traffic.
Flipkart practices load testing that simulates Big Billion Day months in advance.

2. DEGRADE GRACEFULLY — NOT ALL FEATURES EQUAL
Checkout > Cart > Browse > Recommendations > Reviews
When resources are constrained, sacrifice less important features.
Show empty recommendations, hide reviews, simplify homepage.
But checkout must ALWAYS work.

3. CACHING IS THE MOST IMPACTFUL OPTIMIZATION
A well-tuned cache converts a database hit into a memory read.
Memory: nanoseconds. Database: milliseconds. 1,000x difference.
Flipkart's secret: cache warming before the sale + multi-layer caching.

4. MOBILE WEB IS NOT OPTIONAL IN INDIA
India: low-end Android phones, 2-3 GB storage, weak CPUs.
Native app = 40MB download + storage + update burden.
PWA: instant load, cached assets, no install, push notifications.
For emerging markets: PWA is often better than native.

5. FEATURE FLAGS ARE OPERATIONAL LIFESAVERS
The ability to turn off features instantly (without deploy) is invaluable.
"Recommendations service is degraded — flip flag to hide recommendations."
Implement feature flags from day 1. You will use them during incidents.`,

        code_example: `// Service Worker for offline-first PWA (Flipkart Lite approach)
// This caches critical assets and enables offline browsing

const CACHE_NAME = 'flipkart-lite-v1';
const STATIC_ASSETS = [
  '/',
  '/static/main.js',
  '/static/main.css',
  '/static/logo.png',
  '/offline.html',
];

// Install: cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting()) // activate immediately
  );
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
      )
    )
  );
});

// Fetch: Network first for API, Cache first for static assets
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // API calls: network first, fall back to cache
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          // Cache successful API responses
          const cloned = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, cloned));
          return response;
        })
        .catch(() => {
          // Network failed — serve from cache (stale data better than no data)
          return caches.match(request)
            .then(cached => cached || new Response(
              JSON.stringify({ error: 'offline', cached: false }),
              { headers: { 'Content-Type': 'application/json' } }
            ));
        })
    );
    return;
  }

  // Static assets: cache first (fast for assets that rarely change)
  event.respondWith(
    caches.match(request)
      .then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
          return response;
        });
      })
      .catch(() => caches.match('/offline.html'))
  );
});

// Circuit breaker for API calls (frontend implementation)
class APIClient {
  constructor() {
    this.failures = new Map(); // endpoint -> failure count
    this.circuitOpen = new Map(); // endpoint -> timestamp when opened
    this.THRESHOLD = 3;
    this.TIMEOUT = 30000; // 30 seconds
  }

  async fetch(endpoint, options = {}) {
    // Check if circuit is open for this endpoint
    if (this.isCircuitOpen(endpoint)) {
      console.warn(\`Circuit open for \${endpoint}, using fallback\`);
      return this.getFallback(endpoint);
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

      const response = await fetch(endpoint, {
        ...options,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) throw new Error(\`HTTP \${response.status}\`);

      this.recordSuccess(endpoint);
      return response.json();

    } catch (err) {
      this.recordFailure(endpoint);
      throw err;
    }
  }

  isCircuitOpen(endpoint) {
    const openTime = this.circuitOpen.get(endpoint);
    if (!openTime) return false;
    if (Date.now() - openTime > this.TIMEOUT) {
      this.circuitOpen.delete(endpoint); // try again
      return false;
    }
    return true;
  }

  recordFailure(endpoint) {
    const count = (this.failures.get(endpoint) || 0) + 1;
    this.failures.set(endpoint, count);
    if (count >= this.THRESHOLD) {
      this.circuitOpen.set(endpoint, Date.now());
    }
  }

  recordSuccess(endpoint) {
    this.failures.delete(endpoint);
  }

  getFallback(endpoint) {
    // Return cached/empty data when service is down
    if (endpoint.includes('/recommendations')) return { products: [] };
    if (endpoint.includes('/reviews')) return { reviews: [] };
    return null;
  }
}`,
      },

      {
        title: 'How Google Search Returns Results in 200ms — Indexing and Retrieval at Planetary Scale',
        slug: 'google-search-indexing',
        company: 'Google',
        category: 'system',
        difficulty: 'Hard',
        order_index: 6,
        tags: ['search', 'inverted-index', 'pagerank', 'distributed-systems', 'mapreduce'],
        description: 'Google indexes 130 trillion web pages and returns relevant results in under 200ms. How does their indexing pipeline work? What is PageRank? How do they rank results? How is this done at planetary scale?',
        problem_statement: `Google's core engineering challenge:

1. INDEX SIZE: 130 trillion web pages. If printed, would stretch to the sun and back 10 times.
2. SPEED: Users expect results in 200ms. 200ms includes: network round trip + query processing + ranking + returning results.
3. FRESHNESS: New content appears constantly. Index must stay current.
4. RELEVANCE: Out of 1 billion matching pages, show the 10 most relevant.
5. SCALE: Billions of queries per day across 200+ countries.`,

        solution: `THE CRAWLING PIPELINE:

Step 1: Crawling
Googlebot (web crawler) visits pages following links.
Starts from "seed" URLs (major sites), follows every link discovered.
Runs millions of crawlers simultaneously.
Politeness: respects robots.txt, crawl rate limits.
Result: Downloads billions of pages per day.

Step 2: Processing
Parse HTML, extract text, links, metadata.
Detect language, canonical URL, spam signals.
Store processed content in Google's distributed filesystem (GFS, now Colossus).

Step 3: Indexing — THE INVERTED INDEX
This is the core data structure of search.

Normal (forward) index:
Document 1 → ["the", "quick", "brown", "fox"]

Inverted index:
"fox" → [Document 1, Document 7, Document 42]
"quick" → [Document 1, Document 19]

This allows: "find all documents containing 'fox'" in O(1) instead of O(n).

Building the inverted index at Google's scale requires MapReduce:
Map: Extract (word, documentId) pairs from each page
Reduce: Aggregate by word → sorted list of document IDs

Index stored in shards across thousands of machines.

PAGERANK — HOW RELEVANCE IS COMPUTED:
Larry Page's insight: A page is important if important pages link to it.
This is recursive: important pages are those that other important pages link to.

PageRank algorithm:
- Start: every page has equal rank (1/N)
- Iterate: each page distributes its rank equally to all pages it links to
- Pages linked to by many high-rank pages get high rank
- Converges after ~50 iterations

Intuition: A citation from Nature magazine (authoritative) is worth more than one from a random blog.

QUERY PROCESSING — HOW SEARCH WORKS:
When you search "python tutorial for beginners":
1. Parse query: ["python", "tutorial", "for", "beginners"]
2. Expand: "python" → includes "Python 3", "Python programming"
3. Lookup: inverted index → list of documents for each term
4. Intersect: documents matching ALL terms (or most terms)
5. Score: rank by relevance (200+ signals: PageRank, freshness, click-through rate, etc.)
6. Return: top 10 results

This happens in under 200ms for any query against 130 trillion pages.

HOW? Google's index is in RAM across thousands of machines.
RAM lookup: nanoseconds. Each query hits multiple shards simultaneously (parallel).

REAL-TIME INDEXING (Caffeine):
Old system: batch indexing, took weeks for new pages to appear.
Caffeine (2010): continuous, layered indexing.
News articles indexed within seconds of publication.
Normal web pages indexed within days.`,

        key_decisions: `Decision 1: Build own distributed filesystem (GFS) instead of NFS
Alternative: Use existing network filesystems.
Why GFS: Needed fault tolerance (commodity hardware fails regularly at Google's scale), high throughput for large files (web pages), and scalability beyond what NFS offered.
GFS inspired HDFS (Hadoop Distributed File System) — now used everywhere.

Decision 2: Inverted index stored in RAM, not disk
Alternative: Read from disk on each query.
Why RAM: Disk seek = 10ms. RAM access = nanoseconds. 10,000x faster.
Cost: Massive RAM investment. Google has spent billions on memory.
Result: 200ms response time for any query.

Decision 3: PageRank over simple keyword matching
Alternative: Yahoo's directory approach (human editors curate).
Why PageRank: Scales automatically. No humans needed. More accurate.
Web structure (links) reveals importance organically.
This is why Google beat Yahoo.

Decision 4: Distribute index across thousands of shards
Alternative: One massive server (not possible anyway).
Why sharding: No single machine has 100TB+ RAM.
Each shard has a fraction of the index.
Queries sent to all shards in parallel, results merged.
Adding machines = more capacity without architectural changes.`,

        lessons_learned: `1. THE RIGHT DATA STRUCTURE CHANGES EVERYTHING
Inverted index is why search is fast. Without it, search = scanning every document.
With it, search = looking up a word in a dictionary.
Data structure choice can make O(n) problems O(1).

2. PAGERANK INSIGHT: USE THE WEB'S OWN STRUCTURE
Don't try to understand content (hard). Use the web's link structure (easy to compute).
External signals (links from other sites) are harder to game than content.
This is why Wikipedia and NYT rank high — they have links from authoritative sources.

3. PARALLELISM IS MANDATORY AT SCALE
Serial processing of 130T pages would take years.
MapReduce: 1 job that runs on 10,000 machines simultaneously.
Scale your algorithms to run in parallel from day 1 — retrofitting is painful.

4. RAM IS THE MOST IMPORTANT RESOURCE FOR READ-HEAVY SYSTEMS
Google's biggest competitive advantage in early years: more RAM in servers than competitors.
Index in RAM = fast queries. Competitors indexed to disk = slow queries.
For read-heavy systems: throw RAM at the problem. It's cheaper than engineering time.

5. FRESHNESS VS ACCURACY TRADEOFF
Batch indexing is accurate but stale.
Real-time indexing is fresh but harder to ensure accuracy.
Google solved with layers: continuous crawl + batch ranking computation.
Different data has different freshness requirements (news vs Wikipedia article).`,

        code_example: `// Simplified inverted index — the data structure behind search

class InvertedIndex {
  constructor() {
    this.index = new Map(); // term -> sorted array of {docId, frequency, positions}
    this.documents = new Map(); // docId -> {url, title, content}
    this.docCount = 0;
  }

  // Index a document
  addDocument(url, title, content) {
    const docId = ++this.docCount;
    this.documents.set(docId, { url, title, content });

    // Tokenize and count frequencies
    const tokens = this.tokenize(content + ' ' + title);
    const termFrequency = new Map();
    const positions = new Map();

    tokens.forEach((token, position) => {
      termFrequency.set(token, (termFrequency.get(token) || 0) + 1);
      if (!positions.has(token)) positions.set(token, []);
      positions.get(token).push(position);
    });

    // Update inverted index
    termFrequency.forEach((freq, term) => {
      if (!this.index.has(term)) this.index.set(term, []);
      this.index.get(term).push({
        docId,
        frequency: freq,
        positions: positions.get(term),
        // TF-IDF will use this
        tf: freq / tokens.length,
      });
    });

    return docId;
  }

  // Search for documents matching query
  search(query, topK = 10) {
    const terms = this.tokenize(query);

    if (terms.length === 0) return [];

    // Get posting lists for each term
    const postingLists = terms.map(term => this.index.get(term) || []);

    // Find documents containing ALL terms (AND logic)
    // For simple OR logic: use union instead of intersection
    const docScores = new Map();

    postingLists.forEach((postings, termIdx) => {
      const idf = this.computeIDF(postings.length);
      postings.forEach(({ docId, tf }) => {
        const tfidf = tf * idf;
        docScores.set(docId, (docScores.get(docId) || 0) + tfidf);
      });
    });

    // Sort by score and return top K
    return [...docScores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, topK)
      .map(([docId, score]) => ({
        ...this.documents.get(docId),
        docId,
        score: score.toFixed(3),
      }));
  }

  computeIDF(documentFrequency) {
    // Inverse Document Frequency: rare terms are more significant
    return Math.log(this.docCount / (documentFrequency + 1));
  }

  tokenize(text) {
    return text.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '') // remove punctuation
      .split(/\s+/)
      .filter(token => token.length > 2); // remove short words
  }
}

// Simplified PageRank
class PageRank {
  compute(graph, iterations = 50, dampingFactor = 0.85) {
    const N = Object.keys(graph).length;
    let ranks = {};

    // Initialize equal ranks
    Object.keys(graph).forEach(page => {
      ranks[page] = 1 / N;
    });

    // Build reverse index: page -> pages that link to it
    const inLinks = {};
    Object.entries(graph).forEach(([page, links]) => {
      links.forEach(link => {
        if (!inLinks[link]) inLinks[link] = [];
        inLinks[link].push(page);
      });
    });

    // Iterate
    for (let i = 0; i < iterations; i++) {
      const newRanks = {};

      Object.keys(graph).forEach(page => {
        // Sum of (rank/outDegree) from all pages linking here
        const inLinkSum = (inLinks[page] || []).reduce((sum, linker) => {
          return sum + ranks[linker] / (graph[linker].length || 1);
        }, 0);

        // PageRank formula: PR(A) = (1-d)/N + d * sum(PR(B)/L(B))
        newRanks[page] = (1 - dampingFactor) / N + dampingFactor * inLinkSum;
      });

      ranks = newRanks;
    }

    return Object.entries(ranks)
      .sort((a, b) => b[1] - a[1]);
  }
}

// Usage
const index = new InvertedIndex();
index.addDocument('https://reactjs.org', 'React', 'React is a JavaScript library for building user interfaces');
index.addDocument('https://vuejs.org', 'Vue.js', 'Vue is a JavaScript framework for building user interfaces');
index.addDocument('https://angular.io', 'Angular', 'Angular is a TypeScript-based web application framework');

const results = index.search('JavaScript user interfaces');
console.log(results);`,
      },

      // ═══════════════════════════════════════════════════════════════
      // DATABASE CASE STUDY
      // ═══════════════════════════════════════════════════════════════
      {
        title: 'How Instagram Stores 50 Billion Photos — Database Architecture Deep Dive',
        slug: 'instagram-photo-storage',
        company: 'Meta',
        category: 'database',
        difficulty: 'Medium',
        order_index: 7,
        tags: ['postgresql', 'sharding', 'cassandra', 's3', 'cdn', 'id-generation'],
        description: 'Instagram stores 50 billion photos, handles 1 billion users, and at acquisition by Facebook had only 13 employees. How did they design their database to store photos, metadata, and social graph while keeping costs manageable?',
        problem_statement: `Instagram's data challenges:

Volumes (at scale):
- 50 billion photos stored
- 100 million photos uploaded per day
- 500 million active users
- 4.2 billion likes per day

Data types:
1. Photo files: binary, large (100KB - 10MB each)
2. Photo metadata: caption, tags, location, filters
3. User data: profile, bio, followers
4. Social graph: who follows who (500M users × avg 150 followers = complex)
5. Activity feed: whose content to show in what order
6. Likes, comments: high-frequency writes`,

        solution: `PHOTO STORAGE — S3 + CDN:
Photos are NOT stored in a database. Databases are for structured data.
Instagram uses Amazon S3 (Simple Storage Service) for actual photo files.
S3: flat key-value store for binary blobs. Unlimited storage, 99.999999999% durability.

CDN layer on top:
User uploads photo → S3 (origin)
User views photo → CDN (edge server near user)
CDN caches popular photos. 90% of views served from edge, never reaching S3.

METADATA — POSTGRESQL:
Photo metadata (caption, filter, timestamp) stored in PostgreSQL.
But at 100M photos/day, single PostgreSQL hits limits.

SHARDING STRATEGY:
Instagram shards by user_id.
All photos by user X → Shard A.
All photos by user Y → Shard B.
Simple lookup: hash(user_id) % num_shards = shard number.

Benefits:
- User's own feed: all data on one shard, no cross-shard joins
- Photo detail: user_id + photo_id → directly to correct shard

Challenge: cross-shard queries (e.g., search by hashtag).

INSTAGRAM'S ID GENERATION — CRITICAL INSIGHT:
At scale, auto-increment ID (1, 2, 3...) fails:
- Single database bottleneck for ID generation
- When sharding, IDs from different shards can collide
- Hard to tell which shard a given ID lives on

Instagram's solution: encode shard info in the ID.
Each ID = 41 bits timestamp + 13 bits shard_id + 10 bits sequence
- Globally unique (no collisions across shards)
- Time-ordered (IDs sort chronologically)
- Encodes which shard it came from (O(1) routing)
- No central coordinator needed!

This is very similar to Twitter's Snowflake ID.

SOCIAL GRAPH — CASSANDRA:
"Who follows who" is a graph problem.
150M active users, each follows ~150 people = 22.5 billion edges.
Stored in Cassandra (NoSQL):
- Row key: follower_user_id
- Columns: followed_user_id_1, followed_user_id_2, ...

Why Cassandra? High write throughput (4.2B likes/day), time-series data (activity), predictable performance.

FEED GENERATION — THE HARD PART:
When you open Instagram, feed must show recent posts from ~150 people you follow.
Naive approach: query all 150 following, merge and sort by time → too slow.

Instagram's approach (similar to Twitter hybrid):
Option A — Fanout on write: When you post, immediately write to all followers' feeds.
Option B — Fanout on read: When follower opens app, fetch from all your following.
Instagram uses hybrid: pre-compute for most, on-demand for celebrities.

CACHING:
Redis for: user sessions, feed cache, like counts.
Like count on a viral post gets millions of reads — read from Redis, periodically sync to DB.
Avoids thundering herd on database for popular content.`,

        key_decisions: `Decision 1: Store photos in S3, metadata in PostgreSQL (not all in one place)
Alternative: Store everything in one database (photos as BLOBs).
Why separation: Databases are bad at BLOBs. S3 is designed for large binary files.
Separation of concerns: database optimized for queries, S3 optimized for storage.

Decision 2: Shard by user_id instead of photo_id
Alternative: Shard by photo_id (sequential distribution).
Why user_id: User's feed is always on one shard. Most queries are "show user's photos."
Cross-shard query for hashtag search is acceptable — it's a separate use case.

Decision 3: Custom ID generation with embedded shard info
Alternative: UUID (globally unique but random, no time ordering).
Why custom: Time-ordered IDs make sorting by time fast.
Embedded shard info means routing is O(1) — no lookup table needed.

Decision 4: PostgreSQL (relational) for metadata instead of MongoDB (document)
Alternative: MongoDB was trendy in 2010 — "schemaless is flexible."
Why PostgreSQL: ACID guarantees for metadata. Relational joins for queries. Proven reliability.
Instagram's founders: "PostgreSQL is battle-tested. MongoDB is not."`,

        lessons_learned: `1. STORE DATA WHERE IT FITS, NOT WHERE IT'S CONVENIENT
Photos go to S3 (blob storage).
Metadata goes to PostgreSQL (relational).
Social graph goes to Cassandra (graph-friendly, high write).
Likes go to Redis (counters, high frequency).
One-size-fits-all is never right at scale.

2. SHARD KEYS ARE IRREVERSIBLE DECISIONS — CHOOSE CAREFULLY
Changing shard key at scale = migrate petabytes of data.
Instagram's user_id shard key works perfectly for their access patterns.
Think about your most common queries before choosing shard key.

3. ID GENERATION IS HARDER THAN IT LOOKS
At scale, auto-increment breaks. UUID lacks ordering. Central ID service is a bottleneck.
Snowflake-style IDs: encode time + machine/shard + sequence.
Design your ID scheme before you scale — changing IDs is a nightmare.

4. CACHE YOUR COUNTERS
Like counts, follower counts — read millions of times per day.
Reading from database on every request = database killer.
Store in Redis (in-memory, atomic increment), periodically sync to DB.
Accept eventual consistency: count might be off by a few for a few seconds.

5. 13 ENGINEERS CAN BUILD A BILLION-USER PRODUCT
Instagram at acquisition: 13 engineers, 30 million users.
Achieved by: choosing proven technologies (PostgreSQL, S3), keeping architecture simple, not over-engineering.
"Boring technology" (PostgreSQL, Python) worked.
The internet's best engineers didn't build Instagram — disciplined engineering did.`,

        code_example: `// Instagram-style ID generation (Snowflake pattern)

class InstagramIdGenerator {
  constructor(shardId) {
    this.shardId = shardId; // 0-8191 (13 bits)
    this.sequence = 0;
    this.lastTimestamp = -1;

    // Custom epoch (Instagram's: Jan 1, 2011)
    this.EPOCH = new Date('2011-01-01T00:00:00Z').getTime();

    // Bit sizes
    this.TIMESTAMP_BITS = 41; // ~69 years worth of milliseconds
    this.SHARD_BITS = 13;     // 8192 shards
    this.SEQUENCE_BITS = 10;  // 1024 IDs per ms per shard
  }

  generate() {
    let timestamp = Date.now() - this.EPOCH;

    if (timestamp === this.lastTimestamp) {
      this.sequence = (this.sequence + 1) & ((1 << this.SEQUENCE_BITS) - 1);
      if (this.sequence === 0) {
        // Sequence exhausted — wait for next millisecond
        while (timestamp <= this.lastTimestamp) {
          timestamp = Date.now() - this.EPOCH;
        }
      }
    } else {
      this.sequence = 0;
    }

    this.lastTimestamp = timestamp;

    // Compose ID: [41 bit timestamp][13 bit shard][10 bit sequence]
    const id = BigInt(timestamp) << BigInt(this.SHARD_BITS + this.SEQUENCE_BITS)
             | BigInt(this.shardId) << BigInt(this.SEQUENCE_BITS)
             | BigInt(this.sequence);

    return id.toString();
  }

  // Extract timestamp from ID (reverse engineer when it was created)
  extractTimestamp(id) {
    const bigId = BigInt(id);
    const timestamp = Number(bigId >> BigInt(this.SHARD_BITS + this.SEQUENCE_BITS));
    return new Date(timestamp + this.EPOCH);
  }

  // Extract which shard this ID belongs to
  extractShardId(id) {
    const bigId = BigInt(id);
    const shardMask = BigInt((1 << this.SHARD_BITS) - 1);
    return Number((bigId >> BigInt(this.SEQUENCE_BITS)) & shardMask);
  }
}

// Usage
const generator = new InstagramIdGenerator(42); // shard 42
const photoId = generator.generate();
console.log('ID:', photoId);
console.log('Created:', generator.extractTimestamp(photoId));
console.log('Shard:', generator.extractShardId(photoId));

// Sharded PostgreSQL routing
class ShardedDatabase {
  constructor(shards) {
    this.shards = shards; // array of database connections
    this.idGenerator = new InstagramIdGenerator(0); // shard 0 generates IDs
  }

  // All of a user's photos go to the same shard
  getShardForUser(userId) {
    const shardNum = BigInt(userId) % BigInt(this.shards.length);
    return this.shards[Number(shardNum)];
  }

  async createPhoto(userId, caption, s3Url) {
    const photoId = this.idGenerator.generate();
    const shard = this.getShardForUser(userId);

    await shard.query(
      'INSERT INTO photos (id, user_id, caption, s3_url, created_at) VALUES ($1, $2, $3, $4, NOW())',
      [photoId, userId, caption, s3Url]
    );

    return photoId;
  }

  async getUserPhotos(userId, limit = 20, beforeId = null) {
    const shard = this.getShardForUser(userId);
    // All photos for this user are on ONE shard — no cross-shard join needed
    const result = await shard.query(
      \`SELECT * FROM photos WHERE user_id = $1 \${beforeId ? 'AND id < $2' : ''}
       ORDER BY id DESC LIMIT \${limit}\`,
      beforeId ? [userId, beforeId] : [userId]
    );
    return result.rows;
  }
}`,
      },

    ]; // end of cases array

    for (const c of cases) {
      await client.query(
        `INSERT INTO case_studies
         (title, slug, company, category, difficulty, description, problem_statement, solution, key_decisions, lessons_learned, code_example, tags, order_index)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [c.title, c.slug, c.company, c.category, c.difficulty,
         c.description, c.problem_statement, c.solution, c.key_decisions,
         c.lessons_learned, c.code_example, JSON.stringify(c.tags), c.order_index]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ Case studies seeded — ${cases.length} real-world case studies`);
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
