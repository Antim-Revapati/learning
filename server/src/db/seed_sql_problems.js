const pool = require('../config/db');
const seed = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const problems = [
      {
        title: 'Find Second Highest Salary',
        slug: 'second-highest-salary',
        difficulty: 'Easy',
        order_index: 1,
        tags: ['subquery', 'aggregation'],
        description: 'Write a SQL query to find the second highest salary from the Employee table. Return NULL if no second highest salary exists.',
        schema_setup: `CREATE TABLE Employee (
  id INT PRIMARY KEY,
  name VARCHAR(50),
  salary INT,
  department VARCHAR(50)
);
INSERT INTO Employee VALUES
(1, 'Alice', 90000, 'Engineering'),
(2, 'Bob', 85000, 'Engineering'),
(3, 'Carol', 90000, 'Marketing'),
(4, 'Dave', 70000, 'Marketing'),
(5, 'Eve', 95000, 'Engineering');`,
        hint: 'Use DISTINCT to handle duplicate salaries. Try using LIMIT with OFFSET or a subquery with MAX.',
        solution: `-- Solution 1: Using LIMIT with OFFSET
SELECT DISTINCT salary AS SecondHighestSalary
FROM Employee
ORDER BY salary DESC
LIMIT 1 OFFSET 1;

-- Solution 2: Handle NULL case properly
SELECT (
  SELECT DISTINCT salary
  FROM Employee
  ORDER BY salary DESC
  LIMIT 1 OFFSET 1
) AS SecondHighestSalary;

-- Solution 3: Using subquery
SELECT MAX(salary) AS SecondHighestSalary
FROM Employee
WHERE salary < (SELECT MAX(salary) FROM Employee);`,
        explanation: 'The OFFSET 1 skips the highest salary. Wrapping in a subquery ensures NULL is returned when no second salary exists. Using DISTINCT handles duplicate highest salaries.',
        expected_output: 'SecondHighestSalary: 90000',
      },
      {
        title: 'Department Highest Salary',
        slug: 'department-highest-salary',
        difficulty: 'Medium',
        order_index: 2,
        tags: ['join', 'aggregation', 'groupby'],
        description: 'Find employees who earn the highest salary in each department.',
        schema_setup: `CREATE TABLE Employee (
  id INT, name VARCHAR(50), salary INT, departmentId INT
);
CREATE TABLE Department (
  id INT, name VARCHAR(50)
);
INSERT INTO Department VALUES (1,'IT'),(2,'Sales');
INSERT INTO Employee VALUES
(1,'Joe',70000,1),(2,'Jim',90000,1),
(3,'Henry',80000,2),(4,'Sam',60000,2),(5,'Max',90000,1);`,
        hint: 'Use a subquery or CTE to find max salary per department, then join back to get employee names.',
        solution: `-- Using CTE
WITH MaxSalaries AS (
  SELECT departmentId, MAX(salary) AS maxSalary
  FROM Employee
  GROUP BY departmentId
)
SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary
FROM Employee e
JOIN Department d ON d.id = e.departmentId
JOIN MaxSalaries ms ON ms.departmentId = e.departmentId AND e.salary = ms.maxSalary
ORDER BY d.name;

-- Alternative: Using window function
SELECT Department, Employee, Salary FROM (
  SELECT d.name AS Department, e.name AS Employee, e.salary AS Salary,
    RANK() OVER (PARTITION BY e.departmentId ORDER BY e.salary DESC) AS rnk
  FROM Employee e JOIN Department d ON d.id = e.departmentId
) ranked WHERE rnk = 1;`,
        explanation: 'GROUP BY departmentId with MAX finds max per department. Join back to get all employees matching that max (handles ties). Window function RANK() is more elegant and handles ties naturally.',
        expected_output: 'IT: Jim/Max 90000, Sales: Henry 80000',
      },
      {
        title: 'Consecutive Numbers',
        slug: 'consecutive-numbers',
        difficulty: 'Medium',
        order_index: 3,
        tags: ['self-join', 'window-function'],
        description: 'Find all numbers that appear at least three times consecutively in the Logs table.',
        schema_setup: `CREATE TABLE Logs (id INT, num INT);
INSERT INTO Logs VALUES
(1,1),(2,1),(3,1),(4,2),(5,1),(6,2),(7,2);`,
        hint: 'Self-join the table three times, or use LAG/LEAD window functions to compare adjacent rows.',
        solution: `-- Solution 1: Self-join
SELECT DISTINCT l1.num AS ConsecutiveNums
FROM Logs l1
JOIN Logs l2 ON l2.id = l1.id + 1 AND l2.num = l1.num
JOIN Logs l3 ON l3.id = l1.id + 2 AND l3.num = l1.num;

-- Solution 2: LAG window function
SELECT DISTINCT num AS ConsecutiveNums FROM (
  SELECT num,
    LAG(num, 1) OVER (ORDER BY id) AS prev1,
    LAG(num, 2) OVER (ORDER BY id) AS prev2
  FROM Logs
) t
WHERE num = prev1 AND num = prev2;`,
        explanation: 'Self-join on id+1 and id+2 finds three consecutive rows. LAG window function looks at previous rows, allowing comparison without explicit joins.',
        expected_output: 'ConsecutiveNums: 1',
      },
      {
        title: 'Rank Scores',
        slug: 'rank-scores',
        difficulty: 'Medium',
        order_index: 4,
        tags: ['window-function', 'dense-rank'],
        description: 'Rank scores with no gaps in ranking numbers (1,2,2,3 not 1,2,2,4). Write query without using RANK().',
        schema_setup: `CREATE TABLE Scores (id INT, score DECIMAL(3,2));
INSERT INTO Scores VALUES
(1,3.50),(2,3.65),(3,4.00),(4,3.85),(5,4.00),(6,3.65);`,
        hint: 'Count distinct scores that are greater than or equal to current score.',
        solution: `-- Without built-in RANK
SELECT score,
  (SELECT COUNT(DISTINCT score2) FROM Scores s2 WHERE s2.score >= s1.score) AS rank
FROM Scores s1
ORDER BY score DESC;

-- With DENSE_RANK (preferred)
SELECT score,
  DENSE_RANK() OVER (ORDER BY score DESC) AS rank
FROM Scores
ORDER BY score DESC;`,
        explanation: 'DENSE_RANK() gives consecutive ranks with no gaps. Subquery approach: count distinct scores >= current score = position in ranking. RANK() would give 1,2,2,4 (skips 3). DENSE_RANK() gives 1,2,2,3.',
        expected_output: '4.00→1, 3.85→2, 3.65→3, 3.50→4',
      },
      {
        title: 'Employees Earning More Than Their Manager',
        slug: 'employees-earn-more-than-manager',
        difficulty: 'Easy',
        order_index: 5,
        tags: ['self-join'],
        description: 'Find all employees who earn more than their manager.',
        schema_setup: `CREATE TABLE Employee (
  id INT, name VARCHAR(50), salary INT, managerId INT
);
INSERT INTO Employee VALUES
(1,'Joe',70000,3),(2,'Henry',80000,4),
(3,'Sam',60000,NULL),(4,'Max',90000,NULL);`,
        hint: 'Self-join the Employee table — join employees with their managers.',
        solution: `SELECT e.name AS Employee
FROM Employee e
JOIN Employee m ON e.managerId = m.id
WHERE e.salary > m.salary;`,
        explanation: 'Self-join on managerId=id pairs each employee with their manager. Filter where employee salary > manager salary. Simple but important pattern — self-join is common in hierarchical data.',
        expected_output: 'Employee: Joe (70000 > 60000 of Sam)',
      },
      {
        title: 'Customers Who Never Order',
        slug: 'customers-never-order',
        difficulty: 'Easy',
        order_index: 6,
        tags: ['left-join', 'not-exists'],
        description: 'Find all customers who never placed an order.',
        schema_setup: `CREATE TABLE Customers (id INT, name VARCHAR(50));
CREATE TABLE Orders (id INT, customerId INT);
INSERT INTO Customers VALUES (1,'Joe'),(2,'Henry'),(3,'Sam'),(4,'Max');
INSERT INTO Orders VALUES (1,3),(2,1);`,
        hint: 'Use LEFT JOIN and check for NULL, or use NOT EXISTS / NOT IN.',
        solution: `-- LEFT JOIN approach
SELECT c.name AS Customers
FROM Customers c
LEFT JOIN Orders o ON o.customerId = c.id
WHERE o.id IS NULL;

-- NOT EXISTS approach
SELECT name AS Customers
FROM Customers
WHERE NOT EXISTS (
  SELECT 1 FROM Orders WHERE customerId = Customers.id
);

-- NOT IN approach (careful with NULLs!)
SELECT name AS Customers
FROM Customers
WHERE id NOT IN (SELECT customerId FROM Orders);`,
        explanation: 'LEFT JOIN keeps all customers even without orders. NULL in Orders means no order. NOT EXISTS is often more efficient. NOT IN is dangerous if subquery can return NULLs (NULL IN (NULL, 1) = UNKNOWN, not false).',
        expected_output: 'Customers: Henry, Max',
      },
      {
        title: 'Delete Duplicate Emails',
        slug: 'delete-duplicate-emails',
        difficulty: 'Easy',
        order_index: 7,
        tags: ['delete', 'self-join', 'subquery'],
        description: 'Delete all duplicate emails, keeping only the one with the smallest id.',
        schema_setup: `CREATE TABLE Person (id INT, email VARCHAR(50));
INSERT INTO Person VALUES (1,'john@example.com'),(2,'bob@example.com'),(3,'john@example.com');`,
        hint: 'Keep the minimum id for each email, delete the rest. Use self-join or subquery.',
        solution: `-- Self-join approach
DELETE p1 FROM Person p1
JOIN Person p2 ON p1.email = p2.email AND p1.id > p2.id;

-- Subquery approach (PostgreSQL)
DELETE FROM Person
WHERE id NOT IN (
  SELECT MIN(id) FROM Person GROUP BY email
);

-- Using CTE (PostgreSQL)
WITH MinIds AS (
  SELECT MIN(id) AS minId FROM Person GROUP BY email
)
DELETE FROM Person WHERE id NOT IN (SELECT minId FROM MinIds);`,
        explanation: 'Self-join finds pairs with same email where p1 has higher id (duplicate). Delete p1. Subquery finds minimum id per email — delete all others. CTE version is clearest.',
        expected_output: 'Keeps ids 1,2. Deletes id 3.',
      },
      {
        title: 'Rising Temperature',
        slug: 'rising-temperature',
        difficulty: 'Easy',
        order_index: 8,
        tags: ['self-join', 'date-functions'],
        description: 'Find all dates with higher temperature than the previous day.',
        schema_setup: `CREATE TABLE Weather (id INT, recordDate DATE, temperature INT);
INSERT INTO Weather VALUES
(1,'2015-01-01',10),(2,'2015-01-02',25),(3,'2015-01-03',20),(4,'2015-01-04',30);`,
        hint: 'Self-join where the date difference is 1 day and temperature is higher.',
        solution: `-- Self-join with date arithmetic
SELECT w1.id
FROM Weather w1
JOIN Weather w2 ON w2.recordDate = w1.recordDate - INTERVAL '1 day'
WHERE w1.temperature > w2.temperature;

-- LAG window function
SELECT id FROM (
  SELECT id, temperature,
    LAG(temperature) OVER (ORDER BY recordDate) AS prevTemp,
    LAG(recordDate) OVER (ORDER BY recordDate) AS prevDate
  FROM Weather
) t
WHERE temperature > prevTemp
  AND recordDate = prevDate + INTERVAL '1 day';`,
        explanation: 'Self-join on date-1 pairs each day with previous day. Compare temperatures. LAG() window function is cleaner — gets previous row value without self-join.',
        expected_output: 'ids: 2, 4 (higher than previous day)',
      },
      {
        title: 'Nth Highest Salary',
        slug: 'nth-highest-salary',
        difficulty: 'Medium',
        order_index: 9,
        tags: ['function', 'subquery', 'limit-offset'],
        description: 'Create a function that returns the Nth highest distinct salary. Return NULL if fewer than N distinct salaries exist.',
        schema_setup: `CREATE TABLE Employee (id INT, salary INT);
INSERT INTO Employee VALUES (1,100),(2,200),(3,300);`,
        hint: 'Use LIMIT with OFFSET (N-1). Wrap in a function or use a variable for N.',
        solution: `-- PostgreSQL function
CREATE OR REPLACE FUNCTION getNthHighestSalary(N INT) RETURNS INT AS $$
BEGIN
  RETURN (
    SELECT DISTINCT salary
    FROM Employee
    ORDER BY salary DESC
    LIMIT 1 OFFSET N-1
  );
END;
$$ LANGUAGE plpgsql;

-- Call it
SELECT getNthHighestSalary(2); -- returns 200

-- Without function (parameterized)
SELECT salary FROM (
  SELECT DISTINCT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM Employee
) t WHERE rnk = 2; -- change 2 to N`,
        explanation: 'OFFSET N-1 skips the top N-1 salaries, LIMIT 1 takes the Nth. DISTINCT handles duplicate salaries. NULL is returned when fewer than N salaries exist. DENSE_RANK approach is more explicit about rank.',
        expected_output: 'getNthHighestSalary(2) → 200',
      },
      {
        title: 'Game Play Analysis',
        slug: 'game-play-analysis',
        difficulty: 'Hard',
        order_index: 10,
        tags: ['window-function', 'aggregation', 'date'],
        description: 'Find the first login date for each player, and the fraction of players who logged in again the day after their first login.',
        schema_setup: `CREATE TABLE Activity (
  player_id INT, device_id INT, event_date DATE, games_played INT
);
INSERT INTO Activity VALUES
(1,2,'2016-03-01',5),(1,2,'2016-03-02',6),
(2,3,'2017-06-25',1),(3,1,'2016-03-02',0),(3,4,'2018-07-03',5);`,
        hint: 'Part 1: MIN(event_date) per player. Part 2: Join with first login date, check if next day also exists.',
        solution: `-- Part 1: First login
SELECT player_id, MIN(event_date) AS first_login
FROM Activity
GROUP BY player_id;

-- Part 2: Fraction who logged in next day
SELECT ROUND(
  COUNT(DISTINCT a2.player_id) * 1.0 / COUNT(DISTINCT a1.player_id), 2
) AS fraction
FROM (
  SELECT player_id, MIN(event_date) AS first_login
  FROM Activity GROUP BY player_id
) a1
LEFT JOIN Activity a2 
  ON a1.player_id = a2.player_id 
  AND a2.event_date = a1.first_login + INTERVAL '1 day';`,
        explanation: 'Subquery finds first login per player. LEFT JOIN with next day date finds who returned. COUNT(DISTINCT a2.player_id) counts returners, divided by total players gives fraction.',
        expected_output: 'Fraction: 0.33 (1 out of 3 players: player 1 returned next day)',
      },
    ];

    for (const p of problems) {
      await client.query(
        `INSERT INTO sql_problems (title, slug, difficulty, order_index, description, schema_setup, hint, solution, explanation, tags, expected_output)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (slug) DO UPDATE SET title=EXCLUDED.title`,
        [p.title, p.slug, p.difficulty, p.order_index, p.description,
         p.schema_setup, p.hint, p.solution, p.explanation,
         JSON.stringify(p.tags), p.expected_output]
      );
    }

    await client.query('COMMIT');
    console.log(`✅ SQL problems seeded — ${problems.length} problems`);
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
