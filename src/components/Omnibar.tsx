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
  X,
  Send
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
  onSolvePrompt?: (prompt: string) => void;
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
  onSolvePrompt,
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
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        playSound('warp');
        if (isOpen) {
          onClose();
        } else {
          // Open
          const event = new CustomEvent('open-omnibar');
          window.dispatchEvent(event);
        }
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const q = query.trim().toLowerCase();

  // Navigation Items
  const navigationItems = [
    {
      id: 'nav-solver',
      type: 'module',
      module: 'solver' as AppModule,
      title: 'Multi-Domain Knowledge & Science Solver',
      subtitle: 'Solve STEM, Quantum, Kinetics, DCF, and Algorithms with 3-tier deep cognitive models',
      icon: Cpu,
      badge: 'MODULE',
      color: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/40',
    },
    {
      id: 'nav-studio',
      type: 'module',
      module: 'studio' as AppModule,
      title: 'Prompt-to-Video & Storyboard Canvas Studio',
      subtitle: 'Direct cinematic multi-scene video storyboards with camera angles & lighting presets',
      icon: Video,
      badge: 'MODULE',
      color: 'text-amber-400 border-amber-500/30 bg-amber-950/40',
    },
    {
      id: 'nav-interview',
      type: 'module',
      module: 'interview' as AppModule,
      title: 'Job Experience & Technical Interview Simulator',
      subtitle: 'Practice with FAANG Architect, Quant, and YC Founder with real-time STAR scoring',
      icon: UserCheck,
      badge: 'MODULE',
      color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40',
    },
    {
      id: 'nav-resume',
      type: 'module',
      module: 'resume' as AppModule,
      title: 'Resume & ATS Impact Calibrator',
      subtitle: 'Transform weak bullet points into high-velocity Google XYZ formula metrics',
      icon: FileText,
      badge: 'MODULE',
      color: 'text-purple-400 border-purple-500/30 bg-purple-950/40',
    },
  ];

  // Problem items
  const problemItems = SOLVER_PROBLEMS.map((prob) => ({
    id: `prob-${prob.id}`,
    type: 'problem',
    rawItem: prob,
    title: prob.title,
    subtitle: `${prob.category} • ${prob.summary}`,
    icon: Calculator,
    badge: prob.domain.toUpperCase(),
    color: 'text-cyan-300 border-cyan-500/30 bg-cyan-950/40',
  }));

  // Video items
  const videoItems = VIDEO_TEMPLATES.map((tpl) => ({
    id: `tpl-${tpl.id}`,
    type: 'video',
    rawItem: tpl,
    title: tpl.name,
    subtitle: `${tpl.category} • ${tpl.tagline}`,
    icon: Video,
    badge: 'STORYBOARD',
    color: 'text-amber-400 border-amber-500/30 bg-amber-950/40',
  }));

  // Interview items
  const interviewItems = INTERVIEW_PROFILES.map((prof) => ({
    id: `prof-${prof.id}`,
    type: 'interview',
    rawItem: prof,
    title: `${prof.roleTitle} (${prof.companyArchetype})`,
    subtitle: `Interviewer: ${prof.interviewerName} (${prof.interviewerTitle})`,
    icon: UserCheck,
    badge: 'INTERVIEW',
    color: 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40',
  }));

  const allItems = [...navigationItems, ...problemItems, ...videoItems, ...interviewItems];

  const matchedItems = q
    ? allItems.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q)
      )
    : allItems.slice(0, 8);

  // Dynamic AI prompt action when typing
  const aiPromptItem = q ? [{
    id: 'ai-prompt-trigger',
    type: 'ai-prompt',
    title: `Solve "${query}" with Gemini AI`,
    subtitle: 'Send prompt directly to Gemini 3.7 Flash Engine for real-time 3-level solution generation',
    icon: Sparkles,
    badge: 'GEMINI AI',
    color: 'text-cyan-300 border-cyan-500/50 bg-cyan-950/80 ring-1 ring-cyan-500/40',
  }] : [];

  const filteredItems = [...aiPromptItem, ...matchedItems];

  const handleSelect = (item: (typeof filteredItems)[0]) => {
    playSound('click');
    if (item.type === 'ai-prompt') {
      onSelectModule('solver');
      if (onSolvePrompt) {
        onSolvePrompt(query);
      }
    } else if (item.type === 'module') {
      onSelectModule((item as typeof navigationItems[0]).module);
    } else if (item.type === 'problem' && onSelectProblem) {
      onSelectModule('solver');
      onSelectProblem((item as any).rawItem.id);
    } else if (item.type === 'video' && onSelectVideoTemplate) {
      onSelectModule('studio');
      onSelectVideoTemplate((item as any).rawItem.id);
    } else if (item.type === 'interview' && onSelectInterviewProfile) {
      onSelectModule('interview');
      onSelectInterviewProfile((item as any).rawItem.id);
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
      } else if (query.trim() && onSolvePrompt) {
        onSelectModule('solver');
        onSolvePrompt(query);
        onClose();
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
              placeholder="Search cards, switch modules, or type any prompt to solve with Gemini AI..."
              className="flex-1 bg-transparent text-sm sm:text-base text-slate-100 placeholder-slate-500 focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 mr-2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500 border border-slate-700/60 rounded px-2 py-0.5">
              <span>ESC</span>
            </div>
          </div>

          {/* List Items */}
          <div className="max-h-[420px] overflow-y-auto p-2.5 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700">
            {filteredItems.length === 0 ? (
              <div className="py-10 text-center text-slate-500 text-xs">
                No matching presets found. Type a prompt and press Enter to solve with Gemini AI!
              </div>
            ) : (
              filteredItems.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                const Icon = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-slate-800/90 text-slate-100 shadow-md ring-1 ring-cyan-500/40'
                        : 'bg-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-lg border shrink-0 ${item.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-xs sm:text-sm text-slate-200 truncate">{item.title}</h4>
                          <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase shrink-0 border ${
                            item.badge === 'GEMINI AI' ? 'bg-cyan-950 text-cyan-300 border-cyan-500' : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}>
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      {isSelected && (
                        <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400">
                          <span>SELECT</span>
                          <ArrowRight className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Footer Info */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-500 font-mono">
            <div className="flex items-center gap-3">
              <span>↑↓ to navigate</span>
              <span>•</span>
              <span>↵ to execute / solve</span>
            </div>
            <div className="flex items-center gap-1.5 text-cyan-400">
              <Sparkles className="w-3 h-3" />
              <span>Gemini AI Connected</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
