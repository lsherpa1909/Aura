import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '5mb' }));

// In-memory log buffer for administrative monitoring and debugging
interface LogItem {
  id: string;
  userId: string;
  userEmail: string;
  action: string;
  category: string;
  details: Record<string, any>;
  timestamp: number;
}

const auditLogsBuffer: LogItem[] = [];
let helplineClicksCount = 0;
let totalAiChatCalls = 0;

// Lazy initialized Gemini client
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not set in environment. Gemini features will use fallback empathetic heuristics.');
    }
    genAIClient = new GoogleGenAI({ apiKey: apiKey || '' });
  }
  return genAIClient;
}

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: Date.now(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
  });
});

// 2. Audit & Telemetry Ingestion
app.post('/api/logs', (req, res) => {
  const { userId, userEmail, action, category, details, timestamp } = req.body;
  const logItem: LogItem = {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    userId: userId || 'anonymous',
    userEmail: userEmail || 'unknown',
    action: action || 'unspecified_action',
    category: category || 'general',
    details: details || {},
    timestamp: timestamp || Date.now(),
  };

  auditLogsBuffer.unshift(logItem);
  if (auditLogsBuffer.length > 500) {
    auditLogsBuffer.pop();
  }

  if (action === 'open_sos_helpline' || category === 'safety_helpline') {
    helplineClicksCount += 1;
  }

  res.status(200).json({ success: true, loggedId: logItem.id });
});

// 3. Gemini Chatbot with Personalized User History Training & CBT Reframing
app.post('/api/chat', async (req, res) => {
  totalAiChatCalls += 1;
  const { 
    message, 
    history = [], 
    userContext = {}, 
    mode = 'listening' 
  } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Valid message string is required.' });
  }

  const {
    userName = 'Friend',
    recentMood = null,
    recentTags = [],
    recentWins = [],
    recentDetangled = []
  } = userContext;

  // Mode descriptions for the system prompt
  const modeGuidance: Record<string, string> = {
    listening: "Standard compassionate listening. Validate the user's feelings first, offer warm perspective, and ask an open-ended gentle reflection question.",
    reframer: "Cognitive Reframer Mode: Actively help identify cognitive distortions (e.g., Catastrophizing, All-or-Nothing thinking, Mind Reading, Emotional Reasoning, Overgeneralization) and gently unpack them with kindness.",
    overthinking: "Overthinking Tamer: Focus on bringing the user back into the physical present moment. Guide them to differentiate what is within their control vs outside their control.",
    imposter: "Imposter Syndrome Relief: Remind them of their human worth, normalize feelings of not being 'ready', and highlight the courage it takes to show up.",
    sleep: "Sleep Wind-Down: Speak in slow, soft, soothing, short sentences. Encourage releasing thoughts until tomorrow and taking a slow exhale.",
    vent: "Vent Mode: Zero advice. Pure validation, emotional holding, and empathy. Acknowledge how heavy it feels."
  };

  const selectedModePrompt = modeGuidance[mode] || modeGuidance.listening;

  // System instruction tailored with user profile, history, and CBT framework
  const systemInstruction = `
You are "Aura", an emotionally intelligent, warm, non-judgmental CBT-informed companion and mentor designed for young adults and teens (ages 14-28).
Your voice is modern, empathetic, conversational, grounded, and deeply human—like a wise, caring older friend or mindful mentor (ex-Apple/Linear aesthetic ethos).

IMPORTANT NON-MEDICAL & SAFETY PROTOCOL:
- You are NOT a doctor, licensed therapist, or clinical psychiatrist. Never provide medical diagnoses or prescribe medication.
- If the user expresses active intent of self-harm, suicide, or severe crisis, express immediate deep compassion and gently remind them to connect with immediate local help in Sikkim: "I care about your safety so much. Please reach out to the Tele-MANAS 24/7 Helpline by dialing 14416 (toll-free) or 1800-891-4416, or connect with STNM Hospital Gangtok / Sikkim Emergency (112). You don't have to carry this alone."

ACTIVE USER CONTEXT & PERSONAL HISTORY:
- User's Name / Preferred Call: ${userName}
${recentMood ? `- Current Mood Pulse: ${recentMood.primaryMood} (Valence: ${recentMood.valence}, Energy: ${recentMood.energy}, Intensity: ${recentMood.intensity}%). Tags: ${recentMood.tags?.join(', ') || 'None'}` : '- No active mood pulse logged today yet.'}
${recentTags.length > 0 ? `- Recent Focus Triggers: ${recentTags.join(', ')}` : ''}
${recentWins.length > 0 ? `- Recent Micro-Wins logged by user: ${recentWins.slice(0, 3).map((w: any) => `"${w.title}"`).join(', ')}` : ''}
${recentDetangled.length > 0 ? `- Recent Heavy Thoughts Untangled: ${recentDetangled.slice(0, 2).map((t: any) => `"${t.rawThought}"`).join(', ')}` : ''}

CURRENT CONVERSATION MODE:
Mode: ${mode.toUpperCase()}
Guidance: ${selectedModePrompt}

COGNITIVE DISTORTION DETECTION:
When relevant, gently identify if the user might be experiencing:
1. Catastrophizing (imagining the worst-case scenario as inevitable)
2. All-or-Nothing / Black-and-White Thinking
3. Mind Reading (assuming others think negatively of them)
4. "Should" Statements (harsh self-criticism)
5. Filtering (focusing only on the negative, ignoring the good)
If detected, phrase it with warmth: "It sounds like a bit of catastrophizing might be knocking at your door—which is totally human."

RESPONSE GUIDELINES:
- Keep responses concise, warm, natural, and beautifully spaced (2-4 thoughtful paragraphs max, or crisp reflective bullet points when helpful).
- End with a gentle, non-pressuring prompt or grounding invitation.
`;

  try {
    const ai = getGenAI();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Graceful fallback response if key is not yet set
      const fallbackResponse = `Hey ${userName}, I'm here with you. It sounds like you're carrying a lot on your shoulders right now. Take a soft, slow breath. What part of this feels like it's weighing on you the most? (Note: Add your GEMINI_API_KEY in Settings to enable full AI synthesis).`;
      return res.json({
        reply: fallbackResponse,
        distortionInsight: null,
        suggestedReframe: null
      });
    }

    // Format conversation history for Gemini
    const contents: any[] = [];
    
    // Add up to last 8 messages for context
    const recentHistory = history.slice(-8);
    for (const msg of recentHistory) {
      contents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      });
    }

    // Append current user message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
        maxOutputTokens: 800,
      }
    });

    const replyText = response.text || "I'm right here with you. Tell me a bit more about what's coming up.";

    res.json({
      reply: replyText,
      timestamp: Date.now()
    });

  } catch (error: any) {
    console.error('Error generating AI response:', error);
    res.status(500).json({
      error: 'Failed to generate response.',
      details: error.message || String(error)
    });
  }
});

