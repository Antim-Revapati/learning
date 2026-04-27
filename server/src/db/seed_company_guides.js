const pool = require('../config/db');
const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const guides = [
      {
        company: 'Google', slug: 'google', role: 'Software Engineer (L3-L5)', difficulty: 'Hard',
        salary_range: '₹35-80 LPA (India) / $180-350K (US)', order_index: 1,
        overview: `Google is the most prestigious SWE employer. Their interview process is rigorous — typically 5-6 rounds assessing coding, system design, and "Googleyness." Google values elegant solutions over brute force.`,
        interview_process: `PHONE SCREEN (45 min): 1-2 coding problems on shared doc. Must solve efficiently.

ONSITE (4-5 rounds, each 45 min):
• 2-3 Coding rounds: LeetCode Medium-Hard
• 1 System Design round: design a large-scale system
• 1 "Googleyness" behavioral round
• Sometimes 1 additional coding or system design

TIMELINE: Phone screen → 1-2 weeks → Onsite → 2-4 weeks → Offer`,
        rounds_detail: `CODING ROUNDS:
Level L3 (entry): LeetCode Medium, some Hard. Trees, graphs, DP.
Level L4+: Definitely Hard problems. Complex DP, advanced graph algorithms.
Key: Explain thought process out loud. They value how you think.
They interrupt to hint — take the hints!

SYSTEM DESIGN:
L3: Not always required. If asked: familiar-scale systems.
L4+: Required. Design Twitter, YouTube, Google Search components.
Focus: scalability, handling failure, data model.

GOOGLEYNESS:
Not just culture fit — assessing leadership, ambiguity handling, collaboration.
Questions: conflict with teammate, ambiguous project, impact you drove.
Use STAR format. Prepare 5-6 stories that show different traits.`,
        topics_focus: `High priority:
• Arrays, strings, hash maps — always present
• Trees and graphs (BFS/DFS) — very common
• Dynamic programming — Medium to Hard DP
• Sorting and searching

System design:
• Distributed systems fundamentals
• Database design (SQL and NoSQL)
• Caching strategies
• Load balancing

Less common:
• Bit manipulation (but good to know)
• Math problems`,
        tips: `1. Practice on Google Docs — no autocomplete. Write clean code anyway.
2. Time yourself: 35 min to solve, 10 min to test.
3. "I'm thinking about X approach because..." — never go silent.
4. If asked about L3 vs L4: L4 expects you to solve the problem AND discuss follow-ups/optimizations.
5. Prepare for the "What would you do differently?" question after solving.
6. Google interviews are more collaborative than Amazon/Meta — they guide you.
7. Rejection doesn't mean forever — you can reapply after 6-12 months.`,
      },
      {
        company: 'Amazon', slug: 'amazon', role: 'SDE I / SDE II', difficulty: 'Hard',
        salary_range: '₹30-70 LPA (India) / $170-350K (US)', order_index: 2,
        overview: `Amazon has the most structured interview process around their 16 Leadership Principles (LPs). Every interview has BOTH a coding component AND a behavioral LP component. Ignoring LP prep = failing Amazon regardless of coding skill.`,
        interview_process: `ONLINE ASSESSMENT (90 min, at home):
2 coding problems (LeetCode Medium). Often proprietary problems.
Work/style assessment (situational judgment questions).
Deadline: complete within 7 days.

VIRTUAL ONSITE (5-6 rounds, 60 min each):
EVERY round has: ~40 min coding + ~20 min behavioral (Leadership Principles)

Round types:
• Coding (2-3 rounds): LeetCode Medium, some Hard
• System Design (1 round): scalable systems
• Bar Raiser (1 round): different team, higher bar, more behavioral focus
• Hiring Manager (1 round): mainly behavioral, team fit`,
        rounds_detail: `LEADERSHIP PRINCIPLES — The Amazon Differentiator:
Amazon literally evaluates every candidate on their 16 LPs.
Before interview: map your experiences to each LP.
Key LPs tested most: Customer Obsession, Dive Deep, Ownership, Deliver Results, Earn Trust.

STAR FORMAT FOR LPs:
Situation: context, when/where, your role
Task: what needed to be accomplished
Action: what YOU specifically did (use "I" not "we")
Result: quantified outcome ("reduced latency by 30%", "saved $50K/year")

BAR RAISER:
Amazon's quality control mechanism.
A senior employee from a DIFFERENT team — no incentive to be lenient.
Can veto a hire that other interviewers want.
Focus: are you raising the bar vs current Amazonians? Be excellent.

CODING:
Amazon loves: arrays, strings, trees (especially binary search trees), graphs.
Often has a "practical" flavor — problems framed as real Amazon scenarios.
"Design a system to rank items" → might be sorting/priority queue problem.`,
        topics_focus: `DSA Focus:
• Arrays and strings — very common
• Trees: BST operations, traversals — very common
• Graphs: BFS/DFS, shortest path
• Priority queues (heaps) — shipping/ordering problems
• Dynamic programming — Medium level

System Design:
• Amazon's own services (S3, SQS, Lambda) — understand them
• E-commerce scenarios: inventory, recommendations, order management
• Distributed systems: eventual consistency, CAP theorem

Behavioral (16 LPs — prepare all):
Customer Obsession, Ownership, Invent and Simplify, Are Right A Lot,
Learn and Be Curious, Hire and Develop the Best, Insist on Highest Standards,
Think Big, Bias for Action, Frugality, Earn Trust, Dive Deep,
Have Backbone/Disagree and Commit, Deliver Results, Strive to Be Earth's Best Employer,
Success and Scale Bring Broad Responsibility`,
        tips: `1. Prepare 12-15 STAR stories. Map each to multiple LPs.
2. Amazon questions often start: "Tell me about a time when..."
3. Quantify results — "significantly improved" is weak. "Reduced load time by 40%" is strong.
4. "Deliver Results" and "Customer Obsession" come up in almost every round.
5. Disagreed with your manager? Amazon wants to hear you pushed back (Backbone/Disagree and Commit).
6. System design: Amazon loves hearing about their own services (S3, SQS, DynamoDB).
7. Bar Raiser: be honest about weaknesses — they respect self-awareness.`,
      },
      {
        company: 'Microsoft', slug: 'microsoft', role: 'SWE / Senior SWE', difficulty: 'Medium',
        salary_range: '₹30-75 LPA (India) / $160-320K (US)', order_index: 3,
        overview: `Microsoft has a slightly more approachable interview process than Google/Amazon. They value collaborative problem-solving and "growth mindset." Behavioral rounds focus on culture fit with MSFT values.`,
        interview_process: `RECRUITER CALL: Background check, role discussion, general coding questions.

PHONE SCREEN (45-60 min): 1-2 coding problems. Often easier than Google/Amazon phone screens.

VIRTUAL ONSITE (4-5 rounds, 60 min each):
• 3 Coding rounds: LeetCode Easy-Medium, some Hard for Senior
• 1 Design round: system design or object-oriented design
• 1 "As Appropriate" (AA) round: senior leader, final yes/no

TIMELINE: Very fast — often offer within 2 weeks of onsite.`,
        rounds_detail: `CODING ROUNDS:
More collaborative — they give hints more readily.
OK to ask questions: "Can I assume the input is sorted?"
Often discuss multiple approaches before coding.
Less emphasis on optimal from the start.

DESIGN ROUND:
For junior: often OOD (design a parking lot, library system).
For senior: HLD (design Instagram, Twitter lite).
Middle ground expected — not Google-level complexity.

AA (AS APPROPRIATE) ROUND:
The hiring decision maker.
Often more behavioral — do you fit MSFT's culture?
"Growth mindset" — show you're always learning.
Questions about past projects, tech decisions, leadership.

CULTURE:
Microsoft post-Satya Nadella: "learn-it-all" not "know-it-all."
Show genuine curiosity, ability to learn, collaboration.
Less competitive than Google culture. More team-oriented.`,
        topics_focus: `DSA:
• Arrays, strings, linked lists — fundamentals
• Trees, graphs — common
• Dynamic programming — Medium level
• OOP and design patterns — for design rounds

System Design:
• Microsoft's own ecosystem (Azure, Teams, Office) — bonus if you know them
• Focus on practical systems, not internet-scale necessarily
• Cloud concepts: containers, serverless, microservices

OOD:
• Design patterns (Factory, Singleton, Observer)
• SOLID principles
• Class hierarchies`,
        tips: `1. Microsoft is the most beginner-friendly FAANG — good entry point.
2. Emphasize collaboration and "I learned from X" stories.
3. If you're interviewing for Azure: know basic cloud concepts.
4. OOD round: think out loud, ask clarifying questions.
5. Follow-ups: Microsoft often asks "How would you scale this?" after solving initial problem.
6. Apply to specific team if possible — MSFT is very team-driven (Teams vs Azure vs Xbox are different worlds).`,
      },
      {
        company: 'Meta', slug: 'meta', role: 'Software Engineer E3-E5', difficulty: 'Hard',
        salary_range: '₹40-100 LPA (India) / $200-400K (US)', order_index: 4,
        overview: `Meta (Facebook) pays the highest total compensation in FAANG. Their process focuses heavily on "Jedi mind tricks" — complex coding problems. System design is critical for E4+. Culture emphasizes moving fast and shipping.`,
        interview_process: `RECRUITER CALL: Basic background, interest level.

TECHNICAL PHONE SCREEN (45 min): 2 coding problems on CoderPad. LeetCode Medium-Hard.

VIRTUAL ONSITE (5 rounds, 45 min each):
• 2 Coding rounds (Problem Solving)
• 1 System Design
• 1 Behavioral (Product Sense + Collaboration)
• 1 Additional (varies: more coding, more design, or ML for relevant teams)

LEVELING: E3=junior, E4=mid, E5=senior. Level set after offer (can negotiate).`,
        rounds_detail: `CODING (Problem Solving):
Meta prefers: graphs, trees, dynamic programming, string manipulation.
They give 2 problems per round — manage time carefully.
First problem usually Medium (5-10 min), second is Hard (25-30 min).
Clean code matters — they review for style too.
Facebook-specific: implement real FB features as coding problems.

SYSTEM DESIGN:
E3: Sometimes waived or basic.
E4+: Full system design required. Design Facebook News Feed, Instagram, WhatsApp.
Focus: scalability, data model, trade-offs.
They care about "product thinking" too — not just tech.

BEHAVIORAL:
Two themes: "Why Meta?" and leadership/collaboration.
"Why Meta?" — have a genuine answer about their mission/products.
Stories about: shipping despite uncertainty, cross-functional work, moving fast.
Avoid: "I want the money" — say mission, impact, scale.`,
        topics_focus: `Heavy emphasis:
• Graph algorithms (social network = graph)
• Tree algorithms (especially BFS/DFS)
• Dynamic programming (Medium-Hard)
• String manipulation

System Design:
• Social graph at scale
• News feed generation (fanout)
• Real-time messaging (WhatsApp architecture)
• Video streaming (Instagram/Facebook Video)

Meta-specific topics:
• GraphQL (they invented it)
• React (they invented it) — for frontend roles
• Distributed systems at 3B+ user scale`,
        tips: `1. Meta has the highest bar for coding. Practice Hard LeetCode extensively.
2. Time management: 2 problems in 45 min. If stuck on first, move on.
3. "Why Meta?" is taken seriously. Research their AI/AR/VR initiatives.
4. Meta pays highest TC — know your competing offers for negotiation.
5. E4 vs E5 distinction: E5 is expected to drive technical direction, not just implement.
6. Move fast culture: show examples of shipping quickly, iterating.
7. Rejection: Meta allows reapplication after 6 months (keep a log of what they asked).`,
      },
      {
        company: 'Flipkart', slug: 'flipkart', role: 'SDE I / SDE II', difficulty: 'Medium',
        salary_range: '₹25-60 LPA', order_index: 5,
        overview: `Flipkart is India's top e-commerce tech company and a gateway to international FAANG. Good work-life balance. Strong engineering culture. Problems are practical — e-commerce system design. Acquired by Walmart in 2018.`,
        interview_process: `ONLINE ASSESSMENT (90 min): 2-3 coding problems on HackerEarth.
Level: Medium. Straightforward data structures.

TECHNICAL INTERVIEWS (3-4 rounds, 60 min each):
• 1-2 Coding rounds: LeetCode Easy-Medium
• 1 System Design (for SDE II+): e-commerce focused
• 1 Hiring Manager: behavioral + technical discussion
• 1 HR round: compensation, team fit

TIMELINE: 2-3 weeks from application to offer.`,
        rounds_detail: `CODING:
More practical than pure competitive programming.
Problems often e-commerce themed: "Design a cart", "Rank products by relevance".
Trees, arrays, graphs — standard DSA.
SQL queries sometimes asked in "SQL round" (for data-heavy teams).

SYSTEM DESIGN (SDE II+):
Design an e-commerce system: product catalog, cart, checkout, payments.
They appreciate practical tradeoffs over theoretical perfection.
Real system examples help: explain how Amazon's cart works, then your design.

BEHAVIORAL:
Flipkart culture: move fast, customer first, data driven.
"Deliver results" stories.
Cross-team collaboration — Flipkart teams work closely together.`,
        topics_focus: `DSA:
• Arrays and strings — most common
• Trees (BST, Trie for search) — common
• Dynamic programming — Medium level
• Graphs — BFS/DFS for recommendations

System Design:
• Product catalog and search at scale
• Cart and checkout systems
• Payment processing
• Recommendation systems
• Inventory management

Practical:
• SQL queries — often tested
• REST API design
• Database schema design`,
        tips: `1. Research Flipkart's tech blog — they write about their actual systems.
2. E-commerce domain knowledge helps: know how search, recommendations, and payments work.
3. SDE I: strong DSA + basics. SDE II: DSA + system design + leadership.
4. Flipkart values "hunger" — show you want to build things that impact millions.
5. Location: Bangalore primarily. Consider if you're willing to relocate.
6. Post-Walmart acquisition: more stable, better compensation benchmarking.`,
      },
    ];

    for (const g of guides) {
      await client.query(
        `INSERT INTO company_guides (company, slug, role, overview, interview_process, rounds_detail, topics_focus, tips, salary_range, difficulty, order_index)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (slug) DO UPDATE SET company=EXCLUDED.company`,
        [g.company, g.slug, g.role, g.overview, g.interview_process,
         g.rounds_detail, g.topics_focus, g.tips, g.salary_range, g.difficulty, g.order_index]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ Company guides seeded — ${guides.length} companies`);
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
