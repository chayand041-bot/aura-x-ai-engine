import { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Terminal, 
  Video, 
  Cpu, 
  UserCheck, 
  FileText, 
  ArrowRight, 
  Sparkles, 
  Calculator,
  Command,
  X
} from 'lucide-react';
import { AppModule, SolverDomain } from '../types';
import { SOLVER_PROBLEMS } from '../data/solverProblems';
import { VIDEO_TEMPLATES } from '../data/videoTemplates';
import { INTERVIEW_PROFILES } from '../data/interviewProfiles';
import { playSound } from '../utils/sound';

interface OmnibarProps {
  isOpen: boolean;
  onClose: () => void;
  activeModule: AppModule;
  onSelectModule: (module: AppModule) => void;
  onSelectProblem?: (problemId: string) => void;
  onSelectVideoTemplate?: (templateId: string) => void;
  onSelectInterviewProfile?: (profileId: string) => void;
  onSelectDomain?: (domain: SolverDomain) => void;
}

export default function Omnibar({
  isOpen,
  onClose,
  activeModule,
  onSelectModule,
  onSelectProblem,
  onSelectVideoTemplate,
  onSelectInterviewProfile,
  onSelectDomain,
}: OmnibarProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle hotkeys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        playSound('warp');
        if (isOpen) onClose();
        else {
          // Open
          const evt = new CustomEvent('open-omnibar');
          window.dispatchEvent(evt);
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Compute search matches
  const q = query.toLowerCase().trim();

  const navigationItems = [
    {
      id: 'nav-solver',
      type: 'module',
      title: 'Science, Commerce & Tech Solver',
      subtitle: '3-tier explanations (ELI5, Senior Expert, Flowcharts) & simulations',
      module: 'solver' as AppModule,
      icon: Cpu,
      badge: 'Multi-Domain',
      color: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/40',
    },
    {
      id: 'nav-studio',
      type: 'module',
      title: 'Prompt-to-Video & Storyboard Canvas Studio',
      subtitle: 'Cinematic storyboard builder, camera angles, lighting moods & voiceover sync',
      module: 'studio' as AppModule,
      icon: Video,
      badge: 'Canvas Studio',
      color: 'text-amber-400 border-amber-500/30 bg-amber-950/40',
    },
    {
      id: 'nav-interview',
      type: 'module',
      title: 'Job Experience & AI Interview Simulator',
      subtitle: 'Real-time FAANG/Quant interview practice, live confidence & STAR scoring',
      module: 'interview' as AppModule,
      icon: UserCheck,
      badge: 'Live Copilot',
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40',
    },
    {
      id: 'nav-resume',
      type: 'module',
      title: 'Automated Resume Transformer & ATS Booster',
      subtitle: 'XYZ formula rewrite, impact quantification & keyword alignment',
      module: 'resume' as AppModule,
      icon: FileText,
      badge: 'ATS 99+',
      color: 'text-purple-400 border-purple-500/30 bg-purple-950/40',
    },
  ];

  const problemItems = SOLVER_PROBLEMS.map((p) => ({
    id: `prob-${p.id}`,
    type: 'problem',
    title: p.title,
    subtitle: `${p.category} • ${p.difficulty}`,
    rawItem: p,
    icon: Calculator,
    badge: p.domain.toUpperCase(),
    color: 'text-sky-400 border-sky-500/30 bg-sky-950/40',
  }));

  const videoItems = VIDEO_TEMPLATES.map((v) => ({
    id: `video-${v.id}`,
    type: 'video',
    title: v.name,
    subtitle: `${v.category} (${v.aspectRatio}) • ${v.scenes.length} Scenes`,
    rawItem: v,
    icon: Video,
    badge: 'STORYBOARD',
    color: 'text-amber-400 border-amber-500/30 bg-amber-950/40',
  }));

  const interviewItems = INTERVIEW_PROFILES.map((prof) => ({
    id: `interview-${prof.id}`,
    type: 'interview',
    title: `${prof.interviewerAvatar} ${prof.roleTitle}`,
    subtitle: `${prof.interviewerName} (${prof.interviewerTitle}) • ${prof.difficulty}`,
    rawItem: prof,
    icon: UserCheck,
    badge: 'INTERVIEW',
    color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40',
  }));

  const allItems = [...navigationItems, ...problemItems, ...videoItems, ...interviewItems];

  const filteredItems = q
    ? allItems.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q)
      )
    : allItems.slice(0, 8);

  const handleSelect = (item: (typeof allItems)[0]) => {
    playSound('click');
    if (item.type === 'module') {
      onSelectModule((item as typeof navigationItems[0]).module);
    } else if (item.type === 'problem' && onSelectProblem) {
      onSelectModule('solver');
      onSelectProblem((item as typeof problemItems[0]).rawItem.id);
    } else if (item.type === 'video' && onSelectVideoTemplate) {
      onSelectModule('studio');
      onSelectVideoTemplate((item as typeof videoItems[0]).rawItem.id);
    } else if (item.type === 'interview' && onSelectInterviewProfile) {
      onSelectModule('interview');
      onSelectInterviewProfile((item as typeof interviewItems[0]).rawItem.id);
    }
    onClose();
  };

  const handleKeyDownList = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 sm:px-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -20 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-cyan-500/30 bg-slate-900/95 shadow-2xl shadow-cyan-950/50 backdrop-blur-xl"
        >
          {/* Top Search Input */}
          <div className="flex items-center px-4 py-3.5 border-b border-slate-800/80 bg-slate-900/90">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mr-3 shrink-0">
              <Search className="w-4 h-4" />
            </div>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDownList}
              placeholder="Type a command, problem (DCF, Quantum, Dijkstra), video scene, or interview..."
              className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-base focus:outline-none font-medium"
            />
            <div className="flex items-center gap-1.5 ml-2">
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-xs font-mono text-slate-400 bg-slate-800 border border-slate-700 rounded">
                ESC
              </kbd>
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Filter Tags */}
          <div className="flex items-center gap-2 px-4 py-2 bg-slate-950/60 border-b border-slate-800/60 overflow-x-auto text-xs text-slate-400">
            <span className="text-slate-500 shrink-0 font-medium">Quick Jump:</span>
            <button
              onClick={() => {
                playSound('switch');
                setQuery('solver');
              }}
              className="px-2 py-0.5 rounded-full bg-slate-800/70 hover:bg-slate-800 text-cyan-300 border border-slate-700/60 transition-colors shrink-0"
            >
              🔬 Science & Tech
            </button>
            <button
              onClick={() => {
                playSound('switch');
                setQuery('finance');
              }}
              className="px-2 py-0.5 rounded-full bg-slate-800/70 hover:bg-slate-800 text-sky-300 border border-slate-700/60 transition-colors shrink-0"
            >
              📈 Commerce & DCF
            </button>
            <button
              onClick={() => {
                playSound('switch');
                setQuery('video');
              }}
              className="px-2 py-0.5 rounded-full bg-slate-800/70 hover:bg-slate-800 text-amber-300 border border-slate-700/60 transition-colors shrink-0"
            >
              🎬 Video Storyboards
            </button>
            <button
              onClick={() => {
                playSound('switch');
                setQuery('interview');
              }}
              className="px-2 py-0.5 rounded-full bg-slate-800/70 hover:bg-slate-800 text-emerald-300 border border-slate-700/60 transition-colors shrink-0"
            >
              🎯 Interview Copilot
            </button>
          </div>

          {/* Results List */}
          <div className="max-h-[380px] overflow-y-auto p-2 divide-y divide-slate-800/40">
            {filteredItems.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <p className="text-sm">No exact command matches found for "{query}"</p>
                <p className="text-xs text-slate-500 mt-1">
                  Try searching for 'DCF', 'Quantum', 'Arrhenius', 'Storyboards', 'FAANG', or 'Resume'
                </p>
              </div>
            ) : (
              filteredItems.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-950/60 via-slate-800 to-slate-800/80 border border-cyan-500/40 text-slate-100 shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/40 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-2 rounded-lg border shrink-0 ${item.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm truncate">{item.title}</span>
                          <span className="px-1.5 py-0.5 text-[10px] uppercase font-mono font-medium rounded bg-slate-800 text-slate-400 border border-slate-700/50">
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 truncate mt-0.5">{item.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4 shrink-0">
                      {isSelected && (
                        <span className="flex items-center text-xs text-cyan-400 font-medium">
                          Execute <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Bar */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/80 border-t border-slate-800/80 text-[11px] text-slate-500">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">↑↓</kbd> Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">↵</kbd> Select
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-cyan-400/80 font-mono">
              <Sparkles className="w-3 h-3 text-cyan-400" /> AURA-X Omnibar Engine
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
