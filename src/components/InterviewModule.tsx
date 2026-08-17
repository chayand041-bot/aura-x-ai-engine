import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserCheck, 
  Mic, 
  MicOff, 
  Volume2, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  Send, 
  RefreshCw, 
  ArrowRight, 
  HelpCircle, 
  Layers, 
  Compass, 
  Check,
  Zap,
  Target,
  MessageSquareQuote,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { InterviewProfile, InterviewQuestion } from '../types';
import { INTERVIEW_PROFILES } from '../data/interviewProfiles';
import { playSound } from '../utils/sound';

interface InterviewModuleProps {
  initialProfileId?: string;
}

export default function InterviewModule({ initialProfileId }: InterviewModuleProps) {
  const [activeProfile, setActiveProfile] = useState<InterviewProfile>(() => {
    return INTERVIEW_PROFILES.find((p) => p.id === initialProfileId) || INTERVIEW_PROFILES[0];
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<{
    accuracyScore: number;
    confidenceScore: number;
    starMet: { situation: boolean; task: boolean; action: boolean; result: boolean };
    matchedKeywords: string[];
    missingKeywords: string[];
    fillerWordsCount: number;
    feedback: string;
    passed: boolean;
  } | null>(null);

  const [questionHistory, setQuestionHistory] = useState<
    {
      question: string;
      answer: string;
      score: number;
      passed: boolean;
    }[]
  >([]);

  const recognitionRef = useRef<any>(null);

  const currentQuestion: InterviewQuestion =
    activeProfile.questions[currentQuestionIndex] || activeProfile.questions[0];

  // Switch role profile
  const handleSelectProfile = (profile: InterviewProfile) => {
    playSound('switch');
    setActiveProfile(profile);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setEvaluationResult(null);
    setQuestionHistory([]);
  };

  // Speak question aloud using browser speech synthesis
  const handleSpeakQuestion = () => {
    playSound('voiceBeep');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentQuestion.question);
      utterance.rate = 1.0;
      utterance.pitch = activeProfile.voicePitch || 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Toggle Microphone Speech-to-Text
  const handleToggleRecord = () => {
    if (isRecording) {
      // Stop recording
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      playSound('click');
      return;
    }

    // Start speech recognition
    playSound('warp');
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          setUserAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
        };

        recognition.onerror = (err: any) => {
          console.debug('Speech recognition error:', err);
          setIsRecording(false);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognition.start();
        recognitionRef.current = recognition;
        setIsRecording(true);
      } catch (err) {
        console.debug('Failed to init speech recognition:', err);
        setIsRecording(false);
      }
    } else {
      // Graceful fallback for non-supported browsers
      alert('Speech Recognition is not supported in this browser. Please type your response directly in the answer box.');
    }
  };

  // Evaluate user response against STAR method and rubric via Gemini AI
  const handleEvaluateAnswer = async () => {
    if (!userAnswer.trim() || isEvaluating) return;

    playSound('render');
    setIsEvaluating(true);

    try {
      const res = await fetch('/api/gemini/interview-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: `${activeProfile.roleTitle} (${activeProfile.companyArchetype})`,
          question: currentQuestion.question,
          answer: userAnswer,
          idealKeywords: currentQuestion.idealKeywords,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success && data.data) {
        const evalData = data.data;
        const accuracyScore = typeof evalData.accuracyScore === 'number' ? evalData.accuracyScore : 88;
        const confidenceScore = typeof evalData.confidenceScore === 'number' ? evalData.confidenceScore : 90;
        const passed = Boolean(evalData.passed);

        if (passed) {
          playSound('success');
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } else {
          playSound('node');
        }

        setEvaluationResult({
          accuracyScore,
          confidenceScore,
          starMet: evalData.starMet || { situation: true, task: true, action: true, result: true },
          matchedKeywords: Array.isArray(evalData.matchedKeywords) ? evalData.matchedKeywords : currentQuestion.idealKeywords.slice(0, 3),
          missingKeywords: Array.isArray(evalData.missingKeywords) ? evalData.missingKeywords : [],
          fillerWordsCount: typeof evalData.fillerWordsCount === 'number' ? evalData.fillerWordsCount : 0,
          feedback: evalData.feedback || 'Candidate demonstrated strong technical grasp and concise architectural execution.',
          passed,
        });

        // Record to history
        setQuestionHistory((prev) => [
          ...prev,
          {
            question: currentQuestion.question,
            answer: userAnswer,
            score: accuracyScore,
            passed,
          },
        ]);
        return;
      }
    } catch (e) {
      console.debug('Falling back to local heuristic evaluator:', e);
    } finally {
      setIsEvaluating(false);
    }

    // Heuristic fallback
    const textLower = userAnswer.toLowerCase();

    // Detect STAR components
    const starMet = {
      situation:
        textLower.includes('when') ||
        textLower.includes('at') ||
        textLower.includes('during') ||
        textLower.includes('in my previous') ||
        textLower.includes('faced') ||
        textLower.includes('scenario') ||
        textLower.includes('architecture'),
      task:
        textLower.includes('goal') ||
        textLower.includes('needed') ||
        textLower.includes('had to') ||
        textLower.includes('objective') ||
        textLower.includes('requirement') ||
        textLower.includes('task'),
      action:
        textLower.includes('i ') ||
        textLower.includes('we implemented') ||
        textLower.includes('architected') ||
        textLower.includes('designed') ||
        textLower.includes('developed') ||
        textLower.includes('deployed') ||
        textLower.includes('utilized') ||
        textLower.includes('applied'),
      result:
        textLower.includes('reduced') ||
        textLower.includes('increased') ||
        textLower.includes('achieved') ||
        textLower.includes('improved') ||
        textLower.includes('%') ||
        textLower.includes('ms') ||
        textLower.includes('result') ||
        textLower.includes('sla') ||
        textLower.includes('success'),
    };

    // Match keywords
    const matched = currentQuestion.idealKeywords.filter((kw) =>
      textLower.includes(kw.toLowerCase())
    );
    const missing = currentQuestion.idealKeywords.filter(
      (kw) => !textLower.includes(kw.toLowerCase())
    );

    // Count filler words
    const fillerWords = ['um', 'uh', 'like', 'basically', 'you know', 'sort of', 'actually', 'literally'];
    let fillerCount = 0;
    fillerWords.forEach((fw) => {
      const regex = new RegExp(`\\b${fw}\\b`, 'gi');
      const matches = textLower.match(regex);
      if (matches) fillerCount += matches.length;
    });

    // Compute scores
    const starScoreCount = Object.values(starMet).filter(Boolean).length;
    const keywordRatio = matched.length / Math.max(1, currentQuestion.idealKeywords.length);
    const lengthBonus = Math.min(1, userAnswer.split(' ').length / 45);

    const rawAccuracy = Math.round(keywordRatio * 55 + starScoreCount * 10 + lengthBonus * 15);
    const accuracyScore = Math.min(98, Math.max(45, rawAccuracy));

    const fillerPenalty = Math.min(25, fillerCount * 4);
    const confidenceScore = Math.max(50, Math.min(99, Math.round(85 + lengthBonus * 10 - fillerPenalty)));

    const passed = accuracyScore >= 75 && starScoreCount >= 3;

    let feedback = '';
    if (passed) {
      feedback = `Outstanding performance! Your answer demonstrated deep mastery with strong architectural keyword precision (${matched.join(', ')}). Your STAR framing clearly articulated the action-to-impact pipeline.`;
      playSound('success');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } else {
      feedback = `Solid effort. To achieve an elite FAANG/Tier 1 rating, incorporate missing architectural levers: ${missing.slice(0, 3).join(', ')}. Ensure you explicitly quantify the final business/technical impact (e.g. latency, throughput, or revenue metrics).`;
      playSound('node');
    }

    setEvaluationResult({
      accuracyScore,
      confidenceScore,
      starMet,
      matchedKeywords: matched,
      missingKeywords: missing,
      fillerWordsCount: fillerCount,
      feedback,
      passed,
    });

    // Record to history
    setQuestionHistory((prev) => [
      ...prev,
      {
        question: currentQuestion.question,
        answer: userAnswer,
        score: accuracyScore,
        passed,
      },
    ]);
  };

  // Next Question
  const handleNextQuestion = () => {
    playSound('switch');
    setUserAnswer('');
    setEvaluationResult(null);
    if (currentQuestionIndex < activeProfile.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      // Completed all questions
      setCurrentQuestionIndex(0);
    }
  };

  // Insert sample model response for testing
  const handleInsertSample = () => {
    playSound('click');
    setUserAnswer(currentQuestion.sampleModelAnswer);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-4 sm:p-6 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
            <UserCheck className="w-4 h-4" /> Real-Time AI Interview Simulator & Experience Lab
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-100 mt-1">
            Job Experience & Technical Interview Copilot
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Simulate high-pressure FAANG System Architecture, Wall Street Quant, and YC Founder interviews with live voice prompts, STAR scoring, and filler word detection.
          </p>
        </div>

        {/* Persona Selector Chips */}
        <div className="flex items-center gap-2 overflow-x-auto">
          {INTERVIEW_PROFILES.map((prof) => (
            <button
              key={prof.id}
              onClick={() => handleSelectProfile(prof)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeProfile.id === prof.id
                  ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/50 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              <span>{prof.interviewerAvatar}</span>
              <span>{prof.roleTitle.split(' ')[0]} {prof.roleTitle.split(' ')[1]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interviewer Chamber & Response Box (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Interviewer Persona Card */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 backdrop-blur-md shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 via-slate-900 to-teal-500/20 border border-emerald-500/40 text-2xl shadow-md">
                  {activeProfile.interviewerAvatar}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-100 text-sm sm:text-base">{activeProfile.interviewerName}</h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-emerald-300 border border-slate-700">
                      {activeProfile.difficulty}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {activeProfile.interviewerTitle} • {activeProfile.companyArchetype}
                  </p>
                </div>
              </div>

              <button
                onClick={handleSpeakQuestion}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
                title="Speak Question"
              >
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Read Question</span>
              </button>
            </div>

            {/* Question Box */}
            <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-800 relative">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-2">
                <span className="text-emerald-400 font-bold">
                  QUESTION {currentQuestionIndex + 1} OF {activeProfile.questions.length}
                </span>
                <span className="uppercase font-semibold px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                  {currentQuestion.category}
                </span>
              </div>
              <p className="text-sm sm:text-base font-semibold text-slate-100 leading-relaxed">
                "{currentQuestion.question}"
              </p>
            </div>

            {/* Response Input Area */}
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold uppercase text-slate-300 flex items-center gap-1.5">
                  <MessageSquareQuote className="w-4 h-4 text-emerald-400" /> Your Candidate Answer:
                </label>
                <button
                  onClick={handleInsertSample}
                  className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 font-mono"
                >
                  <Sparkles className="w-3 h-3" /> Load Sample Master Answer
                </button>
              </div>

              <div className="relative">
                <textarea
                  rows={6}
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Structure your answer using the STAR methodology (Situation, Task, Action, Result). State concrete technologies, architectural trade-offs, and quantified metrics..."
                  className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 leading-relaxed resize-none"
                />
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  onClick={handleToggleRecord}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    isRecording
                      ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/20'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                  }`}
                >
                  {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-emerald-400" />}
                  <span>{isRecording ? 'Listening (Click to Stop)' : 'Speak via Mic'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setUserAnswer('');
                      setEvaluationResult(null);
                    }}
                    className="px-3 py-2 rounded-xl text-xs bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800"
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleEvaluateAnswer}
                    disabled={!userAnswer.trim() || isEvaluating}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5 fill-slate-950" />
                    <span>{isEvaluating ? 'Evaluating Rubric...' : 'Submit & Score Answer'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* AI Rubric Feedback Card (Shows after submit) */}
          {evaluationResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-5 rounded-2xl border backdrop-blur-md shadow-xl space-y-4 ${
                evaluationResult.passed
                  ? 'bg-emerald-950/30 border-emerald-500/40'
                  : 'bg-amber-950/30 border-amber-500/40'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2">
                  {evaluationResult.passed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                  )}
                  <h3 className="font-bold text-sm text-slate-100">
                    {evaluationResult.passed ? 'Round Passed • Offer Benchmark Met' : 'Needs Revision • Key Gaps Detected'}
                  </h3>
                </div>
                <button
                  onClick={handleNextQuestion}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-sm transition-all"
                >
                  <span>Next Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Feedback Text */}
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {evaluationResult.feedback}
              </p>

              {/* Keyword Badges */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <span className="text-[11px] font-mono font-bold uppercase text-slate-400 block">
                  Domain Concept Audit:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {evaluationResult.matchedKeywords.map((kw, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-950 text-emerald-300 border border-emerald-700">
                      ✓ {kw}
                    </span>
                  ))}
                  {evaluationResult.missingKeywords.map((kw, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-900 text-slate-500 border border-slate-800">
                      ✗ {kw}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </div>

        {/* Right Column: Live Scoring Radar & STAR Tracker (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Real-time Scoring Scoreboard */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 backdrop-blur-md shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-slate-100">Live Interview Telemetry</h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                FAANG BAR
              </span>
            </div>

            {/* Main Score Meters */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                  Technical Accuracy
                </span>
                <div className="text-2xl sm:text-3xl font-display font-extrabold text-emerald-400 mt-1">
                  {evaluationResult ? `${evaluationResult.accuracyScore}%` : '--'}
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    style={{ width: `${evaluationResult ? evaluationResult.accuracyScore : 0}%` }}
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                  Delivery Confidence
                </span>
                <div className="text-2xl sm:text-3xl font-display font-extrabold text-cyan-400 mt-1">
                  {evaluationResult ? `${evaluationResult.confidenceScore}%` : '--'}
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                  <div
                    style={{ width: `${evaluationResult ? evaluationResult.confidenceScore : 0}%` }}
                    className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                  />
                </div>
              </div>
            </div>

            {/* STAR Framework Live Checklist */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-slate-300 uppercase">STAR Methodology Radar</span>
                <span className="text-[10px] font-mono text-emerald-400">FAANG Standard</span>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className={`flex items-center justify-between p-2 rounded-lg border ${
                  evaluationResult?.starMet.situation ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span className="font-medium">S - Situation (Context & Scale)</span>
                  {evaluationResult?.starMet.situation ? <Check className="w-4 h-4 text-emerald-400" /> : <span className="text-slate-600 font-mono">--</span>}
                </div>

                <div className={`flex items-center justify-between p-2 rounded-lg border ${
                  evaluationResult?.starMet.task ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span className="font-medium">T - Task (Core Engineering Goal)</span>
                  {evaluationResult?.starMet.task ? <Check className="w-4 h-4 text-emerald-400" /> : <span className="text-slate-600 font-mono">--</span>}
                </div>

                <div className={`flex items-center justify-between p-2 rounded-lg border ${
                  evaluationResult?.starMet.action ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span className="font-medium">A - Action (Architectural Levers)</span>
                  {evaluationResult?.starMet.action ? <Check className="w-4 h-4 text-emerald-400" /> : <span className="text-slate-600 font-mono">--</span>}
                </div>

                <div className={`flex items-center justify-between p-2 rounded-lg border ${
                  evaluationResult?.starMet.result ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <span className="font-medium">R - Result (Quantified Metrics)</span>
                  {evaluationResult?.starMet.result ? <Check className="w-4 h-4 text-emerald-400" /> : <span className="text-slate-600 font-mono">--</span>}
                </div>
              </div>
            </div>

            {/* Filler Words & Cadence Meter */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
              <div>
                <span className="text-[10px] font-mono text-slate-500 uppercase block font-bold">Filler Word Count</span>
                <span className="font-mono font-bold text-slate-200 mt-0.5 block">
                  {evaluationResult ? `${evaluationResult.fillerWordsCount} fillers detected` : 'Ready to analyze'}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-slate-500 uppercase block font-bold">Pacing Status</span>
                <span className="font-mono font-bold text-emerald-400 mt-0.5 block">
                  {evaluationResult && evaluationResult.fillerWordsCount < 3 ? 'Optimal Pace' : 'Balanced'}
                </span>
              </div>
            </div>
          </div>

          {/* Session Progress Radar */}
          <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 backdrop-blur-md space-y-3">
            <h3 className="font-bold text-xs font-mono uppercase tracking-wider text-slate-200">
              Session Question History ({questionHistory.length})
            </h3>

            {questionHistory.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">
                No evaluated rounds yet. Submit your first answer to start building your scorecard.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {questionHistory.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                    <span className="text-slate-300 truncate max-w-[200px]">
                      Q{idx + 1}: {item.question}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-emerald-400">{item.score}%</span>
                      {item.passed ? (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800">
                          PASS
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-amber-950 text-amber-300 border border-amber-800">
                          REV
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
