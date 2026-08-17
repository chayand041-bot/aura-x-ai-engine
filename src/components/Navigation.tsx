import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Cpu, 
  Video, 
  UserCheck, 
  FileText, 
  Volume2, 
  VolumeX, 
  Command, 
  Sparkles, 
  Zap, 
  Search,
  Layers
} from 'lucide-react';
import { AppModule } from '../types';
import { playSound, toggleAudio, isAudioEnabled } from '../utils/sound';

interface NavigationProps {
  activeModule: AppModule;
  onSelectModule: (module: AppModule) => void;
  onOpenOmnibar: () => void;
}

export default function Navigation({
  activeModule,
  onSelectModule,
  onOpenOmnibar,
}: NavigationProps) {
  const [audioOn, setAudioOn] = useState(isAudioEnabled());

  const handleAudioToggle = () => {
    const nextState = toggleAudio();
    setAudioOn(nextState);
    if (nextState) {
      playSound('success');
    }
  };

  const navTabs = [
    {
      id: 'solver' as AppModule,
      label: 'Multi-Domain Solver',
      shortLabel: 'Solver',
      badge: 'STEM & Commerce',
      icon: Cpu,
      color: 'text-cyan-400',
      activeGradient: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/40 text-cyan-200',
    },
    {
      id: 'studio' as AppModule,
      label: 'Video Canvas Studio',
      shortLabel: 'Video Studio',
      badge: 'Storyboard AI',
      icon: Video,
      color: 'text-amber-400',
      activeGradient: 'from-amber-500/20 to-orange-500/10 border-amber-500/40 text-amber-200',
    },
    {
      id: 'interview' as AppModule,
      label: 'AI Interview Simulator',
      shortLabel: 'Interview',
      badge: 'Live Copilot',
      icon: UserCheck,
      color: 'text-emerald-400',
      activeGradient: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/40 text-emerald-200',
    },
    {
      id: 'resume' as AppModule,
      label: 'Resume & ATS Transformer',
      shortLabel: 'Resume AI',
      badge: 'XYZ Impact',
      icon: FileText,
      color: 'text-purple-400',
      activeGradient: 'from-purple-500/20 to-pink-500/10 border-purple-500/40 text-purple-200',
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3 shrink-0">
            <div 
              onClick={() => {
                playSound('warp');
                onSelectModule('solver');
              }}
              className="group flex items-center gap-2.5 cursor-pointer select-none"
            >
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 via-slate-900 to-indigo-500/20 border border-cyan-500/40 shadow-lg shadow-cyan-500/10 group-hover:border-cyan-400 transition-all">
                <Sparkles className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-slate-100 to-indigo-300">
                    AURA<span className="text-cyan-400">-X</span>
                  </span>
                  <span className="hidden md:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                    V4.8 ENGINE
                  </span>
                </div>
                <p className="hidden sm:block text-[11px] text-slate-400 font-medium tracking-wide">
                  Universal AI Knowledge & Studio
                </p>
              </div>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeModule === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    playSound('switch');
                    onSelectModule(tab.id);
                  }}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? `bg-gradient-to-r ${tab.activeGradient} border shadow-sm`
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? tab.color : 'text-slate-500'}`} />
                  <span>{tab.label}</span>
                  {isActive && (
                    <span className="hidden xl:inline-block px-1.5 py-0.2 rounded text-[9px] font-mono uppercase bg-slate-800/80 text-slate-300 border border-slate-700">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Omnibar Shortcut Trigger */}
            <button
              onClick={() => {
                playSound('warp');
                onOpenOmnibar();
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-slate-100 border border-slate-800 hover:border-cyan-500/40 transition-all text-xs font-medium shadow-sm"
              title="Open Omnibar (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Omnibar</span>
              <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800 border border-slate-700 rounded">
                <Command className="w-2.5 h-2.5" />K
              </kbd>
            </button>

            {/* Audio SFX Toggle */}
            <button
              onClick={handleAudioToggle}
              className={`p-2 rounded-xl border transition-all text-xs ${
                audioOn
                  ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-400 hover:bg-cyan-900/50'
                  : 'bg-slate-900/80 border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
              title={audioOn ? 'Sound Effects Enabled' : 'Sound Muted'}
            >
              {audioOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Engine Status Pill */}
            <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-950/40 border border-emerald-500/30 text-[11px] font-mono text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>100% Standalone Client</span>
            </div>
          </div>

        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="lg:hidden flex items-center justify-between overflow-x-auto py-2 border-t border-slate-800/60 gap-1.5 scrollbar-none">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeModule === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  playSound('switch');
                  onSelectModule(tab.id);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                  isActive
                    ? `bg-gradient-to-r ${tab.activeGradient} border`
                    : 'text-slate-400 bg-slate-900/60 hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? tab.color : 'text-slate-500'}`} />
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
