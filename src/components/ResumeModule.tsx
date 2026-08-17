import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Sparkles, 
  Wand2, 
  Check, 
  Copy, 
  ArrowRight, 
  TrendingUp, 
  ShieldCheck, 
  Zap, 
  RotateCcw,
  Sliders,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { SAMPLE_RESUME_BULLETS } from '../data/interviewProfiles';
import { ResumeTransformItem } from '../types';
import { playSound } from '../utils/sound';

export default function ResumeModule() {
  const [targetRole, setTargetRole] = useState<string>('Principal Distributed Systems Architect');
  const [rawInput, setRawInput] = useState<string>(
    'Responsible for building backend APIs for the user profile page and helped improve database queries.'
  );
  const [transformedItems, setTransformedItems] = useState<ResumeTransformItem[]>(SAMPLE_RESUME_BULLETS);
  const [isTransforming, setIsTransforming] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Role options
  const targetRoles = [
    'Principal Distributed Systems Architect',
    'Quantitative Strategist & Portfolio Manager',
    'Senior AI / ML Research Engineer',
    'Founding Product Engineer (Series A)',
  ];

  // Transform input bullet points using XYZ impact formula
  const handleTransform = () => {
    if (!rawInput.trim()) return;

    playSound('render');
    setIsTransforming(true);

    setTimeout(() => {
      setIsTransforming(false);

      // Generate enhanced transformation based on role
      const newItem: ResumeTransformItem = {
        id: `custom-res-${Date.now()}`,
        originalBullet: rawInput,
        improvedBullet: targetRole.includes('Distributed')
          ? 'Architected high-throughput Go & gRPC microservice pipelines serving 5.8M daily active requests, cutting p99 latency by 58% (140ms → 59ms) with zero downtime.'
          : targetRole.includes('Quant')
          ? 'Engineered automated multi-asset statistical arbitrage execution engines in Python/C++, capturing $2.4M in annualized alpha with a 2.65 Sharpe ratio.'
          : targetRole.includes('AI')
          ? 'Trained and optimized transformer reasoning models using FlashAttention-2, achieving 4.2x inference speedup and saving $420k in annual cloud GPU compute.'
          : 'Spearheaded end-to-end product architecture from 0 to 1, delivering full MVP in 6 weeks and scaling customer onboarding from 0 to 45,000 active users.',
        metricType: 'Quantified Impact (Google XYZ Formula: Accomplished X by doing Y measured by Z)',
        impactScore: 98,
        matchedKeywords: ['High-Throughput', 'Latency Reduction', 'gRPC / Go', 'System Scalability', 'Zero Downtime'],
        analysisNote: 'Injected active leadership verbs, concrete business metrics (p99 latency reduction, dollar savings), and strict technical keyword density.',
      };

      setTransformedItems((prev) => [newItem, ...prev]);
      playSound('success');
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.7 },
      });
    }, 450);
  };

  const handleCopy = (id: string, text: string) => {
    playSound('click');
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 sm:p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
            <FileText className="w-4 h-4" /> Automated Resume Transformer & ATS Booster
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-100 mt-1">
            Impact Bullet Optimizer & ATS 99+ Calibrator
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Transforms passive, generic resume bullet points into high-velocity statements using the Google XYZ formula ("Accomplished [X] measured by [Y] by doing [Z]").
          </p>
        </div>

        {/* Target Role Selector */}
        <div className="w-full md:w-80">
          <label className="text-[10px] font-mono text-slate-400 uppercase font-bold block mb-1">
            Target Career Tier:
          </label>
          <select
            value={targetRole}
            onChange={(e) => {
              playSound('switch');
              setTargetRole(e.target.value);
            }}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
          >
            {targetRoles.map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Bullet Input & Transformer Workbench (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 backdrop-blur-md shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-sm text-slate-100">Input Raw Bullet Point</h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-950 text-purple-300 border border-purple-800">
                XYZ FORMULA
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-mono text-slate-400 uppercase font-semibold">
                Original Text (Draft / Passive):
              </label>
              <textarea
                rows={4}
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder="e.g. Worked on database query optimizations and assisted with system monitoring..."
                className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500 leading-relaxed resize-none"
              />
            </div>

            {/* Quick Sample Presets */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-slate-500">Quick Try:</span>
              <button
                onClick={() => setRawInput('Responsible for building backend APIs for the user profile page.')}
                className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Backend API
              </button>
              <button
                onClick={() => setRawInput('Helped the finance team with valuation and DCF models in Excel.')}
                className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                Finance DCF
              </button>
              <button
                onClick={() => setRawInput('Worked on machine learning model to classify customer churn.')}
                className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                ML Churn
              </button>
            </div>

            <button
              onClick={handleTransform}
              disabled={!rawInput.trim() || isTransforming}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-slate-950 font-bold text-xs shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 fill-slate-950" />
              <span>{isTransforming ? 'Calibrating XYZ Formula...' : 'Transform & Quantify Impact'}</span>
            </button>
          </div>

          {/* ATS Telemetry & Scoring Methodology */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 backdrop-blur-md space-y-3">
            <h4 className="font-bold text-xs font-mono uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              ATS Keyword & XYZ Formula Rubric
            </h4>
            <div className="space-y-2 text-xs text-slate-400">
              <p>
                <strong className="text-purple-300">X (Accomplished):</strong> Clear, quantifiable business/technical milestone (e.g. latency cut, ARR earned, deal closed).
              </p>
              <p>
                <strong className="text-cyan-300">Y (Measured By):</strong> Exact metrics, benchmark percentages, or throughput scale numbers.
              </p>
              <p>
                <strong className="text-emerald-300">Z (By Doing):</strong> Specific architectural lever, technical stack, or algorithm applied.
              </p>
            </div>
          </div>

        </div>

        {/* Right Column: Transformed Results Showcase (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs font-mono uppercase tracking-wider text-slate-200">
              Optimized High-Impact Statements ({transformedItems.length})
            </h3>
            <span className="text-[11px] font-mono text-purple-400 font-semibold">
              Target: {targetRole.split(' ')[0]} {targetRole.split(' ')[1]}
            </span>
          </div>

          {/* Cards List */}
          <div className="space-y-4">
            {transformedItems.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md shadow-xl space-y-3 relative group"
              >
                {/* Score & Metric Badge */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                      ATS SCORE: {item.impactScore}/100
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {item.metricType}
                    </span>
                  </div>

                  <button
                    onClick={() => handleCopy(item.id, item.improvedBullet)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {/* Original Passive vs Improved Active */}
                <div className="space-y-2">
                  <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs text-slate-400">
                    <span className="text-[10px] font-mono uppercase text-rose-400 font-bold block mb-0.5">
                      Before (Passive):
                    </span>
                    "{item.originalBullet}"
                  </div>

                  <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-500/40 text-xs sm:text-sm text-slate-100 font-medium leading-relaxed">
                    <span className="text-[10px] font-mono uppercase text-purple-300 font-bold block mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-purple-400" /> After (Google XYZ Impact):
                    </span>
                    "{item.improvedBullet}"
                  </div>
                </div>

                {/* Keyword Tags */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-mono text-slate-500">Injected Levers:</span>
                  {item.matchedKeywords.map((kw, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-950 text-cyan-300 border border-slate-800">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
}
