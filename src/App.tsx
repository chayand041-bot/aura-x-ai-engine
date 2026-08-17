import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppModule, SolverDomain } from './types';
import Navigation from './components/Navigation';
import Omnibar from './components/Omnibar';
import SolverModule from './components/SolverModule';
import StudioModule from './components/StudioModule';
import InterviewModule from './components/InterviewModule';
import ResumeModule from './components/ResumeModule';
import { playSound } from './utils/sound';

export default function App() {
  const [activeModule, setActiveModule] = useState<AppModule>('solver');
  const [isOmnibarOpen, setIsOmnibarOpen] = useState<boolean>(false);
  const [selectedProblemId, setSelectedProblemId] = useState<string | undefined>();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>();
  const [selectedProfileId, setSelectedProfileId] = useState<string | undefined>();
  const [selectedDomain, setSelectedDomain] = useState<SolverDomain>('all');
  const [customPrompt, setCustomPrompt] = useState<string | undefined>();

  // Listen for custom omnibar open events
  useEffect(() => {
    const handleOpenOmnibar = () => setIsOmnibarOpen(true);
    window.addEventListener('open-omnibar', handleOpenOmnibar);
    return () => window.removeEventListener('open-omnibar', handleOpenOmnibar);
  }, []);

  const handleSelectModule = (mod: AppModule) => {
    setActiveModule(mod);
  };

  const handleSelectProblem = (probId: string) => {
    setSelectedProblemId(probId);
    setActiveModule('solver');
  };

  const handleSolvePrompt = (promptText: string) => {
    setCustomPrompt(promptText);
    setActiveModule('solver');
  };

  const handleSelectVideoTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    setActiveModule('studio');
  };

  const handleSelectInterviewProfile = (profId: string) => {
    setSelectedProfileId(profId);
    setActiveModule('interview');
  };

  const handleSelectDomain = (dom: SolverDomain) => {
    setSelectedDomain(dom);
    setActiveModule('solver');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Unified Command Palette / Omnibar */}
      <Omnibar
        isOpen={isOmnibarOpen}
        onClose={() => setIsOmnibarOpen(false)}
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        onSelectProblem={handleSelectProblem}
        onSelectVideoTemplate={handleSelectVideoTemplate}
        onSelectInterviewProfile={handleSelectInterviewProfile}
        onSelectDomain={handleSelectDomain}
        onSolvePrompt={handleSolvePrompt}
      />

      {/* Global Navigation Header */}
      <Navigation
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        onOpenOmnibar={() => setIsOmnibarOpen(true)}
      />

      {/* Main Module Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-12">
        <AnimatePresence mode="wait">
          {activeModule === 'solver' && (
            <motion.div
              key={`solver-module-${customPrompt || selectedProblemId || 'default'}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <SolverModule
                initialProblemId={selectedProblemId}
                initialDomain={selectedDomain}
                initialCustomPrompt={customPrompt}
              />
            </motion.div>
          )}

          {activeModule === 'studio' && (
            <motion.div
              key="studio-module"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <StudioModule
                initialTemplateId={selectedTemplateId}
              />
            </motion.div>
          )}

          {activeModule === 'interview' && (
            <motion.div
              key="interview-module"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <InterviewModule
                initialProfileId={selectedProfileId}
              />
            </motion.div>
          )}

          {activeModule === 'resume' && (
            <motion.div
              key="resume-module"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <ResumeModule />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Status Bar */}
      <footer className="border-t border-slate-900 bg-slate-950/80 backdrop-blur-md py-4 px-4 sm:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="font-mono text-slate-400">AURA-X Engine v4.8</span>
            <span>•</span>
            <span>Zero Unresolved Sockets • 100% Robust Standalone Client</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span className="font-mono text-[11px]">
              Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">⌘K</kbd> for Omnibar
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
