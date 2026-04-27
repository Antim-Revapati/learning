const pool = require('../config/db');

// Add detailed theory content to existing SD questions
const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Add theory column if not exists
    await client.query(`ALTER TABLE sd_questions ADD COLUMN IF NOT EXISTS theory TEXT`);
    await client.query(`ALTER TABLE sd_questions ADD COLUMN IF NOT EXISTS key_points TEXT`);
    await client.query(`ALTER TABLE sd_questions ADD COLUMN IF NOT EXISTS common_mistakes TEXT`);

    const updates = [
      {
        slug: 'cap-theorem',
        theory: `CAP Theorem states a distributed system can guarantee at most 2 of 3 properties simultaneously.

CONSISTENCY: Every read receives the most recent write or an error.
All nodes see the same data at the same time.
Example: If you update your bank balance, every ATM shows the new balance immediately.

AVAILABILITY: Every request receives a response (not necessarily the most recent data).
The system is always up and responding.
Example: The ATM always responds, but might show slightly old balance.

PARTITION TOLERANCE: System continues operating despite network failures between nodes.
If nodes can't communicate, system still works.
Example: Even if East and West data centers lose connection, both keep serving users.

WHY ONLY 2 OF 3:
If you have a network partition (P), you must choose:
- CA: No partitions — only works for single-node systems (not truly distributed)
- CP: Consistency + Partition tolerance → sacrifice availability (return error when uncertain)
- AP: Availability + Partition tolerance → sacrifice consistency (return possibly stale data)

REAL WORLD CHOICES:
CP Systems: HBase, Zookeeper, MongoDB (default), Redis (in cluster mode)
- Banking, financial transactions, inventory systems

AP Systems: Cassandra, DynamoDB, CouchDB
- Social media feeds, shopping carts, DNS

CA Systems: Traditional RDBMS (PostgreSQL, MySQL) — only within single node
- Not truly distributed

THE PACELC EXTENSION:
Even without partitions, tradeoff between Latency and Consistency exists.
"When there IS a partition (P), choose A or C. Else (E), choose Latency (L) or Consistency (C)"`,
        key_points: `• You CANNOT have all 3 simultaneously in a distributed system
• Network partitions WILL happen — you must choose A or C
• Most modern systems are AP (favor availability) with eventual consistency
• "Eventual consistency" means data converges to correct state eventually
• Banking uses CP; Social media uses AP
• Amazon DynamoDB, Netflix — AP by default`,
        common_mistakes: `• Saying "we'll use CAP theorem to get all 3" — impossible
• Not knowing which real databases are CP vs AP
• Confusing consistency in CAP with ACID consistency (different concepts)
• Forgetting PACELC — even without partitions, latency-consistency tradeoff exists`,
      },
      {
        slug: 'consistent-hashing',
        theory: `Consistent Hashing solves the problem of distributing data across nodes where nodes can join/leave.

THE PROBLEM WITHOUT CONSISTENT HASHING:
Simple modulo hashing: key % N (where N = number of servers)
If you add/remove a server, N changes → almost all keys remap → cache miss storm!
With 10 servers: removing 1 changes 90% of key assignments.

HOW CONSISTENT HASHING WORKS:
1. Imagine a ring (circular hash space) from 0 to 2^32
2. Hash each server to a position on the ring
3. Hash each key to a position on the ring
4. Each key is assigned to the NEXT server clockwise on the ring

ADDING A SERVER:
New server S4 goes between S1 and S2 on the ring.
Only keys that were going to S2 but now fall before S4 need to move.
On average, only K/N keys move (K = total keys, N = servers).

REMOVING A SERVER:
S2 goes down. Its keys go to the next server S3.
Only S2's keys need to move — all others unaffected.

VIRTUAL NODES (VNODES):
Problem: With few servers, distribution can be uneven.
Solution: Each physical server appears at MULTIPLE points on the ring.
S1 has 3 virtual nodes: S1a, S1b, S1c at different ring positions.
This ensures even distribution even with 3-4 servers.

Real implementations:
- Cassandra: 256 virtual nodes per physical node by default
- Amazon DynamoDB: uses consistent hashing with vnodes
- Memcached: consistent hashing for distributed caching
- Load balancers: consistent hashing for session stickiness`,
        key_points: `• Minimizes key remapping when servers join/leave (only 1/N keys move)
• Ring hash space from 0 to 2^32
• Keys go to the NEXT server clockwise
• Virtual nodes fix uneven distribution problem
• Used in: Cassandra, DynamoDB, Memcached, CDNs`,
        common_mistakes: `• Forgetting to mention virtual nodes — interviewer will ask about this
• Not explaining WHY consistent hashing over simple modulo
• Not mentioning that vnodes solve the hot-spot problem
• Confusing consistent hashing with regular hashing`,
      },
      {
        slug: 'database-sharding',
        theory: `Sharding (horizontal partitioning) splits a database into smaller pieces called shards, each on a different server.

WHY SHARD?
Single DB server has limits: storage (~10TB SSD), write throughput (~10K QPS).
When you exceed these, you need to shard.
Twitter's tweets table alone is petabytes — impossible on one server.

SHARDING STRATEGIES:

1. HASH-BASED SHARDING
shard = hash(user_id) % number_of_shards
✅ Even distribution
❌ Range queries expensive (must query all shards)
❌ Adding shards requires resharding (consistent hashing helps)

2. RANGE-BASED SHARDING
Shard 1: user_id 1-1M, Shard 2: 1M-2M, etc.
✅ Range queries efficient (query single shard)
❌ Hotspots if some ranges get more traffic (new users → shard 3 overwhelmed)

3. DIRECTORY-BASED SHARDING
Lookup table maps: user_id → shard_id
✅ Most flexible — can move data between shards
❌ Lookup table is single point of failure

4. GEOGRAPHIC SHARDING
Users in India → India shard, US users → US shard
✅ Low latency for users
✅ Data sovereignty compliance (GDPR)
❌ Uneven distribution if some regions larger

SHARD KEY SELECTION (CRITICAL):
Bad shard key: timestamp → all writes go to latest shard (hotspot!)
Bad shard key: user_id that's not evenly distributed
Good shard key: hash(user_id), hash(entity_id)

CROSS-SHARD QUERIES (THE BIG PROBLEM):
"Get all orders for users who signed up in Jan" — requires querying ALL shards.
Solutions:
- Denormalization: Store redundant data to avoid cross-shard joins
- Service layer: App-level joins
- Apache Spark: Distributed query processing

HOTSPOT PROBLEM:
Celebrity problem: User with 100M followers → their data hits one shard.
Solution: Split hot keys across multiple shards, or use dedicated shard.

RESHARDING:
When one shard grows too big, split it.
Zero-downtime resharding: double-write to old + new location during migration.`,
        key_points: `• Shard when single DB can't handle storage/throughput
• Hash-based: even distribution but bad for range queries
• Range-based: good for ranges but can hotspot
• Shard key choice is CRITICAL — wrong choice = hotspot
• Cross-shard joins are expensive — design to avoid them
• Resharding (adding shards) requires careful data migration`,
        common_mistakes: `• Choosing timestamp as shard key (creates hotspot)
• Not thinking about cross-shard queries in design
• Forgetting to mention resharding complexity
• Not considering celebrity/hotspot problem
• Sharding too early — shard when needed, not by default`,
      },
      {
        slug: 'design-twitter',
        theory: `Design Twitter — this tests every aspect of system design. Here's the complete approach.

REQUIREMENTS CLARIFICATION:
Functional: Post tweets (280 chars), follow users, home timeline, search, notifications
Non-functional: 100M DAU, 500M tweets/day, < 200ms timeline load, 99.99% availability

CAPACITY ESTIMATION:
Tweets: 500M/day = ~6000 TPS write
Timeline reads: 100M users × 10 reads/day = ~12000 TPS read (read-heavy!)
Storage: 500M × 280 bytes = 140GB/day = ~50TB/year (just tweets)
Media: tweets with images/video = 10x storage

HIGH LEVEL DESIGN:
Client → CDN → Load Balancer → API Gateway → Services

TWEET SERVICE: Store tweets in DB
TIMELINE SERVICE: Generate home timeline (hardest part!)
USER SERVICE: User data, follows
SEARCH SERVICE: Full-text search
NOTIFICATION SERVICE: Push/email notifications

THE CORE CHALLENGE — TIMELINE GENERATION:
Twitter's biggest engineering problem. Two approaches:

FANOUT ON WRITE (Push model):
When user A tweets, immediately push to all followers' timeline caches.
✅ Fast reads — timeline already pre-computed in Redis
❌ Celebrity problem: Katy Perry (100M followers) tweets → 100M Redis writes!

FANOUT ON READ (Pull model):
When user opens Twitter, fetch tweets from all followed users.
✅ No celebrity problem — no pre-computation
❌ Slow reads — must query all followed accounts, merge, sort

TWITTER'S HYBRID APPROACH:
- Regular users (< 10K followers): fanout on WRITE → pre-compute timeline
- Celebrity users (> 10K followers): fanout on READ → merge at read time
- At read time: merge pre-computed timeline + fetch celebrity tweets + merge + sort

TWEET STORAGE:
Tweets: MySQL sharded by tweet_id (snowflake ID for global ordering)
Timeline: Redis sorted sets (score = timestamp, member = tweet_id)
Media: S3 + CDN

SNOWFLAKE ID (Twitter's approach):
64-bit ID = 41 bits timestamp + 10 bits machine_id + 12 bits sequence
Globally unique, time-ordered, no central coordinator needed

SEARCH:
Elasticsearch for full-text search on tweet content
Inverted index: word → list of tweet_ids
Real-time indexing: Kafka → Elasticsearch consumer`,
        key_points: `• Read-heavy system (reads >> writes by 10x)
• Timeline generation is the core hard problem
• Hybrid fanout: push for regular users, pull for celebrities
• Snowflake IDs for globally unique, time-ordered tweet IDs
• Redis sorted sets for timeline storage (O(log N) insert, O(N) read)
• Sharded MySQL for tweets, Redis for cache, S3 for media`,
        common_mistakes: `• Pure fanout-on-write without handling celebrity problem
• Not estimating that timelines are pre-computed (cache, not DB)
• Forgetting to mention Snowflake IDs or global ID generation
• Not discussing the fanout problem at all
• Single database for tweets (won't scale)`,
      },
      {
        slug: 'design-url-shortener',
        theory: `URL Shortener — the "hello world" of system design. Perfect for demonstrating core concepts.

REQUIREMENTS:
Functional: Given long URL → return short URL (e.g. bit.ly/abc123). Short URL → redirect to long URL.
Non-functional: 100M URLs/day, 10:1 read:write ratio, URLs never expire (or configurable TTL)

CAPACITY:
Writes: 100M/day = 1200 TPS
Reads: 1200 × 10 = 12000 TPS
Storage: 100M × 500 bytes = 50GB/day = ~18TB/year (500 bytes per URL record)

THE CORE ALGORITHM — HOW TO GENERATE SHORT CODE:

Option 1: MD5/SHA256 of long URL
hash("google.com/very/long/url") → "a9b3c2d1e5f6..."
Take first 7 characters: "a9b3c2d"
❌ Collision possible (two URLs → same hash prefix)
❌ Need collision handling (check DB, retry with different prefix)

Option 2: Base62 Encoding of Auto-increment ID
DB assigns id = 1234567 → encode in base62 → "B8kT2"
Base62 = 26 lowercase + 26 uppercase + 10 digits = 62 characters
7 characters = 62^7 = 3.5 trillion unique URLs (plenty!)
✅ No collision
✅ Simple and deterministic
❌ Sequential IDs are guessable

Option 3: Pre-generate random codes
Generate 7-char random codes, store in DB, assign on demand
✅ Not guessable
❌ Complex pre-generation logic

TWITTER'S APPROACH (best for scale):
Use distributed ID generator (Snowflake) + Base62 encode
Globally unique, time-ordered, no collision.

DATABASE DESIGN:
Table: urls (id BIGINT, short_code VARCHAR(7), long_url TEXT, created_at, expires_at, user_id)
Index on: short_code (for redirect lookups)
Index on: user_id (for user's URL list)

CACHING (CRITICAL):
80% of reads are for 20% of URLs (Pareto principle)
Cache hot URLs in Redis: short_code → long_url
TTL = 24 hours (balance freshness vs cache hit rate)
Cache hit: O(1) redirect without hitting DB

REDIRECTION:
301 (Permanent): Browser caches redirect. Less server traffic. Bad for analytics.
302 (Temporary): Browser always asks server. Good for analytics tracking.
Most shorteners use 302 for click tracking.

ANALYTICS:
Track: clicks, country, device, browser, referrer
Store in time-series DB (InfluxDB or Cassandra)
Async via Kafka (don't slow down redirect for analytics)

CUSTOM SHORT URLS:
User wants "bit.ly/my-company"
Check if code already taken → allow if not`,
        key_points: `• Base62 encoding of auto-increment ID is cleanest approach
• 7 characters = 62^7 = 3.5 trillion unique URLs
• Redis cache for hot URLs (80/20 rule)
• 302 redirect for analytics, 301 for performance
• Separate analytics pipeline (async via Kafka)
• Cassandra or MySQL depending on scale`,
        common_mistakes: `• Using MD5 without mentioning collision handling
• Forgetting caching (most interviewers specifically check this)
• Using 301 when analytics are needed
• Not discussing custom short URL implementation
• Forgetting to discuss cleanup of expired URLs`,
      },
    ];

    for (const update of updates) {
      await client.query(
        `UPDATE sd_questions SET theory=$1, key_points=$2, common_mistakes=$3 WHERE slug=$4`,
        [update.theory, update.key_points, update.common_mistakes, update.slug]
      );
    }

    await client.query('COMMIT');
    console.log('✅ SD questions enhanced with deep theory content');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Enhancement failed:', err);
    throw err;
  } finally {
    client.release();
    pool.end();
  }
};

seed();
