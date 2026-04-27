const pool = require('../config/db');

const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // SD Topics
    const topics = [
      { name: 'Fundamentals', slug: 'sd-fundamentals', order_index: 1, description: 'Core concepts every system design interview needs.' },
      { name: 'Database Design', slug: 'sd-databases', order_index: 2, description: 'SQL vs NoSQL, sharding, replication, indexing.' },
      { name: 'Caching', slug: 'sd-caching', order_index: 3, description: 'Redis, CDN, cache invalidation, eviction policies.' },
      { name: 'Scalability', slug: 'sd-scalability', order_index: 4, description: 'Horizontal vs vertical scaling, load balancing.' },
      { name: 'Messaging & Queues', slug: 'sd-messaging', order_index: 5, description: 'Kafka, RabbitMQ, async processing patterns.' },
      { name: 'Classic Design Questions', slug: 'sd-classic', order_index: 6, description: 'Top asked system design questions at FAANG.' },
    ];

    const topicIds = {};
    for (const t of topics) {
      const res = await client.query(
        `INSERT INTO sd_topics (name, slug, description, order_index) VALUES ($1,$2,$3,$4)
         ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
        [t.name, t.slug, t.description, t.order_index]
      );
      topicIds[t.slug] = res.rows[0].id;
    }

    const questions = [
      // Fundamentals
      { topic: 'sd-fundamentals', title: 'What happens when you type a URL in a browser?', slug: 'url-browser', difficulty: 'Easy', order_index: 1, companies: ['Google', 'Amazon', 'Microsoft'], description: 'Walk through the entire flow — DNS, TCP/IP, HTTP, server response, rendering.' },
      { topic: 'sd-fundamentals', title: 'Explain CAP Theorem', slug: 'cap-theorem', difficulty: 'Medium', order_index: 2, companies: ['Amazon', 'Google', 'Meta'], description: 'Consistency, Availability, Partition Tolerance — can only guarantee 2 of 3.' },
      { topic: 'sd-fundamentals', title: 'What is a Load Balancer and how does it work?', slug: 'load-balancer', difficulty: 'Easy', order_index: 3, companies: ['Amazon', 'Google', 'Microsoft'], description: 'Round robin, least connections, consistent hashing. L4 vs L7 load balancers.' },
      { topic: 'sd-fundamentals', title: 'Explain REST vs GraphQL vs gRPC', slug: 'rest-graphql-grpc', difficulty: 'Medium', order_index: 4, companies: ['Meta', 'Netflix', 'Uber'], description: 'When to use each, tradeoffs, real-world examples.' },
      { topic: 'sd-fundamentals', title: 'What is Consistent Hashing?', slug: 'consistent-hashing', difficulty: 'Medium', order_index: 5, companies: ['Amazon', 'Google', 'Microsoft'], description: 'How it solves the distributed caching problem. Virtual nodes.' },
      { topic: 'sd-fundamentals', title: 'SQL vs NoSQL — When to use which?', slug: 'sql-vs-nosql', difficulty: 'Easy', order_index: 6, companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], description: 'ACID vs BASE, structured vs unstructured, read/write patterns.' },
      { topic: 'sd-fundamentals', title: 'What is a CDN and when would you use it?', slug: 'cdn-design', difficulty: 'Easy', order_index: 7, companies: ['Amazon', 'Google', 'Netflix'], description: 'Edge servers, cache headers, static vs dynamic content.' },
      { topic: 'sd-fundamentals', title: 'Monolith vs Microservices', slug: 'monolith-vs-microservices', difficulty: 'Medium', order_index: 8, companies: ['Amazon', 'Netflix', 'Uber'], description: 'Tradeoffs, when to split, service communication patterns.' },

      // Databases
      { topic: 'sd-databases', title: 'Database Sharding Strategies', slug: 'database-sharding', difficulty: 'Hard', order_index: 1, companies: ['Amazon', 'Google', 'Meta'], description: 'Horizontal partitioning, shard keys, hotspot problems, rebalancing.' },
      { topic: 'sd-databases', title: 'Database Replication — Master-Slave vs Master-Master', slug: 'db-replication', difficulty: 'Medium', order_index: 2, companies: ['Amazon', 'Google', 'Microsoft'], description: 'Read replicas, write consistency, replication lag, failover.' },
      { topic: 'sd-databases', title: 'Database Indexing Deep Dive', slug: 'db-indexing', difficulty: 'Medium', order_index: 3, companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], description: 'B-tree, hash indexes, composite indexes, when NOT to index.' },
      { topic: 'sd-databases', title: 'ACID Transactions Explained', slug: 'acid-transactions', difficulty: 'Medium', order_index: 4, companies: ['Google', 'Amazon', 'Goldman Sachs'], description: 'Atomicity, Consistency, Isolation, Durability with real examples.' },
      { topic: 'sd-databases', title: 'When to use Redis vs Cassandra vs MongoDB?', slug: 'nosql-comparison', difficulty: 'Hard', order_index: 5, companies: ['Amazon', 'Google', 'Netflix', 'Uber'], description: 'Data models, consistency models, use cases for each.' },

      // Caching
      { topic: 'sd-caching', title: 'Cache Invalidation Strategies', slug: 'cache-invalidation', difficulty: 'Medium', order_index: 1, companies: ['Amazon', 'Google', 'Meta'], description: 'Write-through, write-behind, write-around. TTL vs event-driven invalidation.' },
      { topic: 'sd-caching', title: 'Cache Eviction Policies', slug: 'cache-eviction', difficulty: 'Easy', order_index: 2, companies: ['Amazon', 'Google'], description: 'LRU, LFU, FIFO, Random. Implement LRU cache.' },
      { topic: 'sd-caching', title: 'Redis Architecture and Use Cases', slug: 'redis-architecture', difficulty: 'Medium', order_index: 3, companies: ['Amazon', 'Google', 'Meta', 'Uber'], description: 'Data structures, persistence, pub/sub, clustering, sentinel.' },
      { topic: 'sd-caching', title: 'Thundering Herd Problem', slug: 'thundering-herd', difficulty: 'Hard', order_index: 4, companies: ['Google', 'Meta', 'Netflix'], description: 'Cache stampede, solutions: mutex, probabilistic early expiration.' },

      // Scalability
      { topic: 'sd-scalability', title: 'Horizontal vs Vertical Scaling', slug: 'horizontal-vertical-scaling', difficulty: 'Easy', order_index: 1, companies: ['Amazon', 'Google', 'Microsoft'], description: 'When to scale up vs scale out. Stateless services. Shared nothing architecture.' },
      { topic: 'sd-scalability', title: 'Rate Limiting Algorithms', slug: 'rate-limiting', difficulty: 'Medium', order_index: 2, companies: ['Amazon', 'Google', 'Meta', 'Uber'], description: 'Token bucket, leaky bucket, fixed window, sliding window.' },
      { topic: 'sd-scalability', title: 'API Gateway Pattern', slug: 'api-gateway', difficulty: 'Medium', order_index: 3, companies: ['Amazon', 'Google', 'Netflix'], description: 'Authentication, rate limiting, routing, aggregation at the edge.' },
      { topic: 'sd-scalability', title: 'Circuit Breaker Pattern', slug: 'circuit-breaker', difficulty: 'Medium', order_index: 4, companies: ['Netflix', 'Amazon', 'Uber'], description: 'Prevent cascade failures. States: closed, open, half-open.' },

      // Messaging
      { topic: 'sd-messaging', title: 'Message Queue vs Event Streaming', slug: 'mq-vs-streaming', difficulty: 'Medium', order_index: 1, companies: ['Amazon', 'Google', 'Meta'], description: 'Kafka vs RabbitMQ vs SQS. Push vs pull. At-least-once vs exactly-once.' },
      { topic: 'sd-messaging', title: 'Kafka Architecture Deep Dive', slug: 'kafka-architecture', difficulty: 'Hard', order_index: 2, companies: ['LinkedIn', 'Uber', 'Amazon'], description: 'Topics, partitions, consumer groups, offsets, replication factor.' },
      { topic: 'sd-messaging', title: 'Saga Pattern for Distributed Transactions', slug: 'saga-pattern', difficulty: 'Hard', order_index: 3, companies: ['Amazon', 'Uber', 'Netflix'], description: 'Choreography vs orchestration. Compensating transactions.' },

      // Classic Questions
      { topic: 'sd-classic', title: 'Design Twitter / X', slug: 'design-twitter', difficulty: 'Hard', order_index: 1, companies: ['Meta', 'Google', 'Amazon', 'Microsoft'], description: 'Tweet storage, timeline generation, fan-out on write vs read, trending topics, notifications.' },
      { topic: 'sd-classic', title: 'Design URL Shortener (like bit.ly)', slug: 'design-url-shortener', difficulty: 'Easy', order_index: 2, companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'], description: 'Hash generation, collision handling, redirection, analytics, custom URLs.' },
      { topic: 'sd-classic', title: 'Design WhatsApp / Messaging System', slug: 'design-whatsapp', difficulty: 'Hard', order_index: 3, companies: ['Meta', 'Google', 'Microsoft'], description: 'Real-time messaging, WebSockets, message storage, delivery receipts, group chats.' },
      { topic: 'sd-classic', title: 'Design Netflix / Video Streaming', slug: 'design-netflix', difficulty: 'Hard', order_index: 4, companies: ['Netflix', 'Amazon', 'Google'], description: 'Video upload, encoding pipeline, CDN distribution, adaptive bitrate, recommendations.' },
      { topic: 'sd-classic', title: 'Design Uber / Ride Sharing', slug: 'design-uber', difficulty: 'Hard', order_index: 5, companies: ['Uber', 'Amazon', 'Google'], description: 'Location tracking, driver matching, surge pricing, trip management, payments.' },
      { topic: 'sd-classic', title: 'Design Google Drive / Dropbox', slug: 'design-google-drive', difficulty: 'Hard', order_index: 6, companies: ['Google', 'Amazon', 'Microsoft', 'Dropbox'], description: 'File chunking, deduplication, sync, versioning, sharing, offline access.' },
      { topic: 'sd-classic', title: 'Design a Web Crawler', slug: 'design-web-crawler', difficulty: 'Medium', order_index: 7, companies: ['Google', 'Amazon', 'Microsoft'], description: 'URL frontier, robots.txt, politeness, deduplication, distributed crawling.' },
      { topic: 'sd-classic', title: 'Design a Notification System', slug: 'design-notification-system', difficulty: 'Medium', order_index: 8, companies: ['Amazon', 'Meta', 'Uber'], description: 'Push/email/SMS, fanout, priority queues, retry logic, rate limiting.' },
      { topic: 'sd-classic', title: 'Design a Rate Limiter', slug: 'design-rate-limiter', difficulty: 'Medium', order_index: 9, companies: ['Amazon', 'Google', 'Meta', 'Stripe'], description: 'Distributed rate limiting, Redis implementation, algorithms comparison.' },
      { topic: 'sd-classic', title: 'Design Instagram / Photo Sharing', slug: 'design-instagram', difficulty: 'Hard', order_index: 10, companies: ['Meta', 'Amazon', 'Google'], description: 'Photo upload, CDN, feed generation, likes/comments, stories, explore.' },
      { topic: 'sd-classic', title: 'Design a Search Autocomplete System', slug: 'design-autocomplete', difficulty: 'Medium', order_index: 11, companies: ['Google', 'Amazon', 'Microsoft'], description: 'Trie vs inverted index, top-k suggestions, real-time updates, personalization.' },
      { topic: 'sd-classic', title: 'Design a Distributed Cache', slug: 'design-distributed-cache', difficulty: 'Hard', order_index: 12, companies: ['Amazon', 'Google', 'Microsoft', 'Meta'], description: 'Consistent hashing, replication, eviction, cluster management, hot keys.' },
    ];

    for (const q of questions) {
      await client.query(
        `INSERT INTO sd_questions (topic_id, title, slug, difficulty, order_index, description, companies)
         VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [topicIds[q.topic], q.title, q.slug, q.difficulty, q.order_index, q.description, JSON.stringify(q.companies)]
      );
    }

    // Behavioral Questions
    const behavioral = [
      // Leadership & Influence
      { category: 'Leadership', question: 'Tell me about a time you led a project without formal authority.', companies: ['Amazon', 'Google', 'Meta'], order_index: 1 },
      { category: 'Leadership', question: 'Describe a situation where you had to make a decision with incomplete information.', companies: ['Amazon', 'Google'], order_index: 2 },
      { category: 'Leadership', question: 'Tell me about a time you influenced a team to change direction.', companies: ['Amazon', 'Microsoft', 'Meta'], order_index: 3 },
      { category: 'Leadership', question: 'Give an example of when you set a goal and achieved it.', companies: ['Amazon', 'Google'], order_index: 4 },

      // Conflict & Collaboration
      { category: 'Conflict & Collaboration', question: 'Tell me about a time you had a conflict with a teammate. How did you resolve it?', companies: ['Amazon', 'Google', 'Meta', 'Microsoft'], order_index: 1 },
      { category: 'Conflict & Collaboration', question: 'Describe a situation where you disagreed with your manager. What did you do?', companies: ['Amazon', 'Google', 'Meta'], order_index: 2 },
      { category: 'Conflict & Collaboration', question: 'Tell me about a time you had to work with a difficult person.', companies: ['Amazon', 'Microsoft'], order_index: 3 },
      { category: 'Conflict & Collaboration', question: 'Give an example of a time you gave tough feedback to someone.', companies: ['Google', 'Meta', 'Amazon'], order_index: 4 },

      // Problem Solving
      { category: 'Problem Solving', question: 'Tell me about the most complex technical problem you have solved.', companies: ['Google', 'Amazon', 'Meta', 'Microsoft'], order_index: 1 },
      { category: 'Problem Solving', question: 'Describe a time you found a bug that nobody else could find.', companies: ['Google', 'Amazon', 'Microsoft'], order_index: 2 },
      { category: 'Problem Solving', question: 'Tell me about a time you had to learn something quickly.', companies: ['Amazon', 'Google', 'Meta'], order_index: 3 },
      { category: 'Problem Solving', question: 'Describe a time you took a creative or unconventional approach to solve a problem.', companies: ['Google', 'Amazon'], order_index: 4 },

      // Failure & Growth
      { category: 'Failure & Growth', question: 'Tell me about your biggest failure. What did you learn?', companies: ['Amazon', 'Google', 'Meta', 'Microsoft'], order_index: 1 },
      { category: 'Failure & Growth', question: 'Describe a time you made a mistake that had significant impact. How did you handle it?', companies: ['Amazon', 'Google'], order_index: 2 },
      { category: 'Failure & Growth', question: 'Tell me about a project that failed. What would you do differently?', companies: ['Amazon', 'Microsoft', 'Meta'], order_index: 3 },
      { category: 'Failure & Growth', question: 'Give an example of a time you received critical feedback and how you responded.', companies: ['Google', 'Amazon', 'Meta'], order_index: 4 },

      // Impact & Ownership
      { category: 'Impact & Ownership', question: 'Tell me about a time you took ownership of something beyond your responsibilities.', companies: ['Amazon', 'Google', 'Meta'], order_index: 1 },
      { category: 'Impact & Ownership', question: 'Describe a project where you had the most impact.', companies: ['Google', 'Amazon', 'Microsoft', 'Meta'], order_index: 2 },
      { category: 'Impact & Ownership', question: 'Tell me about a time you improved a process or system.', companies: ['Amazon', 'Google', 'Microsoft'], order_index: 3 },
      { category: 'Impact & Ownership', question: 'Give an example where you identified and fixed a critical issue proactively.', companies: ['Amazon', 'Google'], order_index: 4 },

      // Prioritization & Time Management
      { category: 'Prioritization', question: 'Tell me about a time you had to manage multiple competing priorities.', companies: ['Amazon', 'Google', 'Meta', 'Microsoft'], order_index: 1 },
      { category: 'Prioritization', question: 'Describe a situation where you had to say no to a request. How did you handle it?', companies: ['Amazon', 'Google'], order_index: 2 },
      { category: 'Prioritization', question: 'Tell me about a time you missed a deadline. What happened and what did you do?', companies: ['Amazon', 'Microsoft'], order_index: 3 },

      // Amazon Leadership Principles specific
      { category: 'Amazon LP', question: 'Tell me about a time you used data to make a decision (Data-driven).', companies: ['Amazon'], order_index: 1 },
      { category: 'Amazon LP', question: 'Describe a time you delivered results under resource constraints (Frugality).', companies: ['Amazon'], order_index: 2 },
      { category: 'Amazon LP', question: 'Tell me about a time you earned trust from a skeptical stakeholder.', companies: ['Amazon'], order_index: 3 },
      { category: 'Amazon LP', question: 'Give an example of thinking long-term when others focused on short-term.', companies: ['Amazon'], order_index: 4 },
      { category: 'Amazon LP', question: 'Tell me about a time you raised the bar for quality on your team.', companies: ['Amazon'], order_index: 5 },

      // Google specific
      { category: 'Google Googliness', question: 'Tell me about a time you worked on something that excited you outside of work.', companies: ['Google'], order_index: 1 },
      { category: 'Google Googliness', question: 'Describe a time you approached a problem from a completely new angle.', companies: ['Google'], order_index: 2 },
      { category: 'Google Googliness', question: 'Tell me about a time you had to navigate ambiguity.', companies: ['Google', 'Meta'], order_index: 3 },
    ];

    for (const b of behavioral) {
      await client.query(
        `INSERT INTO behavioral_questions (category, question, companies, order_index)
         VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING`,
        [b.category, b.question, JSON.stringify(b.companies), b.order_index]
      );
    }

    await client.query('COMMIT');
    console.log('✅ System design + behavioral questions seeded');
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
