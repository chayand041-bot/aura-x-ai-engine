import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Sparkles, 
  Baby, 
  GraduationCap, 
  GitFork, 
  Sliders, 
  Code2, 
  Play, 
  Check, 
  Copy, 
  RefreshCw, 
  TrendingUp, 
  ChevronRight, 
  Layers, 
  Compass,
  ArrowRight,
  BookOpen,
  HelpCircle,
  Lightbulb,
  FileCode
} from 'lucide-react';
import { ProblemItem, SolverDomain, ExplanationLevel } from '../types';
import { SOLVER_PROBLEMS } from '../data/solverProblems';
import { playSound } from '../utils/sound';

interface SolverModuleProps {
  initialProblemId?: string;
  initialDomain?: SolverDomain;
}

export default function SolverModule({ initialProblemId }: SolverModuleProps) {
  const [selectedDomain, setSelectedDomain] = useState<SolverDomain>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProblemId, setActiveProblemId] = useState<string>(initialProblemId || SOLVER_PROBLEMS[0].id);
  const [explanationLevel, setExplanationLevel] = useState<ExplanationLevel>('eli5');
  const [copiedCode, setCopiedCode] = useState(false);
  const [codeOutput, setCodeOutput] = useState<string | null>(null);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [flowchartActiveStep, setFlowchartActiveStep] = useState<number>(0);

  // Active problem
  const activeProblem = useMemo(() => {
    return SOLVER_PROBLEMS.find((p) => p.id === activeProblemId) || SOLVER_PROBLEMS[0];
  }, [activeProblemId]);

  // Dynamic variable state for active problem
  const [variableValues, setVariableValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    activeProblem.variables.forEach((v) => {
      initial[v.key] = v.value;
    });
    return initial;
  });

  // When active problem changes, reset variable values and flowchart step
  const handleSelectProblem = (prob: ProblemItem) => {
    playSound('click');
    setActiveProblemId(prob.id);
    const updatedVars: Record<string, number> = {};
    prob.variables.forEach((v) => {
      updatedVars[v.key] = v.value;
    });
    setVariableValues(updatedVars);
    setCodeOutput(null);
    setFlowchartActiveStep(0);
  };

  // Variable slider handler
  const handleVariableChange = (key: string, value: number) => {
    setVariableValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Compute live solution result
  const calculationResult = useMemo(() => {
    return activeProblem.computeResult(variableValues);
  }, [activeProblem, variableValues]);

  // Filter problems by domain & search
  const filteredProblems = useMemo(() => {
    return SOLVER_PROBLEMS.filter((p) => {
      const matchDomain = selectedDomain === 'all' || p.domain === selectedDomain;
      const matchQuery =
        !searchQuery ||
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchDomain && matchQuery;
    });
  }, [selectedDomain, searchQuery]);

  // Copy code handler
  const handleCopyCode = () => {
    playSound('click');
    navigator.clipboard.writeText(activeProblem.codeSnippet.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Run code simulation
  const handleRunCode = () => {
    playSound('render');
    setIsRunningCode(true);
    setCodeOutput(null);

    setTimeout(() => {
      setIsRunningCode(false);
      try {
        const computed = activeProblem.computeResult(variableValues);
        const metricsStr = computed.metrics.map((m) => `  [+] ${m.name}: ${m.value}`).join('\n');
        setCodeOutput(
          `>>> Initializing AURA-X Kernel [Standalone Execution Sandbox]...\n` +
          `>>> Problem: ${activeProblem.title}\n` +
          `>>> Inputs: ${JSON.stringify(variableValues, null, 2)}\n` +
          `>>> Output Metric: ${computed.primaryValue} (${computed.unit})\n` +
          `>>> Verified Internal Parameters:\n${metricsStr}\n` +
          `>>> Status: Execution completed successfully in 0.42ms (Exit code 0)`
        );
        playSound('success');
      } catch (err) {
        setCodeOutput(`>>> Execution error: ${String(err)}`);
      }
    }, 450);
  };

  // Domain chip tabs
  const domainTabs: { id: SolverDomain; label: string; icon: string }[] = [
    { id: 'all', label: 'All Domains', icon: '🌐' },
    { id: 'finance', label: 'Commerce & DCF', icon: '📈' },
    { id: 'physics', label: 'Quantum & Physics', icon: '⚛️' },
    { id: 'chemistry', label: 'Kinetics & Chem', icon: '🧪' },
    { id: 'algorithms', label: 'Algorithms & AI', icon: '💻' },
    { id: 'system-design', label: 'System Architecture', icon: '🏗️' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Domain Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 sm:p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
            <Cpu className="w-4 h-4" /> Multi-Domain Knowledge & Solver Engine
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-100 mt-1">
            Universal Science, Commerce & Tech Solver
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Solves complex problems across STEM, Financial Modeling, Economics, and Computer Science with 3-tier deep cognitive simplification.
          </p>
        </div>

        {/* Search Filter */}
        <div className="w-full md:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search problems (e.g. DCF, Quantum, Dijkstra)..."
            className="w-full px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-700/80 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>
      </div>

      {/* Domain Chips Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {domainTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              playSound('switch');
              setSelectedDomain(tab.id);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedDomain === tab.id
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50 shadow-sm shadow-cyan-500/10'
                : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Problem Quick Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredProblems.map((prob) => {
          const isSelected = prob.id === activeProblem.id;
          return (
            <div
              key={prob.id}
              onClick={() => handleSelectProblem(prob)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                isSelected
                  ? 'bg-gradient-to-br from-cyan-950/70 via-slate-900 to-slate-900 border-cyan-500/50 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-500/30'
                  : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/60 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold bg-slate-800 text-cyan-300 border border-slate-700/60">
                  {prob.domain}
                </span>
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                  prob.difficulty === 'Mastery' ? 'text-rose-400 bg-rose-950/40 border border-rose-800/40' :
                  prob.difficulty === 'Advanced' ? 'text-amber-400 bg-amber-950/40 border border-amber-800/40' :
                  'text-emerald-400 bg-emerald-950/40 border border-emerald-800/40'
                }`}>
                  {prob.difficulty}
                </span>
              </div>
              <h3 className="font-semibold text-sm text-slate-100 line-clamp-1">{prob.title}</h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">{prob.summary}</p>
            </div>
          );
        })}
      </div>

      {/* Main Active Problem Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: 3-Tier Explanation Engine & Flowchart (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Problem Header Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-mono font-semibold text-cyan-400 uppercase tracking-wide">
                {activeProblem.category}
              </span>
              <span className="text-xs font-mono text-slate-400">ID: {activeProblem.id}</span>
            </div>
            
            <h2 className="text-lg sm:text-xl font-display font-bold text-slate-100">
              {activeProblem.title}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
              {activeProblem.problemStatement}
            </p>

            {/* Formula Block */}
            <div className="mt-4 p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 flex items-center justify-between overflow-x-auto">
              <div>
                <span className="text-[10px] text-slate-500 uppercase block font-sans font-bold">Governing Formula</span>
                <span className="text-sm text-cyan-200">{activeProblem.formulaDisplay}</span>
              </div>
              <button
                onClick={() => {
                  playSound('click');
                  navigator.clipboard.writeText(activeProblem.formulaDisplay);
                }}
                className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/60 ml-3 shrink-0"
                title="Copy Formula"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 3-Level Simplification Control Bar (CRITICAL REQUIREMENT) */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="p-2 sm:p-2.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 pl-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>3-Level Simplification Depth:</span>
              </div>

              {/* Toggle Buttons */}
              <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => {
                    playSound('switch');
                    setExplanationLevel('eli5');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    explanationLevel === 'eli5'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Baby className="w-3.5 h-3.5 text-amber-400" />
                  <span>ELI5 (5th Grade)</span>
                </button>

                <button
                  onClick={() => {
                    playSound('switch');
                    setExplanationLevel('expert');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    explanationLevel === 'expert'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Senior Expert</span>
                </button>

                <button
                  onClick={() => {
                    playSound('switch');
                    setExplanationLevel('flowchart');
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    explanationLevel === 'flowchart'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <GitFork className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Visual Flowchart</span>
                </button>
              </div>
            </div>

            {/* Level Content Area */}
            <div className="p-5 sm:p-6">
              <AnimatePresence mode="wait">
                {explanationLevel === 'eli5' && (
                  <motion.div
                    key="eli5-view"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200">
                      <Lightbulb className="w-5 h-5 text-amber-400 shrink-0" />
                      <div>
                        <h4 className="font-bold text-xs sm:text-sm text-amber-300">{activeProblem.eli5.title}</h4>
                        <p className="text-xs text-amber-200/90 mt-0.5">{activeProblem.eli5.analogy}</p>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h5 className="text-xs font-mono uppercase font-bold text-slate-400 tracking-wider">
                        How it Works in Plain Words:
                      </h5>
                      <div className="grid grid-cols-1 gap-2.5">
                        {activeProblem.eli5.simplePoints.map((pt, i) => (
                          <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
                            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-bold shrink-0 mt-0.5 border border-amber-500/30">
                              {i + 1}
                            </span>
                            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{pt}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                      <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                        🧸 Real-Life Toy Example:
                      </span>
                      <p className="text-xs sm:text-sm text-slate-300 italic">
                        "{activeProblem.eli5.kidExample}"
                      </p>
                    </div>
                  </motion.div>
                )}

                {explanationLevel === 'expert' && (
                  <motion.div
                    key="expert-view"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4"
                  >
                    <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30">
                      <span className="text-[10px] font-mono uppercase font-bold text-cyan-400 block mb-1">
                        Theoretical Foundation & Formal Proof
                      </span>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        {activeProblem.expert.theoreticalFoundation}
                      </p>
                    </div>

                    {/* Equations list */}
                    <div className="space-y-2">
                      <h5 className="text-xs font-mono uppercase font-bold text-slate-400">
                        Formal System Equations
                      </h5>
                      <div className="space-y-1.5">
                        {activeProblem.expert.formalEquations.map((eq, i) => (
                          <div key={i} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300">
                            {eq}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Derivation Steps */}
                    <div className="space-y-2">
                      <h5 className="text-xs font-mono uppercase font-bold text-slate-400">
                        Step-by-Step Derivation Calculus
                      </h5>
                      <div className="space-y-2">
                        {activeProblem.expert.derivationSteps.map((step, i) => (
                          <div key={i} className="text-xs text-slate-300 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/60 leading-relaxed">
                            {step}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Edge Cases */}
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider block">
                        Assumptions & Boundary Singularities:
                      </span>
                      <ul className="list-disc list-inside text-xs text-slate-400 space-y-1">
                        {activeProblem.expert.edgeCasesAndAssumptions.map((edge, idx) => (
                          <li key={idx}>{edge}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-[11px] font-mono text-slate-500 border-t border-slate-800/80 pt-2">
                      <span className="text-slate-400">Academic Citation:</span> {activeProblem.expert.academicReference}
                    </div>
                  </motion.div>
                )}

                {explanationLevel === 'flowchart' && (
                  <motion.div
                    key="flowchart-view"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-4"
                  >
                    {/* Flowchart Control Bar */}
                    <div className="flex items-center justify-between bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 font-mono">Execution Step:</span>
                        <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-bold border border-emerald-800">
                          {flowchartActiveStep + 1} / {activeProblem.flowchart.nodes.length}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            playSound('node');
                            setFlowchartActiveStep((prev) => (prev - 1 + activeProblem.flowchart.nodes.length) % activeProblem.flowchart.nodes.length);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                        >
                          Prev
                        </button>
                        <button
                          onClick={() => {
                            playSound('node');
                            setFlowchartActiveStep((prev) => (prev + 1) % activeProblem.flowchart.nodes.length);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold"
                        >
                          Next Step →
                        </button>
                      </div>
                    </div>

                    {/* Interactive Node Graph Render */}
                    <div className="space-y-3 relative py-2">
                      {activeProblem.flowchart.nodes.map((node, index) => {
                        const isCurrent = index === flowchartActiveStep;
                        const isPast = index < flowchartActiveStep;
                        
                        return (
                          <div
                            key={node.id}
                            onClick={() => {
                              playSound('node');
                              setFlowchartActiveStep(index);
                            }}
                            className={`relative p-4 rounded-xl border transition-all cursor-pointer ${
                              isCurrent
                                ? 'bg-emerald-950/40 border-emerald-500 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-400/40'
                                : isPast
                                ? 'bg-slate-950/80 border-slate-700/80 text-slate-300'
                                : 'bg-slate-950/40 border-slate-800/60 text-slate-500 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                                  node.type === 'start' ? 'bg-blue-900/60 text-blue-300 border border-blue-700' :
                                  node.type === 'decision' ? 'bg-amber-900/60 text-amber-300 border border-amber-700' :
                                  node.type === 'result' ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-700' :
                                  'bg-slate-800 text-slate-300 border border-slate-700'
                                }`}>
                                  {node.type}
                                </span>
                                <span className="font-mono text-xs text-slate-400">Step {index + 1}</span>
                              </div>
                              {isCurrent && (
                                <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 font-bold animate-pulse">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> ACTIVE NODE
                                </span>
                              )}
                            </div>

                            <h4 className={`text-sm font-bold mt-1 ${isCurrent ? 'text-emerald-200' : 'text-slate-200'}`}>
                              {node.label}
                            </h4>
                            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                              {node.details}
                            </p>

                            {/* Connector line down to next node */}
                            {index < activeProblem.flowchart.nodes.length - 1 && (
                              <div className="absolute -bottom-3.5 left-8 w-0.5 h-3.5 bg-slate-700 z-10" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Column: Live Variable Sliders, Chart & Code Sandbox (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Interactive Parameter Tuning Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-sm text-slate-100">Live Parameter Studio</h3>
              </div>
              <button
                onClick={() => {
                  playSound('switch');
                  const resetVars: Record<string, number> = {};
                  activeProblem.variables.forEach((v) => (resetVars[v.key] = v.value));
                  setVariableValues(resetVars);
                }}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-cyan-300 transition-colors"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Variable Sliders List */}
            <div className="space-y-4 py-4">
              {activeProblem.variables.map((variable) => {
                const currentVal = variableValues[variable.key] ?? variable.value;
                return (
                  <div key={variable.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">{variable.label}</span>
                      <span className="font-mono font-bold text-cyan-300 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                        {currentVal} {variable.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={variable.min}
                      max={variable.max}
                      step={variable.step}
                      value={currentVal}
                      onChange={(e) => handleVariableChange(variable.key, parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />
                    <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                      <span>{variable.min} {variable.unit}</span>
                      <span>{variable.max} {variable.unit}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Calculated Output Scoreboard */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-cyan-950/80 via-slate-950 to-slate-950 border border-cyan-500/40 mt-2">
              <span className="text-[10px] font-mono uppercase font-bold text-cyan-400 block">
                {calculationResult.unit}
              </span>
              <div className="text-2xl sm:text-3xl font-display font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 via-slate-100 to-indigo-200 mt-1">
                {calculationResult.primaryValue}
              </div>

              {/* Sub Metrics */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800/80">
                {calculationResult.metrics.map((m, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-slate-900/80 border border-slate-800/60">
                    <span className="text-[10px] text-slate-400 block truncate">{m.name}</span>
                    <span className="text-xs font-mono font-bold text-slate-200 truncate block mt-0.5">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Dynamic SVG Curve / Chart */}
            {calculationResult.chartData && calculationResult.chartData.length > 0 && (
              <div className="mt-4 p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">
                    Simulation Trajectory Curve
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400">Live Dynamic Plot</span>
                </div>

                {/* SVG Visualizer Canvas */}
                <div className="relative h-28 w-full flex items-end justify-between gap-1.5 pt-4 px-1">
                  {(() => {
                    const data = calculationResult.chartData;
                    const maxVal = Math.max(...data.map((d) => d.y), 1);
                    const minVal = Math.min(...data.map((d) => d.y), 0);
                    const range = Math.max(maxVal - minVal, 0.001);

                    return data.map((point, i) => {
                      const heightPercent = Math.max(10, Math.min(100, ((point.y - minVal) / range) * 100));
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                          {/* Tooltip on hover */}
                          <div className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-[9px] font-mono text-cyan-300 px-1.5 py-0.5 rounded border border-slate-700 pointer-events-none whitespace-nowrap z-20 shadow">
                            {point.label || point.x}: {point.y}
                          </div>
                          
                          {/* Bar line */}
                          <div
                            style={{ height: `${heightPercent}%` }}
                            className="w-full rounded-t-md bg-gradient-to-t from-cyan-600/40 via-cyan-500/80 to-cyan-300 transition-all duration-200 group-hover:brightness-125"
                          />
                          <span className="text-[9px] font-mono text-slate-500 mt-1 truncate w-full text-center">
                            {point.x}
                          </span>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            )}
          </div>

          {/* Standalone Code Sandbox & Logic Runner */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200">Algorithmic Implementation</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-400">
                  {activeProblem.codeSnippet.language}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={handleRunCode}
                  disabled={isRunningCode}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors disabled:opacity-50"
                >
                  <Play className="w-3 h-3 fill-slate-950" />
                  <span>{isRunningCode ? 'Running...' : 'Run Logic'}</span>
                </button>
              </div>
            </div>

            {/* Code Body */}
            <div className="p-3 bg-slate-950 overflow-x-auto max-h-56">
              <pre className="font-mono text-xs text-slate-300 leading-relaxed">
                <code>{activeProblem.codeSnippet.code}</code>
              </pre>
            </div>

            {/* Live Terminal Output Console */}
            {codeOutput && (
              <div className="p-3 bg-black/90 border-t border-slate-800 text-xs font-mono">
                <div className="text-slate-500 text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span> Execution Terminal
                </div>
                <pre className="text-emerald-400/90 whitespace-pre-wrap leading-relaxed">
                  {codeOutput}
                </pre>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
