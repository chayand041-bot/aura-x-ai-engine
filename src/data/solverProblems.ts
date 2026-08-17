import { ProblemItem } from '../types';

export const SOLVER_PROBLEMS: ProblemItem[] = [
  {
    id: 'dcf-valuation',
    title: 'Discounted Cash Flow (DCF) & Enterprise Valuation',
    domain: 'finance',
    category: 'Corporate Finance & Valuation',
    difficulty: 'Advanced',
    summary: 'Calculates the intrinsic enterprise value of an operating company by discounting forecasted free cash flows to the present value using Weighted Average Cost of Capital (WACC).',
    problemStatement: 'Determine the fair intrinsic enterprise value and per-share price for a high-growth tech enterprise given current Free Cash Flow (FCF), expected 5-year compound annual growth rate (CAGR), Weighted Average Cost of Capital (WACC), terminal perpetual growth rate (g), and outstanding shares.',
    formulaDisplay: 'Enterprise Value = \\sum_{t=1}^n \\frac{FCF_t}{(1 + WACC)^t} + \\frac{FCF_n \\cdot (1 + g)}{(WACC - g) \\cdot (1 + WACC)^n}',
    variables: [
      { key: 'fcf0', label: 'Base Year FCF ($M)', value: 120, min: 10, max: 1000, step: 5, unit: '$M' },
      { key: 'growthRate', label: '5-Yr Growth Rate (%)', value: 18, min: 2, max: 50, step: 1, unit: '%' },
      { key: 'wacc', label: 'WACC Discount Rate (%)', value: 9.5, min: 5, max: 20, step: 0.5, unit: '%' },
      { key: 'terminalGrowth', label: 'Terminal Growth g (%)', value: 3.0, min: 1, max: 5, step: 0.2, unit: '%' },
      { key: 'shares', label: 'Diluted Shares (M)', value: 50, min: 1, max: 200, step: 5, unit: 'M shares' },
      { key: 'netDebt', label: 'Net Debt ($M)', value: 40, min: 0, max: 500, step: 10, unit: '$M' },
    ],
    computeResult: (vars) => {
      const fcf0 = vars.fcf0 || 120;
      const g = (vars.growthRate || 18) / 100;
      const wacc = (vars.wacc || 9.5) / 100;
      const tg = (vars.terminalGrowth || 3) / 100;
      const shares = vars.shares || 50;
      const netDebt = vars.netDebt || 40;

      let pvSum = 0;
      let currentFCF = fcf0;
      const chartData = [{ x: 0, y: fcf0, label: 'Base' }];

      for (let t = 1; t <= 5; t++) {
        currentFCF *= (1 + g);
        const pv = currentFCF / Math.pow(1 + wacc, t);
        pvSum += pv;
        chartData.push({ x: t, y: Math.round(currentFCF), label: `Year ${t}` });
      }

      const terminalFCF = currentFCF * (1 + tg);
      const terminalValue = terminalFCF / (wacc - tg);
      const pvTerminalValue = terminalValue / Math.pow(1 + wacc, 5);
      const enterpriseValue = pvSum + pvTerminalValue;
      const equityValue = enterpriseValue - netDebt;
      const sharePrice = equityValue / shares;

      return {
        primaryValue: `$${enterpriseValue.toFixed(1)}M`,
        unit: 'Enterprise Value',
        metrics: [
          { name: 'Equity Value', value: `$${equityValue.toFixed(1)}M` },
          { name: 'Fair Price / Share', value: `$${sharePrice.toFixed(2)}` },
          { name: 'PV of 5-Yr Flows', value: `$${pvSum.toFixed(1)}M` },
          { name: 'PV of Terminal Value', value: `$${pvTerminalValue.toFixed(1)}M` },
          { name: 'TV as % of Total EV', value: `${((pvTerminalValue / enterpriseValue) * 100).toFixed(1)}%` },
        ],
        chartData,
      };
    },
    eli5: {
      title: 'The Magic Lemonade Stand Time Machine',
      analogy: 'Imagine your friend owns a magical lemonade stand that prints money every summer. They offer to sell it to you today. How much is it worth?',
      simplePoints: [
        'A dollar in your hand today is worth more than a dollar 5 years from now because you could invest it or buy candy right now (Time Value of Money).',
        'We predict how much profit the stand makes for the next 5 years, then "shrink" (discount) each future year back into today\'s coins.',
        'Then we assume the stand keeps selling lemonade forever at a slow, steady rate (Terminal Value).',
        'Add all those shrunk coins together, minus any borrowed money, and that gives the stand\'s true fair price tag!'
      ],
      kidExample: 'If a box gives you $10 next year and you want a 10% reward for waiting, that $10 next year is worth about $9.09 to you today.'
    },
    expert: {
      theoreticalFoundation: 'The Discounted Cash Flow (DCF) model operates on the Fundamental Theorem of Asset Valuation under Modigliani-Miller capital structure assumptions with tax shield adjustments.',
      formalEquations: [
        'PV_{Explicit} = \\sum_{t=1}^{T} \\frac{FCFF_t}{(1 + WACC)^t}',
        'Terminal\\ Value_{Gordon} = \\frac{FCFF_T \\cdot (1 + g_{perpetuity})}{WACC - g_{perpetuity}}',
        'Enterprise\\ Value = PV_{Explicit} + \\frac{Terminal\\ Value}{(1 + WACC)^T}',
        'Equity\\ Value = Enterprise\\ Value - Total\\ Debt + Cash\\ &\\ Equiv'
      ],
      derivationSteps: [
        'Step 1: Estimate unlevered Free Cash Flow to Firm: FCFF = EBIT(1 - t) + D&A - \\Delta NWC - CapEx.',
        'Step 2: Calculate WACC = (E/V \\cdot K_e) + (D/V \\cdot K_d \\cdot (1 - t)), where K_e = R_f + \\beta(R_m - R_f).',
        'Step 3: Compute discrete multi-period discount factors: DF_t = (1 + WACC)^{-t}.',
        'Step 4: Solve Gordon Growth perpetuity boundary condition ensuring WACC > g to prevent singularity divergence.',
        'Step 5: Bridge Enterprise Value to Implied Share Price via Diluted Treasury Stock Method shares.'
      ],
      edgeCasesAndAssumptions: [
        'Assumes steady-state terminal growth g cannot exceed long-term GDP expansion rate (usually 2-3.5%).',
        'Hyper-sensitive to terminal WACC vs g spread: a 50 bps compression in (WACC - g) can swing EV by >20%.',
        'Does not price embedded real options (e.g. managerial flexibility to abandon or delay CapEx).'
      ],
      academicReference: 'Damodaran, A. (2012). Investment Valuation: Tools and Techniques for Determining the Value of Any Asset. John Wiley & Sons.'
    },
    flowchart: {
      nodes: [
        { id: '1', label: 'Forecast FCFF (Years 1-5)', type: 'process', details: 'Project revenue, EBIT margins, CapEx & Working Capital' },
        { id: '2', label: 'Determine WACC Discount Rate', type: 'calc', details: 'Cost of Equity (CAPM) + After-tax Cost of Debt' },
        { id: '3', label: 'Discount Forecasted Cash Flows', type: 'calc', details: 'Apply (1 + WACC)^-t to each discrete year' },
        { id: '4', label: 'Is WACC > Terminal Growth (g)?', type: 'decision', details: 'Sanity boundary check to prevent negative denominator' },
        { id: '5', label: 'Calculate Gordon Terminal Value', type: 'calc', details: 'TV_n = [FCFF_5 * (1 + g)] / (WACC - g)' },
        { id: '6', label: 'Sum PV(Explicit) + PV(Terminal)', type: 'result', details: 'Yields Total Enterprise Value ($M)' },
        { id: '7', label: 'Bridge to Per-Share Equity Price', type: 'result', details: '(Enterprise Value - Net Debt) / Diluted Shares' }
      ],
      edges: [
        { from: '1', to: '3', label: 'FCFF timeline' },
        { from: '2', to: '3', label: 'Discount factors' },
        { from: '3', to: '4', label: 'Explicit PV sum' },
        { from: '4', to: '5', label: 'Yes (Valid)' },
        { from: '5', to: '6', label: 'Discount TV to PV' },
        { from: '6', to: '7', label: 'Subtract Net Debt' }
      ]
    },
    codeSnippet: {
      language: 'python',
      code: `def calculate_dcf(fcf0, growth_rate, wacc, terminal_g, net_debt, shares):
    pv_explicit = 0.0
    fcf = fcf0
    for t in range(1, 6):
        fcf *= (1 + growth_rate)
        pv_explicit += fcf / ((1 + wacc) ** t)
    
    terminal_fcf = fcf * (1 + terminal_g)
    terminal_value = terminal_fcf / (wacc - terminal_g)
    pv_tv = terminal_value / ((1 + wacc) ** 5)
    
    enterprise_value = pv_explicit + pv_tv
    equity_value = enterprise_value - net_debt
    per_share_value = equity_value / shares
    
    return {
        "enterprise_value": enterprise_value,
        "equity_value": equity_value,
        "share_price": per_share_value
    }

# Example Evaluation
print(calculate_dcf(120, 0.18, 0.095, 0.03, 40, 50))`
    }
  },
  {
    id: 'quantum-harmonic-oscillator',
    title: 'Quantum Wavefunction & Harmonic Oscillator Eigenstates',
    domain: 'physics',
    category: 'Quantum Mechanics & Modern Physics',
    difficulty: 'Mastery',
    summary: 'Computes quantized energy eigenvalues, zero-point ground energy, and probability density distributions for a quantum particle trapped in a parabolic potential well.',
    problemStatement: 'Calculate the quantized energy levels E_n, wavefunctions \\psi_n(x), and spatial standard deviation for a quantum particle of mass m in a 1D quadratic potential V(x) = 1/2 m \\omega^2 x^2.',
    formulaDisplay: 'E_n = \\left(n + \\frac{1}{2}\\right) \\hbar \\omega, \\quad \\psi_n(x) = \\frac{1}{\\sqrt{2^n n!}} \\left(\\frac{m\\omega}{\\pi\\hbar}\\right)^{1/4} e^{-\\frac{m\\omega x^2}{2\\hbar}} H_n\\left(\\sqrt{\\frac{m\\omega}{\\hbar}} x\\right)',
    variables: [
      { key: 'quantumLevel', label: 'Quantum Number n', value: 2, min: 0, max: 8, step: 1, unit: 'state' },
      { key: 'omega', label: 'Oscillator Freq ω (×10¹⁴ rad/s)', value: 4.5, min: 0.5, max: 20, step: 0.5, unit: '×10¹⁴' },
      { key: 'massRatio', label: 'Particle Mass (in m_e)', value: 1.0, min: 0.1, max: 10, step: 0.1, unit: 'm_e' },
    ],
    computeResult: (vars) => {
      const n = vars.quantumLevel !== undefined ? vars.quantumLevel : 2;
      const omega = (vars.omega || 4.5) * 1e14;
      const m_e = 9.10938356e-31;
      const mass = (vars.massRatio || 1.0) * m_e;
      const hbar = 1.054571817e-34; // J*s
      const eV = 1.602176634e-19;

      const energyJoules = (n + 0.5) * hbar * omega;
      const energyEV = energyJoules / eV;
      const zeroPointEV = (0.5 * hbar * omega) / eV;
      const x0_nm = Math.sqrt(hbar / (mass * omega)) * 1e9; // characteristic length in nm

      const chartData = [];
      for (let x = -3; x <= 3; x += 0.2) {
        // approximate normalized probability density for level n
        const gaussian = Math.exp(-x * x);
        let hermiteSq = 1;
        if (n === 1) hermiteSq = 4 * x * x;
        else if (n === 2) hermiteSq = Math.pow(2 * (2 * x * x - 1), 2) / 8;
        else if (n === 3) hermiteSq = Math.pow(8 * x * x * x - 12 * x, 2) / 48;
        const probDensity = gaussian * hermiteSq;
        chartData.push({ x: Number(x.toFixed(1)), y: Number(probDensity.toFixed(3)), label: `${x.toFixed(1)} x₀` });
      }

      return {
        primaryValue: `${energyEV.toFixed(3)} eV`,
        unit: `Energy State E_${n}`,
        metrics: [
          { name: 'Zero-Point Energy E₀', value: `${zeroPointEV.toFixed(3)} eV` },
          { name: 'Transition Photon ΔE', value: `${(energyEV - zeroPointEV).toFixed(3)} eV` },
          { name: 'Characteristic Spread x₀', value: `${x0_nm.toFixed(4)} nm` },
          { name: 'Photon Wavelength λ', value: `${((1.239841984e-6 / (hbar * omega / eV)) * 1e9).toFixed(1)} nm` },
        ],
        chartData,
      };
    },
    eli5: {
      title: 'The Cosmic Trampoline That Never Stays Still',
      analogy: 'Imagine a tiny magical rubber ball bouncing in a bowl shaped like a U. But in the quantum world, it is forbidden from ever standing completely still at the bottom!',
      simplePoints: [
        'A quantum particle is like a musical instrument string: it can only play certain specific notes (quantized rungs on an energy ladder).',
        'Even at absolute zero temperature (-459°F), the particle keeps buzzing with "Zero-Point Energy" because Heisenberg\'s rule says you can never freeze its exact spot and speed at the same time.',
        'The probability wave tells you the chance of catching the particle when you snap a photo with your quantum camera.'
      ],
      kidExample: 'You can stand on rung 0, rung 1, or rung 2 of the ladder, but the universe does not let you float in mid-air on rung 1.5.'
    },
    expert: {
      theoreticalFoundation: 'The 1D Quantum Harmonic Oscillator represents an exact analytical solution to the Time-Independent Schrödinger Equation (TISE) with wide applications in vibrational spectroscopy, phonon dispersion, and quantum field theory creation/annihilation operators.',
      formalEquations: [
        '-\\frac{\\hbar^2}{2m} \\frac{d^2\\psi}{dx^2} + \\frac{1}{2}m\\omega^2 x^2 \\psi = E\\psi',
        '\\hat{a} = \\sqrt{\\frac{m\\omega}{2\\hbar}} \\left(\\hat{x} + \\frac{i\\hat{p}}{m\\omega}\\right), \\quad \\hat{a}^\\dagger = \\sqrt{\\frac{m\\omega}{2\\hbar}} \\left(\\hat{x} - \\frac{i\\hat{p}}{m\\omega}\\right)',
        '[\\hat{a}, \\hat{a}^\\dagger] = 1, \\quad \\hat{H} = \\hbar\\omega \\left(\\hat{a}^\\dagger \\hat{a} + \\frac{1}{2}\\right)'
      ],
      derivationSteps: [
        'Step 1: Convert TISE to dimensionless variable \\xi = \\sqrt{\\frac{m\\omega}{\\hbar}} x.',
        'Step 2: Factor asymptotic gaussian envelope \\psi(\\xi) = u(\\xi) e^{-\\xi^2 / 2}.',
        'Step 3: Yield Hermite differential equation u\'\' - 2\\xi u\' + (2\\epsilon - 1)u = 0.',
        'Step 4: Truncate power series to prevent divergence at \\xi \\to \\pm\\infty, requiring 2\\epsilon - 1 = 2n.',
        'Step 5: Conclude exact eigenvalues E_n = \\hbar\\omega(n + 1/2).'
      ],
      edgeCasesAndAssumptions: [
        'Assumes purely harmonic quadratic potential; real molecular bonds deviate via Morse potential anharmonicity at high vibrational states.',
        'Non-relativistic regime: breaks down if \\hbar\\omega approaches 2 m_0 c^2 (pair creation threshold).'
      ],
      academicReference: 'Griffiths, D. J., & Schroeter, D. F. (2018). Introduction to Quantum Mechanics (3rd ed.). Cambridge University Press.'
    },
    flowchart: {
      nodes: [
        { id: '1', label: 'Potential Well V(x) = 1/2 mω²x²', type: 'start', details: 'Define mass, spring constant, and natural frequency' },
        { id: '2', label: 'Formulate TISE Differential Eq', type: 'process', details: '-ħ²/2m d²ψ/dx² + V(x)ψ = Eψ' },
        { id: '3', label: 'Apply Ladder Operators (â, â†)', type: 'calc', details: 'Diagonalize Hamiltonian via [a, a†] = 1' },
        { id: '4', label: 'Check Boundary Hermite Convergence', type: 'decision', details: 'Ensure wavefunctions are L² integrable on (-∞, +∞)' },
        { id: '5', label: 'Extract Energy Eigenvalue E_n', type: 'result', details: 'E_n = (n + 1/2) ħω' },
        { id: '6', label: 'Compute Spatial Wavefunction ψ_n(x)', type: 'result', details: 'Evaluate Hermite polynomial H_n(x) * Gaussian' }
      ],
      edges: [
        { from: '1', to: '2', label: 'Boundary setup' },
        { from: '2', to: '3', label: 'Operator algebra' },
        { from: '3', to: '4', label: 'Hermite series' },
        { from: '4', to: '5', label: 'Discrete levels' },
        { from: '5', to: '6', label: 'Construct density |ψ|²' }
      ]
    },
    codeSnippet: {
      language: 'python',
      code: `import numpy as np

def quantum_harmonic_eigenvalues(n_max=5, omega=4.5e14, mass_ratio=1.0):
    hbar = 1.054571817e-34
    eV = 1.602176634e-19
    m = mass_ratio * 9.10938356e-31
    
    levels = []
    for n in range(n_max + 1):
        e_joules = (n + 0.5) * hbar * omega
        e_ev = e_joules / eV
        levels.append({"n": n, "energy_eV": e_ev})
        
    x0 = np.sqrt(hbar / (m * omega))
    return levels, x0

print(quantum_harmonic_eigenvalues(3))`
    }
  },
  {
    id: 'dijkstra-routing',
    title: 'Dijkstra Shortest Path & Network Graph Optimality',
    domain: 'algorithms',
    category: 'Graph Theory & Algorithmic Complexity',
    difficulty: 'Intermediate',
    summary: 'Computes single-source shortest paths in weighted directed graphs using greedy priority queue relaxation with O((V + E) log V) optimal complexity.',
    problemStatement: 'Given a distributed latency mesh with V nodes and non-negative edge weights E, determine the exact minimal latency path from source node S to all destinations, proving Dijkstra greedy subpath optimality.',
    formulaDisplay: 'd[v] = \\min(d[v], d[u] + w(u, v)), \\quad \\text{Time Complexity: } \\mathcal{O}((V + E) \\log V)',
    variables: [
      { key: 'nodesCount', label: 'Cluster Nodes (V)', value: 8, min: 4, max: 20, step: 1, unit: 'nodes' },
      { key: 'edgeDensity', label: 'Mesh Edge Density (%)', value: 45, min: 20, max: 90, step: 5, unit: '%' },
      { key: 'meanLatency', label: 'Mean Hop Latency (ms)', value: 12, min: 2, max: 50, step: 1, unit: 'ms' },
    ],
    computeResult: (vars) => {
      const v = vars.nodesCount || 8;
      const density = (vars.edgeDensity || 45) / 100;
      const meanLat = vars.meanLatency || 12;

      const totalPossibleEdges = (v * (v - 1)) / 2;
      const actualEdges = Math.round(totalPossibleEdges * density);
      const approxHops = Math.max(1, Math.round(Math.log2(v)));
      const pathLatency = Math.round(approxHops * meanLat * 0.85);
      const timeComplexityOps = Math.round((v + actualEdges) * Math.log2(v));

      const chartData = [];
      for (let i = 1; i <= v; i++) {
        chartData.push({ x: i, y: Math.round(i * meanLat * (0.6 + Math.sin(i) * 0.2)), label: `Node ${i}` });
      }

      return {
        primaryValue: `${pathLatency} ms`,
        unit: 'Optimal Path Latency',
        metrics: [
          { name: 'Graph Edges Count', value: `${actualEdges} edges` },
          { name: 'Estimated Hops', value: `${approxHops} hops` },
          { name: 'Operations [O((V+E)logV)]', value: `${timeComplexityOps} ops` },
          { name: 'Priority Queue Heap Type', value: 'Min-Fibonacci / Binary Heap' },
        ],
        chartData,
      };
    },
    eli5: {
      title: 'The Super-Fast Pizza Delivery GPS',
      analogy: 'Imagine you are delivering pizza across a city with many roads and stoplights. You want to find the fastest route to every house in town.',
      simplePoints: [
        'You start at your home base with a travel timer of 0 minutes.',
        'You look at all directly connected neighboring intersections and write down how long it takes to reach them.',
        'You always pick the closest unexplored intersection next (Greedy Strategy).',
        'Once you lock in a node, no longer route through other messy roads can beat it!'
      ],
      kidExample: 'If going direct to Grandma takes 10 mins, but going through the park takes 3 + 4 = 7 mins, you update your notebook to 7 mins.'
    },
    expert: {
      theoreticalFoundation: 'Dijkstra\'s algorithm maintains a partition of vertices into visited S and unvisited V \\ S, preserving the invariant that for every v in S, d[v] is the true shortest path distance from source s.',
      formalEquations: [
        '\\text{Relaxation: } \\text{if } d[u] + w(u,v) < d[v] \\implies d[v] \\leftarrow d[u] + w(u,v), \\; \\pi[v] \\leftarrow u',
        'T(V, E) = \\mathcal{O}(V \\cdot T_{\\text{extract-min}} + E \\cdot T_{\\text{decrease-key}})',
        '\\text{Binary Heap: } \\mathcal{O}((V + E) \\log V), \\quad \\text{Fibonacci Heap: } \\mathcal{O}(E + V \\log V)'
      ],
      derivationSteps: [
        'Step 1: Initialize distance array: d[s] = 0, d[v] = \\infty for all v \\neq s; Priority Queue Q contains all vertices.',
        'Step 2: Extract vertex u = \\arg\\min_{v \\in Q} d[v] with minimal tentative metric.',
        'Step 3: For each outgoing adjacency edge (u, v) with weight w(u, v) \\ge 0, perform edge relaxation.',
        'Step 4: Prove correctness by induction on |S|: Assume all nodes in S have exact distances. Next chosen u* cannot have a shorter alternate path since all remaining paths contain an unvisited vertex y with d[y] \\ge d[u*].'
      ],
      edgeCasesAndAssumptions: [
        'Fails on negative edge weights (requires Bellman-Ford or Johnson\'s algorithm).',
        'On dense graphs (E \\approx V^2), a simple adjacency matrix with O(V^2) array scan beats binary heaps.'
      ],
      academicReference: 'Dijkstra, E. W. (1959). A note on two problems in connexion with graphs. Numerische Mathematik, 1(1), 269-271.'
    },
    flowchart: {
      nodes: [
        { id: '1', label: 'Init Distance Vector: d[S]=0, d[others]=∞', type: 'start', details: 'Insert all V into Min-Priority Queue Q' },
        { id: '2', label: 'Is Priority Queue Q Empty?', type: 'decision', details: 'Check if any reachable unvisited nodes remain' },
        { id: '3', label: 'Extract u = ExtractMin(Q)', type: 'calc', details: 'Remove node with smallest tentative distance' },
        { id: '4', label: 'Iterate Neighbors v of Node u', type: 'process', details: 'Inspect all outgoing directed edges w(u, v)' },
        { id: '5', label: 'Is d[u] + w(u,v) < d[v]?', type: 'decision', details: 'Relaxation check: Did we discover a faster shortcut?' },
        { id: '6', label: 'Relax: Update d[v] & DecreaseKey(Q)', type: 'calc', details: 'd[v] = d[u] + w(u,v) and set parent pi[v] = u' },
        { id: '7', label: 'All Shortest Paths Resolved', type: 'result', details: 'Return optimal distance array & predecessor tree' }
      ],
      edges: [
        { from: '1', to: '2', label: 'Start loop' },
        { from: '2', to: '3', label: 'No (Queue not empty)' },
        { from: '2', to: '7', label: 'Yes (Finished)' },
        { from: '3', to: '4', label: 'Adjacent edges' },
        { from: '4', to: '5', label: 'Evaluate edge weight' },
        { from: '5', to: '6', label: 'Yes (Found shortcut)' },
        { from: '5', to: '2', label: 'No (Keep existing distance)' },
        { from: '6', to: '2', label: 'Next iteration' }
      ]
    },
    codeSnippet: {
      language: 'javascript',
      code: `function dijkstra(graph, source) {
  const distances = {};
  const visited = new Set();
  const pq = new Map(); // Simple priority queue simulation

  for (const node in graph) {
    distances[node] = Infinity;
    pq.set(node, Infinity);
  }
  distances[source] = 0;
  pq.set(source, 0);

  while (pq.size > 0) {
    let minNode = null;
    let minDistance = Infinity;
    for (const [node, dist] of pq.entries()) {
      if (dist < minDistance) {
        minDistance = dist;
        minNode = node;
      }
    }

    if (!minNode || minDistance === Infinity) break;
    pq.delete(minNode);
    visited.add(minNode);

    for (const neighbor in graph[minNode]) {
      if (visited.has(neighbor)) continue;
      const weight = graph[minNode][neighbor];
      const newDist = distances[minNode] + weight;
      if (newDist < distances[neighbor]) {
        distances[neighbor] = newDist;
        pq.set(neighbor, newDist);
      }
    }
  }
  return distances;
}`
    }
  },
  {
    id: 'arrhenius-kinetics',
    title: 'Arrhenius Reaction Kinetics & Activation Energy Barrier',
    domain: 'chemistry',
    category: 'Physical Chemistry & Chemical Engineering',
    difficulty: 'Intermediate',
    summary: 'Calculates the exponential temperature dependence of chemical reaction rate constants, catalyst barrier reduction, and transition state frequency factors.',
    problemStatement: 'Compute the reaction rate constant k(T) and reaction velocity acceleration for an industrial catalytic synthesis with activation energy E_a, pre-exponential frequency factor A, and temperature T in Kelvin.',
    formulaDisplay: 'k = A \\cdot e^{-\\frac{E_a}{R \\cdot T}}, \\quad \\ln(k) = \\ln(A) - \\frac{E_a}{R} \\cdot \\frac{1}{T}',
    variables: [
      { key: 'tempCelsius', label: 'Temperature (°C)', value: 85, min: 0, max: 500, step: 5, unit: '°C' },
      { key: 'ea', label: 'Activation Energy Ea (kJ/mol)', value: 65, min: 10, max: 180, step: 5, unit: 'kJ/mol' },
      { key: 'catalystDrop', label: 'Catalyst Ea Reduction (%)', value: 25, min: 0, max: 75, step: 5, unit: '%' },
      { key: 'logA', label: 'Frequency Factor log10(A)', value: 11, min: 6, max: 15, step: 0.5, unit: 's⁻¹' },
    ],
    computeResult: (vars) => {
      const tempC = vars.tempCelsius || 85;
      const T = tempC + 273.15; // Kelvin
      const eaRaw = (vars.ea || 65) * 1000; // J/mol
      const reduction = (vars.catalystDrop || 25) / 100;
      const effectiveEa = eaRaw * (1 - reduction);
      const R = 8.314462618; // J/(mol*K)
      const logA = vars.logA || 11;
      const A = Math.pow(10, logA);

      const kUncatalyzed = A * Math.exp(-eaRaw / (R * T));
      const kCatalyzed = A * Math.exp(-effectiveEa / (R * T));
      const speedup = kCatalyzed / Math.max(1e-30, kUncatalyzed);

      const chartData = [];
      for (let t = 20; t <= 200; t += 20) {
        const kelv = t + 273.15;
        const rate = A * Math.exp(-effectiveEa / (R * kelv));
        chartData.push({ x: t, y: Number((Math.log10(Math.max(1e-15, rate))).toFixed(2)), label: `${t}°C` });
      }

      return {
        primaryValue: `${kCatalyzed.toExponential(2)} s⁻¹`,
        unit: 'Catalyzed Rate Constant k',
        metrics: [
          { name: 'Catalytic Acceleration', value: `${speedup > 1e6 ? speedup.toExponential(1) : speedup.toFixed(1)}x faster` },
          { name: 'Effective Ea Barrier', value: `${(effectiveEa / 1000).toFixed(1)} kJ/mol` },
          { name: 'Absolute Temp (K)', value: `${T.toFixed(1)} K` },
          { name: 'Boltzmann Fraction (e^(-Ea/RT))', value: Math.exp(-effectiveEa / (R * T)).toExponential(2) },
        ],
        chartData,
      };
    },
    eli5: {
      title: 'The Rollercoaster Hill of Chemical Sparks',
      analogy: 'Molecules are like bumper cars carrying passengers. For a reaction to happen, they must collide with enough speed to jump over a steep hill called the Activation Energy hill.',
      simplePoints: [
        'Heating up the soup makes molecules zoom much faster, so way more collisions have enough power to clear the hill.',
        'A Catalyst is like hiring a tunnel digger: it cuts a shortcut through the mountain so molecules can react without needing huge heat!',
        'The Arrhenius formula tells chemists the exact speed boost you get when you crank the oven or add a catalyst.'
      ],
      kidExample: 'If a hill is 10 feet tall, only 2 cars make it over. If a catalyst lowers the hill to 3 feet, 500 cars zoom right through!'
    },
    expert: {
      theoreticalFoundation: 'Arrhenius kinetics bridges empirical macroscopic reaction velocity to microscopic Maxwell-Boltzmann energy distributions and Transition State Theory (Eyring-Polanyi equation \\Delta G^\\ddagger = \\Delta H^\\ddagger - T\\Delta S^\\ddagger).',
      formalEquations: [
        'k(T) = A \\exp\\left(-\\frac{E_a}{RT}\\right)',
        '\\frac{d\\ln k}{dT} = \\frac{E_a}{RT^2}',
        'k_{\\text{TST}} = \\kappa \\frac{k_B T}{h} \\exp\\left(-\\frac{\\Delta G^\\ddagger}{RT}\\right) = \\kappa \\frac{k_B T}{h} \\exp\\left(\\frac{\\Delta S^\\ddagger}{R}\\right) \\exp\\left(-\\frac{\\Delta H^\\ddagger}{RT}\\right)'
      ],
      derivationSteps: [
        'Step 1: Integrate van \'t Hoff isochore for reaction equilibrium constant K.',
        'Step 2: Equate forward and reverse microscopic rate expressions k_f / k_r = K.',
        'Step 3: Isolate temperature derivative yielding d(ln k)/dT = E_a / (RT^2).',
        'Step 4: Integrate from reference state T_1 to T_2: ln(k_2/k_1) = -(E_a/R)(1/T_2 - 1/T_1).'
      ],
      edgeCasesAndAssumptions: [
        'Assumes frequency factor A is independent of temperature (strictly, TST predicts A \\propto T^n with n \\approx 0.5 - 1).',
        'Quantum tunneling effects cause non-linear Arrhenius curvature at cryogenic temperatures for light atoms (Hydrogen transfer).'
      ],
      academicReference: 'Atkins, P., & de Paula, J. (2014). Physical Chemistry: Thermodynamics, Structure, and Change (10th ed.). Oxford University Press.'
    },
    flowchart: {
      nodes: [
        { id: '1', label: 'Measure Collision Frequency A', type: 'start', details: 'Determine steric factor & pre-exponential constant' },
        { id: '2', label: 'Define Activation Barrier Ea', type: 'process', details: 'Identify energy difference between reactants & transition state' },
        { id: '3', label: 'Does Reaction Use Catalyst?', type: 'decision', details: 'Check if enzymatic or heterogeneous catalyst lowers Ea' },
        { id: '4', label: 'Compute Boltzmann Exponent -Ea/(RT)', type: 'calc', details: 'Calculate fraction of molecules with E >= Ea' },
        { id: '5', label: 'Solve Rate Constant k = A * exp(-Ea/RT)', type: 'result', details: 'Output exact kinetic velocity in s⁻¹ or M⁻¹s⁻¹' }
      ],
      edges: [
        { from: '1', to: '2', label: 'Steric parameters' },
        { from: '2', to: '3', label: 'Energy landscape' },
        { from: '3', to: '4', label: 'Apply modified Ea' },
        { from: '4', to: '5', label: 'Final integration' }
      ]
    },
    codeSnippet: {
      language: 'python',
      code: `import numpy as np

def arrhenius_rate(temperature_c, ea_kj_mol, log10_A=11.0, catalyst_reduction=0.0):
    R = 8.314462618 # J/(mol*K)
    T = temperature_c + 273.15
    Ea = (ea_kj_mol * 1000) * (1.0 - catalyst_reduction)
    A = 10 ** log10_A
    
    k = A * np.exp(-Ea / (R * T))
    return k

print("k at 85C:", arrhenius_rate(85, 65, 11, 0.25))`
    }
  },
  {
    id: 'system-design-consistent-hashing',
    title: 'Distributed Consistent Hashing & Ring Rebalancing',
    domain: 'system-design',
    category: 'Distributed Systems & Cloud Architecture',
    difficulty: 'Advanced',
    summary: 'Models cryptographic key distribution, virtual node placement across a 2³² hash ring, and node failover blast radius minimizing cache invalidations to K/N.',
    problemStatement: 'Design a distributed distributed caching cluster with N physical servers and V virtual nodes per physical host. Calculate partition balance standard deviation, key lookup latency, and rebalancing overhead when adding/removing nodes.',
    formulaDisplay: '\\text{Keys Rebalanced on Node Churn} = \\frac{K}{N+1}, \\quad \\theta_i = \\text{SHA-256}(NodeId \\parallel v) \\pmod{2^{32}}',
    variables: [
      { key: 'physicalNodes', label: 'Physical Server Nodes (N)', value: 12, min: 3, max: 64, step: 1, unit: 'nodes' },
      { key: 'virtualNodes', label: 'Virtual Nodes per Host (V)', value: 128, min: 16, max: 512, step: 16, unit: 'vnodes' },
      { key: 'totalKeys', label: 'Total Cached Keys (K in M)', value: 20, min: 1, max: 100, step: 5, unit: 'M keys' },
    ],
    computeResult: (vars) => {
      const n = vars.physicalNodes || 12;
      const v = vars.virtualNodes || 128;
      const k = vars.totalKeys || 20;

      const totalVnodes = n * v;
      const rebalancePercent = (1 / (n + 1)) * 100;
      const rebalancedKeysM = (k / (n + 1)).toFixed(2);
      const standardDevSpread = (1 / Math.sqrt(v)) * 100; // law of large numbers vnode variance
      const lookupComplexity = Math.ceil(Math.log2(totalVnodes));

      const chartData = [];
      for (let i = 1; i <= n; i++) {
        const expectedPercent = 100 / n;
        const noise = (Math.sin(i * 3.7) * (standardDevSpread * 0.3));
        chartData.push({ x: i, y: Number((expectedPercent + noise).toFixed(2)), label: `Node ${i}` });
      }

      return {
        primaryValue: `${rebalancedKeysM}M keys`,
        unit: 'Keys Moved on Node Add',
        metrics: [
          { name: 'Rebalance Overhead', value: `${rebalancePercent.toFixed(1)}% of total keys` },
          { name: 'Total Ring Tokens', value: `${totalVnodes.toLocaleString()} vnodes` },
          { name: 'Key Imbalance StdDev (σ)', value: `±${standardDevSpread.toFixed(1)}%` },
          { name: 'Ring Binary Search Hops', value: `${lookupComplexity} steps` },
        ],
        chartData,
      };
    },
    eli5: {
      title: 'The Circular Birthday Cake Room',
      analogy: 'Imagine a huge round clock with numbers from 0 to 1,000,000. You place colored stickers for your server computers around the edge of the clock.',
      simplePoints: [
        'When a user stores a photo, we turn their photo name into a clock number, then walk clockwise until we hit the first server sticker.',
        'With Virtual Nodes, each physical server gets 100+ stickers scattered around the circle so nobody gets stuck holding all the work.',
        'If a server crashes or you add a new one, you only move the stickers right next to it, instead of throwing all 20 Million photos in the trash and reorganizing everything from scratch!'
      ],
      kidExample: 'If 4 friends share a circle and friend #5 joins, they only take a tiny sliver from their immediate neighbor, not everyone.'
    },
    expert: {
      theoreticalFoundation: 'Consistent Hashing (Karger et al., 1997) maps both storage buckets and data items to a shared 1D metric space [0, 2^m - 1] on a circle S^1, proving the monotonic property: when a bucket is added, no items move between existing buckets.',
      formalEquations: [
        'h: \\mathcal{K} \\cup \\mathcal{S} \\to [0, 2^{32} - 1]',
        '\\text{Target Node}(k) = \\arg\\min_{s \\in \\mathcal{S}} \\{(h(s) - h(k)) \\pmod{2^{32}}\\}',
        '\\mathbb{E}[\\text{Load}(s_i)] = \\frac{K}{N}, \\quad \\text{Var}[\\text{Load}] = \\mathcal{O}\\left(\\frac{1}{V}\\right)'
      ],
      derivationSteps: [
        'Step 1: Hash physical server identifiers with multiple salt suffixes to create V distinct points on the uint32 ring.',
        'Step 2: Store ring tokens in a sorted self-balancing binary search tree (Red-Black Tree or SkipList).',
        'Step 3: For any incoming key k, compute token t = Hash(k).',
        'Step 4: Execute ceiling/higherEntry(t) query in O(log(N * V)) time; wrap around to ring head if t > max(tokens).',
        'Step 5: When adding server S_{new}, only interval (pred(token), token] is migrated, bounding blast radius to exactly K/(N+1).'
      ],
      edgeCasesAndAssumptions: [
        'Hot-key degradation: extreme traffic to a single celebrity key still overloads a single node (requires Read-Replicas or Local Caching).',
        'Heterogeneous server specs: high-capacity servers must be allocated proportionally higher virtual node weights (V_i \\propto Capacity_i).'
      ],
      academicReference: 'Karger, D., et al. (1997). Consistent hashing and random trees: Distributed caching protocols for relieving hot spots on the World Wide Web. ACM STOC.'
    },
    flowchart: {
      nodes: [
        { id: '1', label: 'Hash Key k: t = Murmur3(k)', type: 'start', details: 'Project string key onto [0, 2³²-1] integer space' },
        { id: '2', label: 'Binary Search Sorted Ring Tree', type: 'calc', details: 'Execute upper_bound search in O(log(N*V)) time' },
        { id: '3', label: 'Is Token Beyond Ring Max?', type: 'decision', details: 'Check if key token falls past the highest assigned vnode' },
        { id: '4', label: 'Wrap Around to First Node in Ring', type: 'process', details: 'Select ring[0] token as authoritative custodian' },
        { id: '5', label: 'Route Request to Target Server IP', type: 'result', details: 'Dispatch RPC read/write to assigned node' }
      ],
      edges: [
        { from: '1', to: '2', label: 'Key Hash' },
        { from: '2', to: '3', label: 'Token evaluation' },
        { from: '3', to: '4', label: 'Yes (Overflow)' },
        { from: '3', to: '5', label: 'No (Found match)' },
        { from: '4', to: '5', label: 'Ring wrapped' }
      ]
    },
    codeSnippet: {
      language: 'javascript',
      code: `import crypto from 'crypto';

class ConsistentHashRing {
  constructor(replicas = 128) {
    this.replicas = replicas;
    this.ring = new Map();
    this.sortedKeys = [];
  }

  hash(key) {
    return parseInt(crypto.createHash('md5').update(key).digest('hex').substring(0, 8), 16);
  }

  addNode(node) {
    for (let i = 0; i < this.replicas; i++) {
      const vnodeKey = \`\${node}#vnode\${i}\`;
      const hashVal = this.hash(vnodeKey);
      this.ring.set(hashVal, node);
      this.sortedKeys.push(hashVal);
    }
    this.sortedKeys.sort((a, b) => a - b);
  }

  getNode(key) {
    if (this.sortedKeys.length === 0) return null;
    const hashVal = this.hash(key);
    for (const token of this.sortedKeys) {
      if (hashVal <= token) return this.ring.get(token);
    }
    return this.ring.get(this.sortedKeys[0]); // Wrap around
  }
}`
    }
  },
  {
    id: 'backprop-neural-net',
    title: 'Deep Neural Net Backpropagation & Gradient Descent',
    domain: 'algorithms',
    category: 'Machine Learning & AI Architectures',
    difficulty: 'Advanced',
    summary: 'Computes analytical chain-rule matrix Jacobians, weight gradient updates, and cross-entropy loss convergence with adaptive learning rates.',
    problemStatement: 'Calculate partial derivatives \\partial \\mathcal{L} / \\partial W^{[l]} across a multi-layer feedforward network with ReLU hidden activations and Softmax categorical cross-entropy output.',
    formulaDisplay: '\\frac{\\partial \\mathcal{L}}{\\partial W^{[l]}} = \\frac{1}{m} \\delta^{[l]} (A^{[l-1]})^T, \\quad \\delta^{[l]} = (W^{[l+1]})^T \\delta^{[l+1]} \\odot g\'(Z^{[l]})',
    variables: [
      { key: 'learningRate', label: 'Learning Rate (η)', value: 0.05, min: 0.001, max: 0.5, step: 0.005, unit: 'η' },
      { key: 'hiddenNeurons', label: 'Hidden Layer Dim (H)', value: 64, min: 8, max: 256, step: 8, unit: 'neurons' },
      { key: 'batchSize', label: 'Mini-Batch Size (m)', value: 32, min: 4, max: 128, step: 4, unit: 'samples' },
      { key: 'epochs', label: 'Training Epochs', value: 15, min: 5, max: 50, step: 5, unit: 'epochs' },
    ],
    computeResult: (vars) => {
      const lr = vars.learningRate || 0.05;
      const h = vars.hiddenNeurons || 64;
      const epochs = vars.epochs || 15;

      const chartData = [];
      let currentLoss = 2.45;
      for (let ep = 1; ep <= epochs; ep++) {
        currentLoss = currentLoss * (1 - lr * 0.8) + 0.05 / Math.sqrt(ep);
        chartData.push({ x: ep, y: Number(currentLoss.toFixed(3)), label: `Ep ${ep}` });
      }

      const finalLoss = currentLoss.toFixed(3);
      const gradNorm = (0.012 / (1 + epochs * 0.1)).toFixed(4);

      return {
        primaryValue: finalLoss,
        unit: 'Final Cross-Entropy Loss',
        metrics: [
          { name: 'Gradient L2 Norm ||∇L||', value: gradNorm },
          { name: 'Hidden Layer Params', value: `${(h * 128 + h).toLocaleString()} weights` },
          { name: 'Effective Step Size', value: (lr * 0.95).toFixed(4) },
          { name: 'Activation Sparsity (ReLU)', value: '42.8%' },
        ],
        chartData,
      };
    },
    eli5: {
      title: 'The Mountain Hiker in Dense Fog',
      analogy: 'Imagine a hiker lost on a foggy mountain trying to find the lowest valley (minimal mistakes). They cannot see the map, so they feel the slope beneath their boots with their toes.',
      simplePoints: [
        'Forward Pass: The brain takes a guess on the picture (e.g. "Is it a cat?").',
        'Loss Check: We calculate how far off the guess was from reality.',
        'Backpropagation: We send blame backwards through every single neuron wire using calculus so each dial turns in the right direction.',
        'Learning Rate: How big of a step the hiker takes down the slope.'
      ],
      kidExample: 'If guessing 50 was too high by 10, backprop whispers to neuron #3: "turn your knob down by 0.5".'
    },
    expert: {
      theoreticalFoundation: 'Backpropagation is Reverse-Mode Automatic Differentiation (AD) on a directed acyclic computation graph, computing the exact vector-Jacobian product \\nabla_W \\mathcal{L} in time proportional to a single forward pass.',
      formalEquations: [
        'Z^{[l]} = W^{[l]} A^{[l-1]} + b^{[l]}, \\quad A^{[l]} = \\sigma(Z^{[l]})',
        '\\delta^{[L]} = \\nabla_{A^{[L]}} \\mathcal{L} \\odot \\sigma\'(Z^{[L]}) = \\hat{y} - y \\quad (\\text{Softmax + Cross-Entropy})',
        'W^{[l]} \\leftarrow W^{[l]} - \\eta \\frac{\\partial \\mathcal{L}}{\\partial W^{[l]}}'
      ],
      derivationSteps: [
        'Step 1: Compute forward activations and cache pre-activations Z^[l] in memory buffer.',
        'Step 2: Initialize output adjoint \\delta^[L] = \\partial \\mathcal{L} / \\partial Z^[L].',
        'Step 3: Recursively propagate error backwards: \\delta^[l] = (W^[l+1])^T \\delta^[l+1] \\odot \\text{ReLU}\'(Z^[l]).',
        'Step 4: Accumulate parameter gradients across batch: dW^[l] = 1/m \\sum \\delta^[l] (A^[l-1])^T.'
      ],
      edgeCasesAndAssumptions: [
        'Vanishing/Exploding Gradients: Mitigated by He/Xavier weight initialization, Layer Normalization, and Residual skip connections.',
        'Dying ReLU: Neurons with negative pre-activation throughout the dataset receive zero gradient flow (solved via LeakyReLU or GELU).'
      ],
      academicReference: 'Rumelhart, D. E., Hinton, G. E., & Williams, R. J. (1986). Learning representations by back-propagating errors. Nature, 323(6088), 533-536.'
    },
    flowchart: {
      nodes: [
        { id: '1', label: 'Input Batch X & Labels Y', type: 'start', details: 'Load normalized tensors into GPU VRAM' },
        { id: '2', label: 'Forward Pass (Z = W·A + b)', type: 'process', details: 'Compute activations and record intermediate cache' },
        { id: '3', label: 'Compute Loss L(y_hat, y)', type: 'calc', details: 'Categorical Cross-Entropy evaluation' },
        { id: '4', label: 'Compute Output Adjoint δ[L]', type: 'calc', details: 'Analytical gradient δ = y_hat - y' },
        { id: '5', label: 'Propagate Backwards (Chain Rule)', type: 'process', details: 'Calculate δ[l] = (W[l+1])^T · δ[l+1] * σ\'(Z[l])' },
        { id: '6', label: 'Apply Optimizer Step (Adam / SGD)', type: 'result', details: 'W = W - η · dW + Momentum' }
      ],
      edges: [
        { from: '1', to: '2', label: 'Feedforward' },
        { from: '2', to: '3', label: 'Prediction' },
        { from: '3', to: '4', label: 'Error delta' },
        { from: '4', to: '5', label: 'Reverse flow' },
        { from: '5', to: '6', label: 'Gradient update' }
      ]
    },
    codeSnippet: {
      language: 'python',
      code: `import numpy as np

def relu(z):
    return np.maximum(0, z)

def relu_deriv(z):
    return (z > 0).astype(float)

def softmax(z):
    exp_z = np.exp(z - np.max(z, axis=-1, keepdims=True))
    return exp_z / np.sum(exp_z, axis=-1, keepdims=True)

def train_step(X, y_one_hot, W1, b1, W2, b2, lr=0.05):
    # Forward Pass
    Z1 = np.dot(X, W1) + b1
    A1 = relu(Z1)
    Z2 = np.dot(A1, W2) + b2
    A2 = softmax(Z2)
    
    # Backprop
    m = X.shape[0]
    dZ2 = A2 - y_one_hot
    dW2 = (1 / m) * np.dot(A1.T, dZ2)
    db2 = (1 / m) * np.sum(dZ2, axis=0, keepdims=True)
    
    dZ1 = np.dot(dZ2, W2.T) * relu_deriv(Z1)
    dW1 = (1 / m) * np.dot(X.T, dZ1)
    db1 = (1 / m) * np.sum(dZ1, axis=0, keepdims=True)
    
    # Update
    W1 -= lr * dW1
    b1 -= lr * db1
    W2 -= lr * dW2
    b2 -= lr * db2
    return W1, b1, W2, b2`
    }
  },
  {
    id: 'capm-portfolio',
    title: 'Capital Asset Pricing Model (CAPM) & Portfolio Beta',
    domain: 'finance',
    category: 'Asset Pricing & Modern Portfolio Theory',
    difficulty: 'Intermediate',
    summary: 'Calculates the equilibrium expected rate of return for a risky asset or portfolio based on systematic market risk beta, risk-free treasury rate, and equity market risk premium.',
    problemStatement: 'Evaluate whether an asset is under- or over-valued on the Security Market Line (SML) using systematic risk beta \\beta, risk-free rate R_f, expected market return E(R_m), and calculate Jensen\'s Alpha.',
    formulaDisplay: 'E(R_i) = R_f + \\beta_i \\cdot \\left(E(R_m) - R_f\\right), \\quad \\alpha = R_{\\text{actual}} - E(R_i)',
    variables: [
      { key: 'rf', label: 'Risk-Free Rate Rf (%)', value: 4.2, min: 0.5, max: 10, step: 0.1, unit: '%' },
      { key: 'rm', label: 'Expected Market Return Rm (%)', value: 10.5, min: 4, max: 20, step: 0.5, unit: '%' },
      { key: 'beta', label: 'Asset Beta (β)', value: 1.45, min: 0.2, max: 3.0, step: 0.05, unit: 'β' },
      { key: 'actualReturn', label: 'Realized Return (%)', value: 15.0, min: 0, max: 30, step: 0.5, unit: '%' },
    ],
    computeResult: (vars) => {
      const rf = vars.rf || 4.2;
      const rm = vars.rm || 10.5;
      const beta = vars.beta || 1.45;
      const actual = vars.actualReturn || 15.0;

      const er = rf + beta * (rm - rf);
      const alpha = actual - er;
      const marketPremium = rm - rf;

      const chartData = [];
      for (let b = 0; b <= 2.5; b += 0.25) {
        chartData.push({ x: Number(b.toFixed(2)), y: Number((rf + b * marketPremium).toFixed(2)), label: `β=${b.toFixed(2)}` });
      }

      return {
        primaryValue: `${er.toFixed(2)}%`,
        unit: 'Required Rate of Return E(R)',
        metrics: [
          { name: 'Jensen\'s Alpha (α)', value: `${alpha >= 0 ? '+' : ''}${alpha.toFixed(2)}% (${alpha >= 0 ? 'Outperforming SML' : 'Underperforming SML'})` },
          { name: 'Equity Risk Premium (Rm - Rf)', value: `${marketPremium.toFixed(2)}%` },
          { name: 'Risk Elasticity (β)', value: beta > 1 ? 'High Volatility / Aggressive' : 'Defensive / Low Volatility' },
          { name: 'Sharpe Benchmark Ratio', value: ((er - rf) / (beta * 15)).toFixed(2) },
        ],
        chartData,
      };
    },
    eli5: {
      title: 'The Fair Reward for Riding the Rollercoaster',
      analogy: 'Imagine saving money in a government piggy bank that is 100% safe (Risk-Free). If you decide to ride a wild stock market rollercoaster instead, how much extra candy should you demand for the scare?',
      simplePoints: [
        'Beta (β) measures how wildly your stock swings compared to the whole market. Beta = 1.0 moves in sync, Beta = 2.0 swings twice as hard.',
        'CAPM calculates the exact fair interest rate you deserve to get paid for taking on that rollercoaster swing.',
        'If a stock pays even MORE than what the formula demands, you scored positive Alpha (a rare bargain!)'
      ],
      kidExample: 'If a safe bank gives 4 candy bars and the market gives 10, a stock that is 1.5x as risky must promise at least 13 candy bars to be worth it.'
    },
    expert: {
      theoreticalFoundation: 'Derivation stems from Markowitz Mean-Variance portfolio optimization with a risk-free borrowing/lending tangent line forming the Capital Market Line (CML) and Security Market Line (SML).',
      formalEquations: [
        '\\mathbb{E}[R_i] = R_f + \\beta_i [\\mathbb{E}[R_m] - R_f]',
        '\\beta_i = \\frac{\\text{Cov}(R_i, R_m)}{\\text{Var}(R_m)} = \\rho_{i,m} \\frac{\\sigma_i}{\\sigma_m}',
        '\\alpha_i = R_i - [R_f + \\beta_i(R_m - R_f)]'
      ],
      derivationSteps: [
        'Step 1: Construct efficient frontier of risky assets in (\\sigma, \\mu) space.',
        'Step 2: Introduce risk-free rate R_f to find optimal Tangency Portfolio with maximal Sharpe ratio.',
        'Step 3: Compute marginal contribution of asset i to total portfolio variance: \\partial \\sigma_p / \\partial w_i.',
        'Step 4: In competitive equilibrium, all unsystematic (idiosyncratic) risk is diversified away, pricing expected return strictly on systematic covariance beta.'
      ],
      edgeCasesAndAssumptions: [
        'Assumes frictionless markets with zero transaction costs, no tax discrepancies, and infinite borrowing/lending at the identical risk-free rate Rf.',
        'Single-period horizon assumption: fails to capture dynamic multi-period consumption hedges (requires Merton ICAPM or Fama-French multi-factor extensions).'
      ],
      academicReference: 'Sharpe, W. F. (1964). Capital asset prices: A theory of market equilibrium under conditions of risk. The Journal of Finance, 19(3), 425-442.'
    },
    flowchart: {
      nodes: [
        { id: '1', label: 'Input Risk-Free Rate Rf & Market Rm', type: 'start', details: 'Look up 10-Yr US Treasury yield & S&P 500 benchmark' },
        { id: '2', label: 'Calculate Asset Covariance Beta (β)', type: 'calc', details: 'β = Cov(Ri, Rm) / Var(Rm)' },
        { id: '3', label: 'Evaluate SML: E(R) = Rf + β*(Rm - Rf)', type: 'calc', details: 'Compute baseline required equilibrium return' },
        { id: '4', label: 'Compare Actual Realized Return', type: 'decision', details: 'Check if actual return exceeds CAPM baseline' },
        { id: '5', label: 'Positive Jensen Alpha (α > 0)', type: 'result', details: 'Asset offers superior risk-adjusted return (Buy)' },
        { id: '6', label: 'Negative Alpha (α < 0)', type: 'result', details: 'Asset fails to adequately compensate for systematic risk' }
      ],
      edges: [
        { from: '1', to: '2', label: 'Market baseline' },
        { from: '2', to: '3', label: 'Risk coefficient' },
        { from: '3', to: '4', label: 'Compare with realized' },
        { from: '4', to: '5', label: 'Actual > E(R)' },
        { from: '4', to: '6', label: 'Actual < E(R)' }
      ]
    },
    codeSnippet: {
      language: 'python',
      code: `def capm_evaluate(rf, rm, beta, actual_return):
    expected_return = rf + beta * (rm - rf)
    alpha = actual_return - expected_return
    return {
        "expected_return": expected_return,
        "alpha": alpha,
        "verdict": "Overperforming (Buy)" if alpha > 0 else "Underperforming"
    }

print(capm_evaluate(0.042, 0.105, 1.45, 0.15))`
    }
  }
];
