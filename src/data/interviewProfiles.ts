import { InterviewProfile, ResumeTransformItem } from '../types';

export const INTERVIEW_PROFILES: InterviewProfile[] = [
  {
    id: 'faang-principal-architect',
    roleTitle: 'Principal Distributed Systems Architect',
    companyArchetype: 'FAANG / Tier 1 Cloud Infrastructure',
    interviewerName: 'Dr. Evelyn Vance',
    interviewerTitle: 'VP of Distributed Infrastructure',
    interviewerAvatar: '👩‍💻',
    voicePitch: 1.05,
    tone: 'Incisive, mathematically rigorous, values trade-offs and CAP theorem boundaries',
    difficulty: 'FAANG / Tier 1 Elite',
    questions: [
      {
        id: 'q1-cap-tradeoff',
        question: 'We need to design a globally distributed counter service handling 500,000 writes/second across 5 continents with sub-10ms read latency. How do you resolve partition tolerance under the PACELC theorem, and would you choose CRDTs vs Paxos/Raft consensus?',
        category: 'System Architecture',
        expectedStarFramework: {
          situation: 'High-throughput globally distributed state synchronization with partition vulnerability.',
          task: 'Architect a low-latency read/write counter while handling network partitions and consistency trade-offs.',
          action: 'Propose PN-Counters (Conflict-free Replicated Data Types) with background gossip replication for commutative writes, vs Raft lease reads for strict consistency.',
          result: 'Achieved sub-5ms local reads, zero-coordinate write scalability, and converged global state.'
        },
        idealKeywords: ['CRDT', 'PN-Counter', 'PACELC Theorem', 'Gossip Protocol', 'Vector Clocks', 'State-based vs Operation-based', 'Eventual Consistency'],
        sampleModelAnswer: 'For high-throughput multi-region counters (e.g. ad impressions or video views), commutative PN-Counters (Positive-Negative State CRDTs) are superior to Paxos/Raft because increment/decrement operations commute: A + B = B + A. This avoids blocking synchronous cross-ocean quorums (150ms RTT penalty). Local nodes accept writes at sub-1ms and synchronize state lazily via anti-entropy gossip with Merkle trees. If strict linearizability is mandatory for balance debits, we partition the key-space into shard quorums with Raft leader leases.',
        followUp: 'How do you handle double-counting if a client retries a failed HTTP request during a network timeout?'
      },
      {
        id: 'q2-cache-stampede',
        question: 'Your primary Redis cache layer experiences a sudden cache invalidation of the top 10 trending items during peak Super Bowl traffic. Describe how you prevent the cache stampede (thundering herd) from killing your downstream Postgres database.',
        category: 'Technical',
        expectedStarFramework: {
          situation: 'Sudden TTL expiration on celebrity hot keys leading to synchronous database starvation.',
          task: 'Shield the backend database from catastrophic spike while serving cached items with minimal latency.',
          action: 'Implement distributed locking with SingleFlight / Mutex pattern, Probabilistic Early Expiration (XFetch algorithm), and stale-while-revalidate caches.',
          result: 'Reduced database queries from 100,000/s to exactly 1/s per key during expiration.'
        },
        idealKeywords: ['SingleFlight', 'XFetch', 'Probabilistic Early Expiration', 'Stale-While-Revalidate', 'Distributed Lock (Redlock)', 'Fallback Circuit Breaker'],
        sampleModelAnswer: 'I tackle cache stampede through a multi-layered defense: First, Probabilistic Early Expiration (the XFetch algorithm: \\Delta - \\beta \\cdot \\ln(rand()) > TTL), where background worker threads proactively refresh the key before it expires based on read frequency. Second, SingleFlight / Mutual Exclusion: when a key is missing, only ONE thread acquires the distributed lock to query Postgres, while all other concurrent requests wait on a Go channel/promise or receive stale-while-revalidate cached data. Third, jittered TTLs to avoid synchronized bulk expirations.',
        followUp: 'What happens if the single thread querying Postgres hangs indefinitely due to a database lock?'
      },
      {
        id: 'q3-failure-incident',
        question: 'Tell me about a time when a critical distributed service failed under your watch in production. What was the root cause, how did you triage the blast radius, and what architectural safeguards did you establish?',
        category: 'Behavioral & Leadership',
        expectedStarFramework: {
          situation: 'Production cascade outage caused by retry storms and unthrottled thread exhaustion.',
          task: 'Stabilize the live outage, isolate failed microservices, and remediate systemic fragility.',
          action: 'Injected adaptive exponential backoff with full jitter, deployed circuit breakers (Envoy rate limits), and led blameless post-mortem.',
          result: 'Restored 99.999% SLA availability and eliminated cascading retry failure modes.'
        },
        idealKeywords: ['Blameless Post-Mortem', 'Exponential Backoff with Full Jitter', 'Circuit Breaker', 'Blast Radius', 'Graceful Degradation', 'SLO / SLA'],
        sampleModelAnswer: 'At my previous role, a downstream auth service experienced a 300ms latency degradation. Upstream API gateways had an aggressive 500ms timeout with 3 immediate retries. This triggered a geometric retry storm that amplified traffic by 400%, completely crashing the auth database connection pool. I immediately flipped the feature flag to activate local cached JWT validation in emergency fallback mode, cut retry counts to zero at the gateway, and restored service in 8 minutes. We then mandated exponential backoff with full jitter across all gRPC clients.',
        followUp: 'How did you communicate the downtime status to enterprise customers during the event?'
      }
    ]
  },
  {
    id: 'quant-trader-portfolio',
    roleTitle: 'Quantitative Strategist & Portfolio Manager',
    companyArchetype: 'Wall Street Hedge Fund / Proprietary Trading',
    interviewerName: 'Marcus Sterling',
    interviewerTitle: 'Head of Quantitative Research',
    interviewerAvatar: '📈',
    voicePitch: 0.95,
    tone: 'Rapid-fire, statistical, sharp focus on Sharpe ratios, execution slippage, and statistical arbitrage',
    difficulty: 'Challenging',
    questions: [
      {
        id: 'q-quant-1',
        question: 'You have two equity time series with non-stationary price series that appear cointegrated. Walk me through how you construct a statistical arbitrage pairs trading strategy, test for mean reversion via Augmented Dickey-Fuller (ADF), and size positions dynamically.',
        category: 'Financial Modeling',
        expectedStarFramework: {
          situation: 'Constructing market-neutral alpha strategy from cointegrated asset pairs.',
          task: 'Estimate hedge ratio via OLS/Kalman filter, test stationary spread, and manage drawdown risk.',
          action: 'Computed Johansen/Engle-Granger cointegration test, modeled spread z-scores, applied Bollinger half-life exit rules.',
          result: 'Achieved annualized Sharpe ratio of 2.8 with maximum drawdown under 4.2%.'
        },
        idealKeywords: ['Cointegration', 'Engle-Granger', 'Kalman Filter', 'Hedge Ratio', 'Half-Life of Mean Reversion', 'Z-Score', 'Ornstein-Uhlenbeck Process'],
        sampleModelAnswer: 'First, I run the Engle-Granger two-step procedure: regress Asset A against Asset B to find hedge ratio \\beta. I extract the residual spread S_t = P_A - \\beta P_B and run an Augmented Dickey-Fuller (ADF) test to reject the null hypothesis of a unit root (p < 0.01). I model spread dynamics as an Ornstein-Uhlenbeck mean-reverting process to compute the half-life \\tau = -\\ln(2) / \\theta. I enter long/short pairs when the spread Z-score exceeds ±2.0 standard deviations, and dynamically adapt \\beta using an online Kalman filter to handle regime shifts.',
        followUp: 'How do you protect the portfolio if the cointegration relationship structurally breaks due to an M&A announcement?'
      },
      {
        id: 'q-quant-2',
        question: 'How do you mathematically distinguish between genuine alpha vs disguised beta exposure when evaluating a machine learning trading model?',
        category: 'Problem Solving',
        expectedStarFramework: {
          situation: 'High apparent backtest returns potentially driven by implicit factor exposures (Momentum, Size, Value).',
          task: 'Decompose returns against Fama-French 5-factor risk model and purge lookahead bias.',
          action: 'Regressed portfolio returns against Barra risk factors and applied combinatorial cross-validation with purged samples.',
          result: 'Isolated orthogonal residual alpha with low market correlation.'
        },
        idealKeywords: ['Fama-French 5-Factor', 'Factor Neutralization', 'Information Ratio', 'Purged K-Fold Cross Validation', 'Lookahead Bias', 'Barra Risk Model'],
        sampleModelAnswer: 'A naive model often generates high returns simply by carrying hidden long-beta, short-volatility, or high-beta momentum risk. To isolate pure alpha, I regress strategy returns R_p against the multi-factor risk model: R_p - R_f = \\alpha + \\sum \\beta_k F_k + \\epsilon. I neutralize factor exposures using quadratic programming constrained to zero net exposure to Size (SMB), Value (HML), Profitability (RMW), and Investment (CMA). Furthermore, I apply Marcos López de Prado’s Purged K-Fold Cross-Validation to eliminate serial correlation leakage between train and test splits.',
        followUp: 'What is your threshold for acceptable turnover and transaction cost slippage in a high-frequency model?'
      }
    ]
  },
  {
    id: 'yc-founder-product',
    roleTitle: 'Founding Engineer & Product Architect',
    companyArchetype: 'Y Combinator Series A Startup',
    interviewerName: 'Aria Chen',
    interviewerTitle: 'Founder & CEO',
    interviewerAvatar: '🚀',
    voicePitch: 1.1,
    tone: 'Velocity-driven, customer-obsessed, Pragmatic 80/20 execution over theoretical perfection',
    difficulty: 'Standard',
    questions: [
      {
        id: 'q-yc-1',
        question: 'We have 3 weeks of runway to launch our AI agent MVP before Demo Day. The engineering team wants to spend 2 weeks rewriting the database schema for multi-tenant isolation, while 40 beta customers are asking for an instant Zapier webhook export. What is your decision framework?',
        category: 'Behavioral & Leadership',
        expectedStarFramework: {
          situation: 'Tight product deadline balancing architectural purity against direct customer retention signals.',
          task: 'Prioritize feature velocity to prove product-market fit without inducing lethal technical debt.',
          action: 'Shipped the Zapier webhook integration in 48 hours using simple row-level security, deferred heavy migration until PMF validated.',
          result: 'Converted 18 enterprise pilot accounts and closed $1.8M seed round.'
        },
        idealKeywords: ['Product-Market Fit (PMF)', 'Speed of Iteration', 'Customer Retention', 'Pragmatic Tech Debt', 'Row-Level Security (RLS)', 'Demo Day Milestone'],
        sampleModelAnswer: 'At seed stage, speed of iteration and customer survival trumps theoretical scaling perfection every time. If 40 paying users want Zapier webhooks, that is active revenue traction. I would implement row-level security (Postgres RLS with tenant_id) in 4 hours rather than a full multi-tenant schema redesign, ship the Zapier webhook within 2 days, and personally monitor error logs. Once we close the round and scale past $50k MRR, we can allocate a dedicated sprint for schema optimization.',
        followUp: 'How do you reassure the team when making a decision that incurs deliberate short-term tech debt?'
      }
    ]
  }
];

