const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const cases = [
      {
        title: 'How Amazon Built the Recommendation Engine Driving 35% of Revenue',
        slug: 'amazon-recommendations',
        company: 'Amazon',
        category: 'backend',
        difficulty: 'Hard',
        order_index: 8,
        tags: ['machine-learning', 'collaborative-filtering', 'real-time', 'personalization'],
        description: 'Amazon\'s recommendation engine ("Customers who bought this also bought...") accounts for 35% of all Amazon purchases. How do they compute personalized recommendations for 300+ million customers in real-time?',
        problem_statement: `Amazon's recommendation challenge:

Scale:
- 300+ million active customers
- 350+ million product catalog
- Must compute recommendations in < 100ms per page load
- Update recommendations based on user behavior in near real-time

Types of recommendations needed:
1. "Customers who bought X also bought Y" — collaborative filtering
2. "Based on your recent views" — user history
3. "Similar items" — content-based filtering
4. "Frequently bought together" — basket analysis
5. "Today's deals for you" — personalized promotions

Challenges:
- Cold start: new users have no history
- Real-time: user just viewed an item → recommendations should update
- Scale: computing all-pairs similarity for 350M products is O(n²) = impossible brute force`,

        solution: `ITEM-TO-ITEM COLLABORATIVE FILTERING (Amazon's core algorithm):

Key insight: Don't compare users — compare ITEMS.
"Users who bought X also bought Y" — computed offline, served in real-time.

Algorithm:
For each item X:
  For each user who bought X:
    For each other item Y that user also bought:
      Increment similarity(X, Y)
  Normalize by number of buyers of X and Y

Result: similarity matrix — every item has top-N similar items.
Compute offline (overnight batch), serve from cache in real-time.

WHY ITEM-TO-ITEM vs USER-TO-USER:
User-to-user: find similar users, recommend their items.
Problem: 300M users — finding similar users is O(n²) = 90 trillion comparisons.
Items: fewer (350M but stable) and similarity computed once.
Item matrix: computed overnight, valid for hours/days.

REAL-TIME LAYER:
User views product → immediately update "based on your recent views"
Stored in Redis (fast, in-memory, TTL for recency)
Key: user_id → list of (item_id, timestamp) pairs
Updated on: view, add-to-cart, purchase

HYBRID APPROACH:
Blend multiple signals:
- Item similarity (collaborative filtering): weight 0.4
- User history (recent views): weight 0.3
- Content similarity (same category, brand): weight 0.2
- Trending/popularity: weight 0.1
Weights tuned by A/B testing.

SESSION-BASED RECOMMENDATIONS:
New user (cold start): show trending items in categories they browsed.
After 3-4 interactions: start personalizing based on current session.
Full personalization kicks in after enough purchase history.

INFRASTRUCTURE:
Offline: Hadoop MapReduce jobs compute item-item similarity daily.
Store: DynamoDB (item similarity matrix), Redis (user sessions).
Serve: lightweight API reads from cache, blends signals, returns in <50ms.`,

        key_decisions: `Decision 1: Item-to-item over user-to-user collaborative filtering
Alternative: User-to-user (find your neighbors, recommend their items).
Why item-to-item: scales to 300M users. Item similarity computed once offline.
User-to-user: must recompute for each user in real-time = impossible at scale.
Result: Amazon's 2003 paper on this algorithm became the foundation of modern recommender systems.

Decision 2: Offline computation + online blending
Alternative: Compute recommendations fully in real-time (fresh but slow).
Why offline: Similarity computation is expensive. Results valid for hours/days.
Online layer: blend offline recommendations with real-time session (best of both).

Decision 3: Blended model (multiple signals) vs single algorithm
Alternative: One best algorithm for everything.
Why blending: Different algorithms excel in different contexts.
New user → trending works better. Loyal user → collaborative filtering works better.
A/B test weights for each segment.`,

        lessons_learned: `1. COLLABORATIVE FILTERING DOESN'T NEED DEEP LEARNING
Amazon's core recommendation algorithm (2001) is still in use.
Item-to-item collaborative filtering: conceptually simple, scales massively.
Don't assume you need GPT/neural nets for every ML problem.

2. OFFLINE + ONLINE IS THE SCALABLE PATTERN
Expensive computation offline, cheap serving online.
Works for: recommendations, fraud scores, credit scores, content ranking.
The hard work happens in batch; real-time serving is just a cache lookup.

3. COLD START IS A REAL PROBLEM
New users have no history. What do you show?
Strategies: trending content, ask preferences, use session behavior, geographic defaults.
Amazon shows trending + browsed categories for new users.

4. A/B TEST YOUR RECOMMENDATIONS
Can't tell which algorithm is better without testing.
Amazon's recommendation team runs thousands of A/B tests.
Even small improvements (0.1% CTR increase) = millions of dollars at scale.

5. RECOMMENDATIONS REQUIRE FEEDBACK LOOPS
User clicks → increases weight of that item type.
User ignores → signal that recommendation was bad.
Every interaction is training data. Build the feedback loop from day 1.`,

        code_example: `// Item-to-Item Collaborative Filtering (simplified)
// This is the core algorithm Amazon described in their 2003 paper

class ItemBasedRecommender {
  private itemSimilarity: Map<string, Map<string, number>> = new Map();
  private userPurchases: Map<string, Set<string>> = new Map();

  // Step 1: Build user-item matrix (from purchase history)
  addPurchase(userId: string, itemId: string): void {
    if (!this.userPurchases.has(userId)) {
      this.userPurchases.set(userId, new Set());
    }
    this.userPurchases.get(userId)!.add(itemId);
  }

  // Step 2: Compute item-item similarity (run offline/nightly)
  computeSimilarity(): void {
    // Co-occurrence counting
    const coOccurrence: Map<string, Map<string, number>> = new Map();
    const itemFreq: Map<string, number> = new Map();

    for (const [userId, items] of this.userPurchases) {
      const itemList = [...items];
      
      // Count each item's frequency
      itemList.forEach(item => itemFreq.set(item, (itemFreq.get(item) || 0) + 1));
      
      // Count co-occurrences
      for (let i = 0; i < itemList.length; i++) {
        for (let j = 0; j < itemList.length; j++) {
          if (i === j) continue;
          const key = itemList[i];
          if (!coOccurrence.has(key)) coOccurrence.set(key, new Map());
          const map = coOccurrence.get(key)!;
          map.set(itemList[j], (map.get(itemList[j]) || 0) + 1);
        }
      }
    }

    // Normalize using Jaccard similarity: |A∩B| / |A∪B|
    for (const [item, coItems] of coOccurrence) {
      if (!this.itemSimilarity.has(item)) this.itemSimilarity.set(item, new Map());
      
      for (const [coItem, coCount] of coItems) {
        const freqA = itemFreq.get(item) || 1;
        const freqB = itemFreq.get(coItem) || 1;
        const similarity = coCount / (freqA + freqB - coCount); // Jaccard
        this.itemSimilarity.get(item)!.set(coItem, similarity);
      }
    }
  }

  // Step 3: Get recommendations for a user (real-time, <50ms)
  recommend(userId: string, topN: number = 10): string[] {
    const purchased = this.userPurchases.get(userId) || new Set();
    const scores: Map<string, number> = new Map();

    // For each item user bought, add similar items to candidates
    for (const itemId of purchased) {
      const similar = this.itemSimilarity.get(itemId);
      if (!similar) continue;
      
      for (const [candidateItem, similarity] of similar) {
        if (purchased.has(candidateItem)) continue; // already bought
        scores.set(candidateItem, (scores.get(candidateItem) || 0) + similarity);
      }
    }

    // Sort by score and return top N
    return [...scores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, topN)
      .map(([item]) => item);
  }
}

// Real-time session-based blending
class HybridRecommender {
  constructor(
    private itemBased: ItemBasedRecommender,
    private sessionCache: Map<string, string[]> // userId -> recent views from Redis
  ) {}

  recommend(userId: string, sessionItems: string[]): string[] {
    const longTerm = this.itemBased.recommend(userId, 20); // from purchase history
    const sessionBased = this.getSessionRecommendations(sessionItems, 10);
    
    // Blend with weights
    const scored = new Map<string, number>();
    longTerm.forEach((item, i) => scored.set(item, (scored.get(item) || 0) + (1 - i/20) * 0.4));
    sessionBased.forEach((item, i) => scored.set(item, (scored.get(item) || 0) + (1 - i/10) * 0.6));
    
    return [...scored.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([item]) => item);
  }

  private getSessionRecommendations(recentItems: string[], n: number): string[] {
    // Get similar items to recently viewed
    const candidates = new Map<string, number>();
    recentItems.forEach((item, idx) => {
      // More recent items weighted higher
      const recencyWeight = Math.exp(-idx * 0.3);
      // Would look up item similarity here
    });
    return [...candidates.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([i]) => i);
  }
}`,
      },

      {
        title: 'How Microsoft Azure Handles Region Failures — Multi-Region Architecture',
        slug: 'azure-multi-region',
        company: 'Microsoft',
        category: 'architecture',
        difficulty: 'Hard',
        order_index: 9,
        tags: ['azure', 'multi-region', 'disaster-recovery', 'active-active', 'consistency'],
        description: 'When an entire Azure region goes down (it happens), how do Microsoft and their enterprise customers maintain 99.99% uptime? Deep dive into active-active vs active-passive, data replication, and automatic failover.',
        problem_statement: `Cloud region failures are real:
- Azure East US outage (October 2021): impacted hundreds of services
- AWS us-east-1 outage (December 2021): took down Facebook, Twitter, and thousands of apps
- Google Cloud failures have impacted Gmail, YouTube

For enterprise customers (banks, hospitals, airlines), even 1 hour downtime = millions in losses.

Microsoft's SLA promise: 99.99% uptime = less than 52 minutes downtime per year.

Challenges:
1. Data consistency: if data is replicated across regions, what happens to in-flight transactions?
2. Failover time: how quickly can traffic switch to backup region?
3. Cost: running two full regions costs 2x
4. Divergence: what if both regions process conflicting writes during failure?`,

        solution: `AZURE AVAILABILITY ZONES vs REGIONS:

Availability Zones (within a region):
- 3+ physically separate data centers in same city
- Connected by high-speed fiber (<2ms latency)
- Protect against data center failure
- 99.99% SLA

Regions:
- Geographically separate (different cities/countries)
- Higher latency (~50-100ms between regions)
- Protect against regional disasters (power grid, natural disaster, network)
- Required for highest availability

ACTIVE-ACTIVE vs ACTIVE-PASSIVE:

Active-Passive (simpler):
- Primary region handles all traffic
- Secondary region is on standby with replicated data
- Failover: DNS switch to secondary (takes 5-10 minutes)
- Cost: secondary region mostly idle
- RTO (Recovery Time Objective): 5-10 minutes
- RPO (Recovery Point Objective): depends on replication lag

Active-Active (harder, better):
- Both regions serve traffic simultaneously
- Load balanced across regions (user goes to nearest)
- No failover needed — other region already running
- Cost: both regions fully utilized (no wasted capacity)
- RTO: seconds (no failover, other region already serving)
- Requires: global load balancer, conflict resolution for writes

AZURE COSMOS DB — THE KEY TO MULTI-REGION:
Cosmos DB is Microsoft's globally distributed database.
Write to any region, automatically replicated to all others.
Configurable consistency levels (5 options):

1. Strong: reads always reflect latest write. Higher latency.
2. Bounded Staleness: reads lag behind writes by bounded amount.
3. Session: consistency within a session (default for most apps).
4. Consistent Prefix: reads never see out-of-order writes.
5. Eventual: fastest reads, but may be stale.

AZURE TRAFFIC MANAGER:
Global DNS-based load balancer.
Routes users to nearest available region.
Health checks — automatically reroutes if region unhealthy.
Methods: performance (nearest), priority (active-passive), weighted (canary deploys).

AUTOMATIC FAILOVER FLOW:
1. Azure monitors all regions with health checks every 30 seconds
2. Region becomes unhealthy (3 consecutive failures)
3. Traffic Manager TTL expires (30-60 seconds)
4. DNS resolves to next healthy region
5. New region serves all traffic
Total time: ~90 seconds for automatic failover`,

        key_decisions: `Decision 1: Session consistency vs Strong consistency for global Cosmos DB
Alternative: Strong consistency everywhere (always correct, but slow).
Why session consistency: Most apps only need read-your-own-writes consistency.
A user updates their profile → they see their update. Other users see it eventually.
Strong consistency: every write must be confirmed by all replicas before returning.
At global scale (50ms+ between regions): strong = 100ms+ per write. Too slow.

Decision 2: Active-Active over Active-Passive for critical services
Alternative: Active-Passive (simpler, cheaper for secondary).
Why Active-Active: RTO of seconds vs minutes. No failover = no downtime.
Cost justification: secondary region also serves traffic (utilization, not waste).
Challenge: conflict resolution when both regions accept writes simultaneously.

Decision 3: DNS-based failover (Traffic Manager) over IP-based
Alternative: Anycast IP routing (all regions share one IP, BGP routes to nearest).
Why DNS: Simpler, no BGP configuration. Works everywhere.
Limitation: DNS TTL delay (30-300 seconds for clients to switch).
BGP: faster (~30 seconds) but complex to configure.`,

        lessons_learned: `1. RTO AND RPO ARE THE TWO METRICS THAT MATTER
RTO (Recovery Time Objective): How long until system is back up?
RPO (Recovery Point Objective): How much data can you afford to lose?
Banks: RTO < 5 min, RPO = 0 (no data loss)
E-commerce: RTO < 30 min, RPO < 1 hour
Blogs: RTO < 4 hours, RPO < 24 hours
Know these numbers for your system before designing.

2. TEST YOUR FAILOVER BEFORE DISASTER STRIKES
Netflix runs Chaos Monkey. Azure runs "Azure Chaos Studio."
Failing over for the first time during an actual outage = discovery of all your assumptions.
Regular failover drills make it routine, not terrifying.

3. EVENTUAL CONSISTENCY IS OFTEN FINE
Banks need strong consistency for account balances.
Social media feeds can be eventually consistent.
"Did you see my new post?" — it's OK if some users see it 1 second later.
Don't pay strong consistency cost for everything.

4. MULTI-REGION ADDS OPERATIONAL COMPLEXITY
Configuration drift between regions. Monitoring across regions.
Debugging issues that only appear in one region.
Deployments must update all regions (blue-green across regions).
Start with availability zones, then multi-region when justified.

5. DISASTER RECOVERY IS A BUSINESS DECISION
The cost of 99.99% uptime vs 99.9% uptime is significant.
99.9%: ~8.7 hours downtime/year
99.99%: ~52 minutes downtime/year
Cost difference: 5-10x. Is your business worth it?`,

        code_example: `// Multi-region resilience patterns in application code

// Circuit breaker with region fallback
class MultiRegionClient {
  private regions = ['eastus', 'westeurope', 'southeastasia'];
  private circuitBreakers = new Map<string, CircuitBreaker>();
  private currentRegion = 0;

  constructor() {
    this.regions.forEach(region => {
      this.circuitBreakers.set(region, new CircuitBreaker(
        (args: any) => this.callRegion(region, args),
        { failureThreshold: 3, timeout: 30000 }
      ));
    });
  }

  async request(path: string, options = {}): Promise<any> {
    // Try current region first, then failover
    for (let i = 0; i < this.regions.length; i++) {
      const regionIdx = (this.currentRegion + i) % this.regions.length;
      const region = this.regions[regionIdx];
      const breaker = this.circuitBreakers.get(region)!;

      try {
        const result = await breaker.call({ path, options });
        if (i > 0) {
          console.log(\`Failover: using region \${region}\`);
          this.currentRegion = regionIdx; // sticky to working region
        }
        return result;
      } catch (err) {
        console.warn(\`Region \${region} failed: \${err.message}\`);
        if (i === this.regions.length - 1) throw err; // all regions failed
      }
    }
  }

  private async callRegion(region: string, { path, options }: any): Promise<any> {
    const url = \`https://\${region}.myapp.example.com\${path}\`;
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error(\`HTTP \${response.status}\`);
    return response.json();
  }
}

// Optimistic locking for multi-region writes (prevent conflicts)
class DistributedDocument {
  private version = 0;
  
  async update(data: any, expectedVersion: number): Promise<void> {
    // Compare-and-swap: only update if version matches
    if (this.version !== expectedVersion) {
      throw new ConflictError(\`Version conflict: expected \${expectedVersion}, got \${this.version}\`);
    }
    
    // In Cosmos DB, this is automatic with ETag
    await cosmosDB.replace(data, { accessCondition: { type: 'IfMatch', condition: \`"\${this.version}"\` } });
    this.version++;
  }
}

// Last-write-wins conflict resolution
class LWWDocument {
  private data: any;
  private timestamp: number = 0;

  update(newData: any, writeTimestamp: number) {
    // If incoming write is newer, accept it
    if (writeTimestamp > this.timestamp) {
      this.data = newData;
      this.timestamp = writeTimestamp;
    }
    // Otherwise, ignore (our version is newer)
  }
}

// Health check endpoint (for Traffic Manager)
app.get('/health', async (req, res) => {
  try {
    await Promise.all([
      database.ping(),    // Check DB connectivity
      cache.ping(),       // Check cache
    ]);
    res.json({ 
      status: 'healthy', 
      region: process.env.AZURE_REGION,
      timestamp: new Date()
    });
  } catch (err) {
    // Return 503 — Traffic Manager will route away from this region
    res.status(503).json({ status: 'unhealthy', error: err.message });
  }
});`,
      },
    ];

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
    console.log(`✅ Case studies part 2 seeded — ${cases.length} more case studies`);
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
