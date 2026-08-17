import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy Gemini SDK client initialization
let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    genAIClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString(),
    });
  });

  // 1. Dynamic Problem Solver AI Endpoint
  app.post('/api/gemini/solve', async (req, res) => {
    try {
      const { prompt, domain } = req.body;

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const ai = getGenAI();

      const systemPrompt = `You are AURA-X Universal Knowledge & Solver Engine, a world-class scientist, financial quantitative architect, and senior staff engineer.
Given a user query or problem statement across STEM (Physics, Quantum, Chemistry), Commerce (DCF, Valuation, CAPM, Micro/Macroeconomics), or Computer Science (Algorithms, System Architecture, AI/ML), you must solve it rigorously and generate a comprehensive structured JSON response.

Return a valid JSON object strictly matching this schema:
{
  "id": "dyn-prob-unique-id",
  "title": "Clear, High-Impact Title",
  "domain": "physics" | "chemistry" | "finance" | "algorithms" | "system-design",
  "category": "Discipline Category (e.g., Quantum Mechanics, Corporate Finance, Distributed Systems)",
  "difficulty": "Foundational" | "Advanced" | "Mastery",
  "summary": "2-sentence executive summary of the solution and governing principles.",
  "problemStatement": "Detailed, formal statement of the problem and target solution.",
  "formulaDisplay": "Primary governing formula (e.g., Enterprise Value = PV(FCF) + PV(Terminal Value))",
  "primaryMetric": "Name of the primary metric calculated (e.g. Equilibrium Output, Ground State Energy, Min Latency)",
  "primaryValue": "Calculated value (string or number, e.g. '$142.8M' or '4.18 eV' or '12.4 ms')",
  "unit": "Unit of measurement (e.g. '$M', 'eV', 'ms', 'mol/L*s', 'ops/sec')",
  "metrics": [
    { "name": "Metric Name", "value": "Metric Value with Unit" }
  ],
  "variables": [
    {
      "key": "varKey1",
      "label": "Variable Label",
      "min": 1,
      "max": 100,
      "step": 1,
      "value": 20,
      "unit": "Unit",
      "description": "Explanation of what this parameter controls."
    }
  ],
  "eli5": {
    "title": "Kid-Friendly Simple Title",
    "analogy": "A brilliant real-world physical or everyday analogy explaining the core intuition.",
    "simplePoints": [
      "Key intuitive point 1 in plain English",
      "Key intuitive point 2",
      "Key intuitive point 3"
    ],
    "kidExample": "Concrete 5th-grade example with numbers or everyday objects."
  },
  "expert": {
    "theoreticalFoundation": "Rigorous theoretical justification with first-principles derivation overview.",
    "formalEquations": [
      "LaTeX or mathematical equation 1",
      "LaTeX or mathematical equation 2"
    ],
    "derivationSteps": [
      "Step 1: Formal setup and boundary definition",
      "Step 2: Differential/algebraic transformation",
      "Step 3: Solution of state variables and equilibrium convergence"
    ],
    "edgeCasesAndAssumptions": [
      "Assumption / boundary condition 1",
      "Asymptotic limit / failure mode 2"
    ],
    "academicReference": "Formal academic or industry seminal paper citation."
  },
  "flowchart": {
    "nodes": [
      { "id": "1", "label": "Initial State / Input Definition", "type": "start", "details": "Step description" },
      { "id": "2", "label": "Transformation / Execution Phase", "type": "calc", "details": "Calculation step" },
      { "id": "3", "label": "Convergence / Boundary Check", "type": "decision", "details": "Validation logic" },
      { "id": "4", "label": "Optimal Solution Converged", "type": "result", "details": "Final output" }
    ]
  },
  "codeSnippet": {
    "language": "python",
    "code": "# Runnable standalone simulation code\\ndef solve():\\n    # Implementation\\n    pass\\n",
    "explanation": "Brief explanation of how the code executes the algorithmic / numerical model."
  },
  "chartData": [
    { "x": 1, "y": 10 },
    { "x": 2, "y": 25 },
    { "x": 3, "y": 45 },
    { "x": 4, "y": 70 },
    { "x": 5, "y": 95 }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Solve this problem thoroughly and output the complete JSON object:\n\nUser Problem Query: "${prompt}"\nTarget Domain Preference: "${domain || 'all'}"`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text || '{}';
      const parsedData = JSON.parse(responseText);

      // Ensure id exists
      if (!parsedData.id) {
        parsedData.id = `ai-gen-${Date.now()}`;
      }

      return res.json({
        success: true,
        data: parsedData,
      });
    } catch (error: any) {
      console.error('Error in /api/gemini/solve:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to solve problem using Gemini API',
      });
    }
  });

  // 2. Storyboard Generator AI Endpoint
  app.post('/api/gemini/storyboard', async (req, res) => {
    try {
      const { prompt, style, aspectRatio } = req.body;

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const ai = getGenAI();

      const systemPrompt = `You are an Oscar-winning Director and AI Video Production Architect.
Create a cinematic 3-to-4 scene video storyboard based on the user's prompt.
Return a valid JSON object matching:
{
  "projectTitle": "Title of Project",
  "aspectRatio": "16:9" | "9:16" | "1:1" | "21:9",
  "scenes": [
    {
      "id": "scene-1",
      "sceneNumber": 1,
      "title": "Scene 1 Headline",
      "promptText": "Runway Gen-3 / Sora visual prompt with camera movement, volumetric lighting, and subject action",
      "cameraAngle": "Ultra-Wide Establishing" | "Dolly Zoom (Vertigo)" | "Close-Up Emotional" | "Drone 360 Orbit" | "Low-Angle Hero" | "FPV Speed Dive" | "Macro Lens Detail",
      "lightingMood": "Cyberpunk Neon Glow" | "Golden Hour Sun-Drenched" | "Cinematic Noir High-Contrast" | "Studio Clean Key Light" | "Bioluminescent Sci-Fi" | "Moody Atmospheric Mist",
      "lensType": "16mm Anamorphic" | "35mm Street Prime" | "50mm Human Eye" | "85mm Cinematic Portrait" | "100mm Telephoto Macro",
      "durationSec": 4.0,
      "voiceoverScript": "Engaging, synchronized voiceover narrative sentence.",
      "motionIntensity": 6,
      "transitionType": "Cross-Dissolve" | "Glitch Warp" | "Whip Pan",
      "visualElements": ["Atmospheric volumetric rays", "Anamorphic bokeh"],
      "canvasPreset": "cybercore" | "celestial" | "hologram"
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Generate a complete multi-scene video storyboard for this concept:\nPrompt: "${prompt}"\nPreferred Style: "${style || 'Cinematic Sci-Fi'}"\nAspect Ratio: "${aspectRatio || '16:9'}"`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          temperature: 0.4,
        },
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);

      return res.json({
        success: true,
        data: parsed,
      });
    } catch (error: any) {
      console.error('Error in /api/gemini/storyboard:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to generate storyboard with Gemini',
      });
    }
  });

  // 3. Interview Scoring & Rubric AI Endpoint
  app.post('/api/gemini/interview-evaluate', async (req, res) => {
    try {
      const { role, question, answer, idealKeywords } = req.body;

      if (!answer || typeof answer !== 'string' || !answer.trim()) {
        return res.status(400).json({ error: 'Answer is required' });
      }

      const ai = getGenAI();

      const systemPrompt = `You are a Senior Principal Interviewer at a Tier-1 Tech Company (FAANG) and Elite Quantitative Fund.
Evaluate candidate interview responses strictly according to the STAR methodology (Situation, Task, Action, Result), technical precision, architectural depth, and quantified business impact.

Return a valid JSON object matching:
{
  "accuracyScore": 88,
  "confidenceScore": 92,
  "starMet": {
    "situation": true,
    "task": true,
    "action": true,
    "result": true
  },
  "matchedKeywords": ["Distributed Concurrency", "gRPC", "p99 Latency"],
  "missingKeywords": ["Cache Invalidation", "Backpressure"],
  "fillerWordsCount": 1,
  "feedback": "Detailed, constructive, high-level feedback highlighting strengths and exact architectural recommendations for improvement.",
  "passed": true
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Evaluate this interview response:\nRole: "${role}"\nQuestion: "${question}"\nCandidate Answer: "${answer}"\nExpected Domain Keywords: ${JSON.stringify(idealKeywords || [])}`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);

      return res.json({
        success: true,
        data: parsed,
      });
    } catch (error: any) {
      console.error('Error in /api/gemini/interview-evaluate:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to evaluate interview response',
      });
    }
  });

  // 4. Resume Bullet Transformer AI Endpoint
  app.post('/api/gemini/resume-transform', async (req, res) => {
    try {
      const { rawBullet, targetRole } = req.body;

      if (!rawBullet || typeof rawBullet !== 'string' || !rawBullet.trim()) {
        return res.status(400).json({ error: 'Raw bullet is required' });
      }

      const ai = getGenAI();

      const systemPrompt = `You are an Executive Tech Career Coach and ATS Algorithm Specialist.
Transform passive, weak resume bullet points into elite Google XYZ formula statements: "Accomplished [X] as measured by [Y] by doing [Z]".
Inject high-velocity active verbs, concrete technical levers, and quantified metrics (latency reduction, $ revenue, throughput scale).

Return a valid JSON object matching:
{
  "improvedBullet": "Engineered high-throughput Go & gRPC microservice pipelines serving 5.8M daily active requests, cutting p99 latency by 58% (140ms → 59ms) with zero downtime.",
  "metricType": "Quantified Scale & Latency (Google XYZ Formula: Accomplished X by doing Y measured by Z)",
  "impactScore": 98,
  "matchedKeywords": ["High-Throughput", "Latency Reduction", "gRPC / Go", "System Scalability"],
  "analysisNote": "Replaced passive phrasing with strong leadership verbs, injected concrete p99 latency figures, and targeted key ATS keywords for the target role."
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `Transform this bullet point:\nTarget Role: "${targetRole}"\nOriginal Raw Bullet: "${rawBullet}"`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          temperature: 0.3,
        },
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);

      return res.json({
        success: true,
        data: parsed,
      });
    } catch (error: any) {
      console.error('Error in /api/gemini/resume-transform:', error);
      return res.status(500).json({
        success: false,
        error: error?.message || 'Failed to transform resume bullet',
      });
    }
  });

  // Vite middleware for development vs static serve for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AURA-X Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
