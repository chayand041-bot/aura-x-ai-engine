import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Video, 
  Sparkles, 
  Play, 
  Pause, 
  Plus, 
  Trash2, 
  Copy, 
  Download, 
  Camera, 
  Sun, 
  Film, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Layers, 
  Clock, 
  Sliders, 
  Share2, 
  Wand2,
  Check,
  ChevronRight,
  Tv,
  Send,
  Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StoryboardScene } from '../types';
import { VIDEO_TEMPLATES, StoryboardTemplate } from '../data/videoTemplates';
import { playSound } from '../utils/sound';

interface StudioModuleProps {
  initialTemplateId?: string;
}

export default function StudioModule({ initialTemplateId }: StudioModuleProps) {
  const [activeTemplate, setActiveTemplate] = useState<StoryboardTemplate>(() => {
    return VIDEO_TEMPLATES.find((t) => t.id === initialTemplateId) || VIDEO_TEMPLATES[0];
  });

  const [scenes, setScenes] = useState<StoryboardScene[]>(activeTemplate.scenes);
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number>(0);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1' | '21:9'>(activeTemplate.aspectRatio);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackTime, setPlaybackTime] = useState<number>(0);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [exportedJson, setExportedJson] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const currentScene = scenes[selectedSceneIndex] || scenes[0];

  // Calculate total duration
  const totalDuration = scenes.reduce((acc, s) => acc + s.durationSec, 0);

  // Handle AI Storyboard Generation
  const handleGenerateAIStoryboard = async () => {
    if (!aiPrompt.trim() || isGeneratingAI) return;

    playSound('warp');
    setIsGeneratingAI(true);

    try {
      const res = await fetch('/api/gemini/storyboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          aspectRatio,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.data?.scenes && data.data.scenes.length > 0) {
        const generatedScenes: StoryboardScene[] = data.data.scenes.map((s: any, idx: number) => ({
          id: s.id || `ai-scene-${idx + 1}-${Date.now()}`,
          sceneNumber: idx + 1,
          title: s.title || `Scene ${idx + 1}: ${aiPrompt.slice(0, 25)}`,
          promptText: s.promptText || 'Cinematic wide shot with dynamic atmospheric lighting.',
          cameraAngle: s.cameraAngle || 'Ultra-Wide Establishing',
          lightingMood: s.lightingMood || 'Cyberpunk Neon Glow',
          lensType: s.lensType || '35mm Street Prime',
          durationSec: typeof s.durationSec === 'number' ? s.durationSec : 4.0,
          voiceoverScript: s.voiceoverScript || 'The sequence builds tension as lighting illuminates the frame.',
          motionIntensity: typeof s.motionIntensity === 'number' ? s.motionIntensity : 6,
          transitionType: s.transitionType || 'Cross-Dissolve',
          visualElements: Array.isArray(s.visualElements) ? s.visualElements : ['Volumetric rays'],
          canvasPreset: s.canvasPreset || 'cybercore',
        }));

        setScenes(generatedScenes);
        setSelectedSceneIndex(0);
        setIsPlaying(false);
        setPlaybackTime(0);
        playSound('success');
        confetti({
          particleCount: 65,
          spread: 60,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      console.debug('Error generating AI storyboard:', err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Switch template
  const handleSelectTemplate = (tpl: StoryboardTemplate) => {
    playSound('switch');
    setActiveTemplate(tpl);
    setScenes(tpl.scenes);
    setSelectedSceneIndex(0);
    setAspectRatio(tpl.aspectRatio);
    setIsPlaying(false);
    setPlaybackTime(0);
  };

  // Add new blank scene
  const handleAddScene = () => {
    playSound('click');
    const newScene: StoryboardScene = {
      id: `custom-scene-${Date.now()}`,
      sceneNumber: scenes.length + 1,
      title: `Scene ${scenes.length + 1}: Dynamic Sequence`,
      promptText: 'Cinematic wide shot with volumetric lighting and dynamic particle atmospheric depth.',
      cameraAngle: 'Ultra-Wide Establishing',
      lightingMood: 'Cyberpunk Neon Glow',
      lensType: '35mm Street Prime',
      durationSec: 4.0,
      voiceoverScript: 'As the sequence unfolds, the camera glides smoothly across the horizon.',
      motionIntensity: 5,
      transitionType: 'Cross-Dissolve',
      visualElements: ['Atmospheric haze', 'High contrast rim lighting'],
      canvasPreset: 'cybercore',
    };
    setScenes([...scenes, newScene]);
    setSelectedSceneIndex(scenes.length);
  };

  // Duplicate scene
  const handleDuplicateScene = (index: number) => {
    playSound('click');
    const target = scenes[index];
    const duplicated: StoryboardScene = {
      ...target,
      id: `scene-dup-${Date.now()}`,
      sceneNumber: scenes.length + 1,
      title: `${target.title} (Variation)`,
    };
    const updated = [...scenes];
    updated.splice(index + 1, 0, duplicated);
    // Renumber
    const renumbered = updated.map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    setScenes(renumbered);
    setSelectedSceneIndex(index + 1);
  };

  // Delete scene
  const handleDeleteScene = (index: number) => {
    if (scenes.length <= 1) return;
    playSound('click');
    const filtered = scenes.filter((_, idx) => idx !== index);
    const renumbered = filtered.map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    setScenes(renumbered);
    setSelectedSceneIndex(Math.max(0, index - 1));
  };

  // Update scene property
  const handleUpdateScene = <K extends keyof StoryboardScene>(key: K, value: StoryboardScene[K]) => {
    setScenes((prev) => {
      const copy = [...prev];
      if (copy[selectedSceneIndex]) {
        copy[selectedSceneIndex] = {
          ...copy[selectedSceneIndex],
          [key]: value,
        };
      }
      return copy;
    });
  };

  // Canvas Procedural Rendering Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame = 0;
    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;

      // Background Gradient based on Lighting Mood
      const mood = currentScene?.lightingMood || 'Cyberpunk Neon Glow';
      const grad = ctx.createLinearGradient(0, 0, w, h);

      if (mood.includes('Cyberpunk') || mood.includes('Bioluminescent')) {
        grad.addColorStop(0, '#030712');
        grad.addColorStop(0.5, '#082f49');
        grad.addColorStop(1, '#1e1b4b');
      } else if (mood.includes('Golden Hour')) {
        grad.addColorStop(0, '#1c1917');
        grad.addColorStop(0.5, '#451a03');
        grad.addColorStop(1, '#78350f');
      } else if (mood.includes('Studio')) {
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(0.5, '#1e293b');
        grad.addColorStop(1, '#334155');
      } else {
        grad.addColorStop(0, '#020617');
        grad.addColorStop(0.5, '#0f172a');
        grad.addColorStop(1, '#1e293b');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Draw Grid Lines (Perspective Floor)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 1;
      const horizon = h * 0.6;
      const numLines = 14;

      for (let i = 0; i <= numLines; i++) {
        const x = (w / numLines) * i;
        ctx.beginPath();
        ctx.moveTo(w / 2, horizon);
        ctx.lineTo(x, h);
        ctx.stroke();
      }

      // Horizontal ground lines
      for (let y = horizon; y < h; y += 18) {
        const offset = (frame * 0.8) % 18;
        const lineY = y + offset;
        if (lineY < h) {
          const alpha = ((lineY - horizon) / (h - horizon)) * 0.25;
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(0, lineY);
          ctx.lineTo(w, lineY);
          ctx.stroke();
        }
      }

      // Dynamic Particles & Bokeh
      const intensity = currentScene?.motionIntensity || 5;
      const particleCount = 28;
      for (let p = 0; p < particleCount; p++) {
        const speed = (p % 3 + 1) * (intensity * 0.2);
        const px = (p * 47 + frame * speed) % w;
        const py = (p * 31 + Math.sin(frame * 0.02 + p) * 30) % (h * 0.8);
        const radius = (p % 4 + 1.5);

        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fillStyle = (p % 2 === 0) ? 'rgba(56, 189, 248, 0.5)' : 'rgba(236, 72, 153, 0.4)';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#38bdf8';
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Central Subject Hologram Shape (Geometric Rotating Gyroscope)
      const cx = w / 2;
      const cy = h * 0.42;
      const rot = frame * 0.015 * (intensity * 0.3);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      ctx.strokeStyle = mood.includes('Golden') ? 'rgba(251, 191, 36, 0.7)' : 'rgba(34, 211, 238, 0.8)';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = mood.includes('Golden') ? '#fbbf24' : '#22d3ee';

      // Concentric rings
      ctx.beginPath();
      ctx.ellipse(0, 0, 75, 40, rot * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(0, 0, 45, 65, -rot * 0.7, 0, Math.PI * 2);
      ctx.stroke();

      // Center glowing core
      ctx.beginPath();
      ctx.arc(0, 0, 10 + Math.sin(frame * 0.1) * 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      ctx.restore();

      // Camera Viewfinder HUD Overlay
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 1.5;
      const cornerSize = 16;
      const pad = 24;

      // Top-Left Corner
      ctx.beginPath();
      ctx.moveTo(pad, pad + cornerSize);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + cornerSize, pad);
      ctx.stroke();

      // Top-Right Corner
      ctx.beginPath();
      ctx.moveTo(w - pad - cornerSize, pad);
      ctx.lineTo(w - pad, pad);
      ctx.lineTo(w - pad, pad + cornerSize);
      ctx.stroke();

      // Bottom-Left Corner
      ctx.beginPath();
      ctx.moveTo(pad, h - pad - cornerSize);
      ctx.lineTo(pad, h - pad);
      ctx.lineTo(pad + cornerSize, h - pad);
      ctx.stroke();

      // Bottom-Right Corner
      ctx.beginPath();
      ctx.moveTo(w - pad - cornerSize, h - pad);
      ctx.lineTo(w - pad, h - pad);
      ctx.lineTo(w - pad, h - pad - cornerSize);
      ctx.stroke();

      // Crosshair center
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy);
      ctx.lineTo(cx + 10, cy);
      ctx.moveTo(cx, cy - 10);
      ctx.lineTo(cx, cy + 10);
      ctx.stroke();

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [currentScene, aspectRatio]);

  // Video Playback Simulation Loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setPlaybackTime((prev) => {
          const next = prev + 0.25;
          if (next >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          // Calculate which scene we are on
          let elapsed = 0;
          for (let i = 0; i < scenes.length; i++) {
            elapsed += scenes[i].durationSec;
            if (next <= elapsed) {
              if (selectedSceneIndex !== i) {
                setSelectedSceneIndex(i);
                playSound('switch');
              }
              break;
            }
          }
          return next;
        });
      }, 250);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, scenes, selectedSceneIndex, totalDuration]);

  // Speech Synthesizer Voiceover Preview
  const handlePlayVoiceover = () => {
    playSound('voiceBeep');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentScene.voiceoverScript);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Generate Runway / Sora / Luma Ready Video Prompt
  const generateVideoPrompt = (scene: StoryboardScene) => {
    return `${scene.promptText} --camera ${scene.cameraAngle} --lighting ${scene.lightingMood} --lens ${scene.lensType} --motion ${scene.motionIntensity} --ar ${aspectRatio} --fps 60 --cinematic 4k HDR raw photorealistic photopass`;
  };

  const handleCopyPrompt = () => {
    playSound('click');
    const prompt = generateVideoPrompt(currentScene);
    navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  // Export Full Storyboard JSON
  const handleExportJSON = () => {
    playSound('success');
    const exportData = {
      project: activeTemplate.name,
      aspectRatio,
      totalDurationSec: totalDuration,
      scenesCount: scenes.length,
      scenes: scenes.map((s) => ({
        ...s,
        fullAIPrompt: generateVideoPrompt(s),
      })),
      exportedAt: new Date().toISOString(),
      engine: 'AURA-X Storyboard Studio V4.8',
    };
    const jsonStr = JSON.stringify(exportData, null, 2);
    setExportedJson(jsonStr);

    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AURA_X_Storyboard_${activeTemplate.id}.json`;
    a.click();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="bg-slate-900/80 p-5 sm:p-7 rounded-2xl border border-slate-800 backdrop-blur-md space-y-4 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
              <Video className="w-4 h-4" /> Prompt-to-Video & Storyboard Canvas Studio
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-100 mt-1">
              Cinematic Storyboard & Multimedia Director
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              Direct high-fidelity multi-scene storyboards with precise camera angles, volumetric lighting moods, synced voiceovers, and Runway/Sora/Luma prompt generation.
            </p>
          </div>

          {/* Template Quick Presets */}
          <div className="flex items-center gap-2 overflow-x-auto">
            {VIDEO_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => handleSelectTemplate(tpl)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                  activeTemplate.id === tpl.id
                    ? 'bg-amber-500/20 text-amber-200 border border-amber-500/50 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:bg-slate-800'
                }`}
              >
                {tpl.name.split(':')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* AI Storyboard Prompt Input */}
        <div className="pt-2 border-t border-slate-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label className="font-mono font-bold text-amber-300 uppercase flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>Direct Custom Storyboard with Gemini AI:</span>
            </label>
            <span className="text-[11px] font-mono text-slate-500">
              Multi-Scene Scene Sequencing
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && aiPrompt.trim()) {
                  handleGenerateAIStoryboard();
                }
              }}
              placeholder="e.g. A cybernetic ronin standing atop a neo-Tokyo skyscraper in the rain at sunset..."
              className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-amber-500/40 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-500/50 shadow-inner"
            />
            <button
              onClick={handleGenerateAIStoryboard}
              disabled={!aiPrompt.trim() || isGeneratingAI}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 shrink-0"
            >
              {isGeneratingAI ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  <span>Directing Storyboard...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 fill-slate-950" />
                  <span>Generate Storyboard</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Center: Live Generative Canvas Viewport (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Canvas Viewport Frame */}
          <div className="relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
            
            {/* Viewport Top Bar */}
            <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                </span>
                <span className="font-mono font-bold text-slate-200">LIVE REC HUD</span>
                <span className="text-slate-500">•</span>
                <span className="font-mono text-amber-400 font-semibold">
                  Scene {currentScene.sceneNumber} / {scenes.length}
                </span>
              </div>

              {/* Aspect Ratio Switcher */}
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
                {(['16:9', '9:16', '1:1', '21:9'] as const).map((ar) => (
                  <button
                    key={ar}
                    onClick={() => {
                      playSound('switch');
                      setAspectRatio(ar);
                    }}
                    className={`px-2 py-0.5 rounded transition-colors ${
                      aspectRatio === ar ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
            </div>

            {/* Generative Procedural HTML5 Canvas */}
            <div className={`relative flex items-center justify-center p-3 bg-black ${
              aspectRatio === '9:16' ? 'h-[440px]' : aspectRatio === '1:1' ? 'h-[380px]' : 'h-[340px]'
            }`}>
              <canvas
                ref={canvasRef}
                width={aspectRatio === '9:16' ? 270 : aspectRatio === '1:1' ? 360 : aspectRatio === '21:9' ? 560 : 480}
                height={aspectRatio === '9:16' ? 480 : aspectRatio === '1:1' ? 360 : aspectRatio === '21:9' ? 240 : 270}
                className="rounded-xl shadow-2xl border border-slate-800/80 max-h-full max-w-full object-contain"
              />

              {/* Viewfinder Overlaid Info Badges */}
              <div className="absolute top-6 left-6 text-[10px] font-mono text-cyan-300/90 bg-slate-950/80 px-2 py-1 rounded border border-cyan-500/30 backdrop-blur-sm">
                <span>FPS: 60 • 4K DCI HDR</span>
              </div>

              <div className="absolute top-6 right-6 text-[10px] font-mono text-amber-300/90 bg-slate-950/80 px-2 py-1 rounded border border-amber-500/30 backdrop-blur-sm">
                <span>LENS: {currentScene.lensType.split(' ')[0]}</span>
              </div>

              {/* Subtitle Teleprompter Banner */}
              <div className="absolute bottom-6 left-8 right-8 text-center">
                <div className="inline-block px-4 py-1.5 rounded-xl bg-black/80 border border-slate-700/80 backdrop-blur-md text-xs font-medium text-slate-100 shadow-lg">
                  "{currentScene.voiceoverScript}"
                </div>
              </div>
            </div>

            {/* Playback Scrubber & Controls */}
            <div className="p-4 bg-slate-950/90 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      playSound('click');
                      setIsPlaying(!isPlaying);
                    }}
                    className="flex items-center justify-center w-8 h-8 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition-transform active:scale-95"
                  >
                    {isPlaying ? <Pause className="w-4 h-4 fill-slate-950" /> : <Play className="w-4 h-4 fill-slate-950 ml-0.5" />}
                  </button>
                  <button
                    onClick={handlePlayVoiceover}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs"
                    title="Synthesize Voiceover Track"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Voiceover Preview</span>
                  </button>
                </div>

                <div className="font-mono text-xs text-slate-400">
                  <span className="text-amber-400 font-bold">{playbackTime.toFixed(1)}s</span> / {totalDuration.toFixed(1)}s Total
                </div>
              </div>

              {/* Timeline Scrubber Bar */}
              <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden cursor-pointer">
                <div
                  style={{ width: `${(playbackTime / Math.max(1, totalDuration)) * 100}%` }}
                  className="h-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-150"
                />
              </div>
            </div>

          </div>

          {/* AI Prompt Generator Export Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 backdrop-blur-md space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold text-slate-200 uppercase font-mono tracking-wider">
                  Runway Gen-3 / Sora Video Prompt
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyPrompt}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-colors"
                >
                  {copiedPrompt ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedPrompt ? 'Copied Prompt' : 'Copy Prompt'}</span>
                </button>
                <button
                  onClick={handleExportJSON}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-colors"
                >
                  <Download className="w-3 h-3" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs text-amber-200/90 leading-relaxed overflow-x-auto">
              {generateVideoPrompt(currentScene)}
            </div>
          </div>

        </div>

        {/* Right Column: Scene Director & Timeline Editor (5 Cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Active Scene Director Controls */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 backdrop-blur-md shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-sm text-slate-100">Director Camera Controls</h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDuplicateScene(selectedSceneIndex)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                  title="Duplicate Scene"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                {scenes.length > 1 && (
                  <button
                    onClick={() => handleDeleteScene(selectedSceneIndex)}
                    className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/40 text-xs"
                    title="Delete Scene"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Scene Title Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Scene Headline</label>
              <input
                type="text"
                value={currentScene.title}
                onChange={(e) => handleUpdateScene('title', e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Visual Prompt Description */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Visual Shot Description</label>
              <textarea
                rows={2}
                value={currentScene.promptText}
                onChange={(e) => handleUpdateScene('promptText', e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
              />
            </div>

            {/* Voiceover Script */}
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-slate-400 uppercase font-semibold">Synced Voiceover Script</label>
              <textarea
                rows={2}
                value={currentScene.voiceoverScript}
                onChange={(e) => handleUpdateScene('voiceoverScript', e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-200 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
              />
            </div>

            {/* Camera Angle & Lighting Dropdowns */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Camera className="w-3 h-3 text-cyan-400" /> Camera Angle
                </label>
                <select
                  value={currentScene.cameraAngle}
                  onChange={(e) => handleUpdateScene('cameraAngle', e.target.value as StoryboardScene['cameraAngle'])}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="Ultra-Wide Establishing">Ultra-Wide Establishing</option>
                  <option value="Dolly Zoom (Vertigo)">Dolly Zoom (Vertigo)</option>
                  <option value="Close-Up Emotional">Close-Up Emotional</option>
                  <option value="Drone 360 Orbit">Drone 360 Orbit</option>
                  <option value="Low-Angle Hero">Low-Angle Hero</option>
                  <option value="FPV Speed Dive">FPV Speed Dive</option>
                  <option value="Macro Lens Detail">Macro Lens Detail</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Sun className="w-3 h-3 text-amber-400" /> Lighting Mood
                </label>
                <select
                  value={currentScene.lightingMood}
                  onChange={(e) => handleUpdateScene('lightingMood', e.target.value as StoryboardScene['lightingMood'])}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="Cyberpunk Neon Glow">Cyberpunk Neon Glow</option>
                  <option value="Golden Hour Sun-Drenched">Golden Hour Sun-Drenched</option>
                  <option value="Cinematic Noir High-Contrast">Cinematic Noir High-Contrast</option>
                  <option value="Studio Clean Key Light">Studio Clean Key Light</option>
                  <option value="Bioluminescent Sci-Fi">Bioluminescent Sci-Fi</option>
                  <option value="Moody Atmospheric Mist">Moody Atmospheric Mist</option>
                </select>
              </div>
            </div>

            {/* Lens & Duration Controls */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase font-semibold flex items-center gap-1">
                  <Film className="w-3 h-3 text-purple-400" /> Lens Prime
                </label>
                <select
                  value={currentScene.lensType}
                  onChange={(e) => handleUpdateScene('lensType', e.target.value as StoryboardScene['lensType'])}
                  className="w-full px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="16mm Anamorphic">16mm Anamorphic</option>
                  <option value="35mm Street Prime">35mm Street Prime</option>
                  <option value="50mm Human Eye">50mm Human Eye</option>
                  <option value="85mm Cinematic Portrait">85mm Portrait</option>
                  <option value="100mm Telephoto Macro">100mm Macro</option>
                </select>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 uppercase font-semibold">
                  <span>Duration</span>
                  <span className="text-amber-300 font-bold">{currentScene.durationSec}s</span>
                </div>
                <input
                  type="range"
                  min={1.5}
                  max={10.0}
                  step={0.5}
                  value={currentScene.durationSec}
                  onChange={(e) => handleUpdateScene('durationSec', parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Multi-Scene Timeline Sequencer List */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 backdrop-blur-md space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                <h3 className="font-bold text-xs font-mono uppercase tracking-wider text-slate-200">
                  Scene Timeline Sequence ({scenes.length})
                </h3>
              </div>
              <button
                onClick={handleAddScene}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Scene
              </button>
            </div>

            {/* Timeline Cards */}
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {scenes.map((scene, idx) => {
                const isSelected = idx === selectedSceneIndex;
                return (
                  <div
                    key={scene.id}
                    onClick={() => {
                      playSound('click');
                      setSelectedSceneIndex(idx);
                    }}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-amber-950/40 border-amber-500/60 text-slate-100 shadow-md ring-1 ring-amber-500/30'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`flex items-center justify-center w-6 h-6 rounded-lg text-xs font-mono font-bold shrink-0 ${
                        isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <h4 className="font-semibold text-xs text-slate-200 truncate">{scene.title}</h4>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {scene.cameraAngle} • {scene.lightingMood.split(' ')[0]}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-mono text-amber-400">
                        {scene.durationSec}s
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-600" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
