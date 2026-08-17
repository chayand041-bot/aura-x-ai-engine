export type AppModule = 'solver' | 'studio' | 'interview' | 'resume';

export type SolverDomain = 
  | 'all'
  | 'physics' 
  | 'chemistry' 
  | 'engineering' 
  | 'finance' 
  | 'economics' 
  | 'accounting' 
  | 'algorithms' 
  | 'system-design' 
  | 'circuits';

export type ExplanationLevel = 'eli5' | 'expert' | 'flowchart';

export interface FlowchartNode {
  id: string;
  label: string;
  type: 'start' | 'process' | 'decision' | 'calc' | 'result';
  details: string;
  x?: number;
  y?: number;
}

export interface FlowchartEdge {
  from: string;
  to: string;
  label?: string;
  condition?: string;
}

export interface VariableInput {
  key: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
}

export interface ProblemItem {
  id: string;
  title: string;
  domain: SolverDomain;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Mastery' | 'Foundational';
  summary: string;
  problemStatement: string;
  formulaDisplay: string;
  variables: VariableInput[];
  computeResult: (vars: Record<string, number>) => {
    primaryValue: number | string;
    unit: string;
    metrics: { name: string; value: string | number }[];
    chartData?: { x: number | string; y: number; label?: string }[];
  };
  eli5: {
    title: string;
    analogy: string;
    simplePoints: string[];
    kidExample: string;
  };
  expert: {
    theoreticalFoundation: string;
    formalEquations: string[];
    derivationSteps: string[];
    edgeCasesAndAssumptions: string[];
    academicReference: string;
  };
  flowchart: {
    nodes: FlowchartNode[];
    edges?: FlowchartEdge[];
  };
  codeSnippet: {
    language: 'python' | 'javascript' | 'typescript';
    code: string;
    explanation?: string;
  };
  isAIGenerated?: boolean;
}

export interface StoryboardScene {
  id: string;
  sceneNumber: number;
  title: string;
  promptText: string;
  cameraAngle: 'Ultra-Wide Establishing' | 'Dolly Zoom (Vertigo)' | 'Close-Up Emotional' | 'Drone 360 Orbit' | 'Low-Angle Hero' | 'FPV Speed Dive' | 'Macro Lens Detail';
  lightingMood: 'Cyberpunk Neon Glow' | 'Golden Hour Sun-Drenched' | 'Cinematic Noir High-Contrast' | 'Studio Clean Key Light' | 'Bioluminescent Sci-Fi' | 'Moody Atmospheric Mist';
  lensType: '16mm Anamorphic' | '35mm Street Prime' | '50mm Human Eye' | '85mm Cinematic Portrait' | '100mm Telephoto Macro';
  durationSec: number;
  voiceoverScript: string;
  motionIntensity: number; // 1-10
  transitionType: 'Cut' | 'Cross-Dissolve' | 'Zoom Glitch' | 'Whip Pan' | 'Particle Dissolve';
  visualElements: string[];
  canvasPreset: string;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  category: 'Technical' | 'System Architecture' | 'Behavioral & Leadership' | 'Financial Modeling' | 'Problem Solving';
  expectedStarFramework: {
    situation: string;
    task: string;
    action: string;
    result: string;
  };
  idealKeywords: string[];
  sampleModelAnswer: string;
  followUp: string;
}

export interface InterviewProfile {
  id: string;
  roleTitle: string;
  companyArchetype: string;
  interviewerName: string;
  interviewerTitle: string;
  interviewerAvatar: string;
  voicePitch: number;
  tone: string;
  difficulty: 'Standard' | 'Challenging' | 'FAANG / Tier 1 Elite';
  questions: InterviewQuestion[];
}

export interface ResumeTransformItem {
  id: string;
  originalBullet: string;
  improvedBullet: string;
  metricType: string;
  impactScore: number;
  matchedKeywords: string[];
  analysisNote: string;
}