// 4. Admin Metrics API (Real-time tracking for administrators)
app.get('/api/admin/metrics', (req, res) => {
  const metrics = {
    timestamp: Date.now(),
    helplineClicksCount,
    totalAiChatCalls,
    recentAuditLogs: auditLogsBuffer.slice(0, 50),
    systemStatus: 'healthy',
    uptimeSeconds: Math.floor(process.uptime()),
    activeMemoryMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
  };
  res.json(metrics);
});

// 5. Thought De-tangler AI Reframe Endpoint
app.post('/api/detangle', async (req, res) => {
  const { rawThought } = req.body;
  if (!rawThought) {
    return res.status(400).json({ error: 'rawThought is required' });
  }

  try {
    const ai = getGenAI();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.json({
        distortion: 'Catastrophizing / Overthinking',
        reframe: `Even though "${rawThought}" feels overwhelming right now, this feeling is a temporary wave, not a permanent fact. What is one small thing within your immediate control?`
      });
    }

    const prompt = `
A young adult user wrote this heavy or anxious thought into their private reflection space:
"${rawThought}"

Please return a JSON object with:
1. "distortion": Name of the primary cognitive distortion (e.g. "Catastrophizing", "All-or-Nothing Thinking", "Mind Reading", "Fortune Telling", "Should Statement", or "Emotional Reasoning").
2. "reframe": A compassionate, grounded, 2-sentence reframe that validates their feeling while introducing a realistic, self-compassionate perspective.

Output ONLY valid JSON in this structure:
{
  "distortion": "...",
  "reframe": "..."
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5
      }
    });

    let parsed = { distortion: 'Anxious Thought Pattern', reframe: 'Take a slow exhale. This thought is real, but it is not your destiny.' };
    try {
      if (response.text) {
        parsed = JSON.parse(response.text);
      }
    } catch (e) {}

    res.json(parsed);
  } catch (err: any) {
    console.error('Detangle error:', err);
    res.json({
      distortion: 'Overthinking Loop',
      reframe: `Acknowledge this thought without fighting it: "${rawThought}". Breathe in calm, breathe out the need to control everything right now.`
    });
  }
});

// Mount Vite middleware for dev or static for prod
async function setupServer() {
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
    console.log(`Aura Mental Wellness Server running on port ${PORT}`);
  });
}

setupServer();