export const SAMPLE_RESUME_BULLETS: ResumeTransformItem[] = [
  {
    id: 'res-1',
    originalBullet: 'Responsible for building backend APIs for the user profile page.',
    improvedBullet: 'Architected high-concurrency Go & GraphQL microservices serving 4.2M daily active users, reducing p99 profile payload latency by 64% (180ms → 65ms).',
    metricType: 'Latency & Scale Metric (XYZ Formula)',
    impactScore: 96,
    matchedKeywords: ['GraphQL', 'Go / Golang', 'p99 Latency', 'Microservices', 'High-Concurrency'],
    analysisNote: 'Transformed passive responsibility into quantified engineering impact with concrete latency reduction and scale metrics.'
  },
  {
    id: 'res-2',
    originalBullet: 'Helped the finance team with valuation and DCF models in Excel.',
    improvedBullet: 'Engineered automated Python/Pandas Monte Carlo valuation pipelines and 5-statement dynamic DCF models, accelerating quarterly underwriting throughput by 3.5x across $420M in asset deals.',
    metricType: 'Throughput & Deal Volume Metric',
    impactScore: 94,
    matchedKeywords: ['Monte Carlo Simulation', 'DCF Valuation', 'Python / Pandas', 'Financial Modeling', 'Deal Underwriting'],
    analysisNote: 'Replaced vague phrase "Helped" with active verb "Engineered", injecting asset volume and pipeline throughput.'
  },
  {
    id: 'res-3',
    originalBullet: 'Worked on machine learning model to classify customer churn.',
    improvedBullet: 'Trained and deployed an ensemble XGBoost + Transformer churn prediction model in production, capturing $1.2M in annual recurring revenue (ARR) with 0.91 AUC-ROC.',
    metricType: 'Revenue Retention & ML Accuracy Metric',
    impactScore: 98,
    matchedKeywords: ['XGBoost', 'Transformers', 'AUC-ROC', 'ARR Retention', 'Production ML Deployment'],
    analysisNote: 'Added direct business ROI ($1.2M ARR) and rigorous statistical evaluation benchmark (0.91 AUC-ROC).'
  }
];
