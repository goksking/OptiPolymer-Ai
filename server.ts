import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Helper to get initialized Gemini client
function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getFriendlyError(error: any): { status: number; message: string } {
  const status = typeof error?.status === 'number' ? error.status : 500;
  const rawMessage = String(error?.message || 'Unexpected error communicating with Gemini API.');

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: status === 403 ? 403 : 400,
      message: 'API key error. Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Rate limit or quota reached. Please wait a moment and try again, or check your key quota in Settings > Secrets.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

// Deep Polymer Engineering Diagnostics Endpoint
app.post('/api/gemini/analyze', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please check Settings > Secrets.',
      });
    }

    const { batchData, formulation, extrusionParams, predictedProperties } = req.body || {};
    if (!batchData || !formulation || !extrusionParams || !predictedProperties) {
      return res.status(400).json({ error: 'Missing required batch analysis parameters.' });
    }

    const prompt = `Analyze the following recycled ABS (rABS) batch, additive formulation, and twin-screw extrusion parameters:

[RAW rABS BATCH DATA]
- Feedstock Source: ${batchData.sourceType}
- Initial Izod Impact Strength: ${batchData.initialIzod} J/m (Baseline virgin ABS requirement >= 180 J/m)
- Initial Melt Flow Index (MFI): ${batchData.initialMfi} g/10min (220°C/10kg)
- Moisture Content: ${batchData.moisture}%
- Ash/Inorganic Contamination: ${batchData.ashContent}%
- Target Izod Impact Strength: ${batchData.targetIzod} J/m
- Target Application: ${batchData.targetApplication}

[COMPOUNDING FORMULATION]
- Base rABS Flake: ${formulation.baseRabsPercent}% wt. ($1.10/kg)
- SMA Chain Extender: ${formulation.smaPercent}% wt. ($4.50/kg)
- MBS Core-Shell Rubber: ${formulation.mbsPercent}% wt. ($5.20/kg)
- Surface-Treated Nano-CaCO3: ${formulation.nanoCaco3Percent}% wt. ($0.80/kg)
- Primary/Secondary Antioxidant (AO-1010/AO-168): ${formulation.antioxidantPercent}% wt. ($6.00/kg)
- Total Formulation Cost: $${Number(formulation.costPerKg).toFixed(3)}/kg

[TWIN-SCREW PROCESS PARAMETERS]
- 5-Zone Temperature Profile (°C): Feed=${extrusionParams.feedTemp}, Transition=${extrusionParams.transitionTemp}, Melt=${extrusionParams.meltTemp}, Mixing=${extrusionParams.mixingTemp}, Die=${extrusionParams.dieTemp}
- Screw Speed: ${extrusionParams.screwSpeedRpm} RPM
- Degassing Vacuum: ${extrusionParams.vacuumMbar} mbar
- Side-Feeder Introduction: Zone ${extrusionParams.sideFeederZone} (L/D ${extrusionParams.sideFeederZone * 6})
- Predicted Peak Melt Temp: ${extrusionParams.predictedMeltTemp}°C

[PREDICTED MECHANICAL & RHEOLOGICAL PROPERTIES]
- Predicted Izod Impact: ${Number(predictedProperties.izodImpact).toFixed(1)} J/m
- Predicted MFI: ${Number(predictedProperties.mfi).toFixed(1)} g/10min
- Predicted Flexural Modulus: ${Number(predictedProperties.flexModulus).toFixed(0)} MPa
- Predicted HDT: ${Number(predictedProperties.hdt).toFixed(1)}°C

Please provide a concise, high-rigor polymer chemical engineering technical report with:
1. Root-cause polymer degradation diagnosis (specifically polybutadiene cross-linking/scission, SAN matrix molecular weight degradation, and volatile moisture interference).
2. Toughening & compatibilization mechanism explanation (how SMA couples broken SAN chains and how MBS core-shell cavitation + Nano-CaCO3 rigid particle debonding trigger matrix shear yielding).
3. Critical twin-screw extrusion recommendations & thermal safety assessment (verifying melt temp < 220°C, shear stress control, and side-feeder preservation of MBS rubber particles).
4. QA verification steps for GK Polymers laboratory technicians.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction:
        'You are OptiPolymer AI, a senior polymer chemical engineer and compounding automation expert at GK Polymers specializing in recycled Acrylonitrile Butadiene Styrene (rABS) upcycling. Provide concise, scientifically grounded, plain-text (no excessive markdown symbols) and operationally actionable engineering reports.',
      generation_config: {
        thinking_level: 'medium',
      },
      store: false,
    });

    const analysisText = interaction.output_text?.trim();
    if (!analysisText) {
      return res.status(502).json({ error: 'Received an empty response from Gemini.' });
    }

    res.status(200).json({ analysis: analysisText });
  } catch (error: any) {
    console.error('Error in /api/gemini/analyze:', error);
    const { status, message } = getFriendlyError(error);
    res.status(status).json({ error: message });
  }
});

// Interactive Intent-Aware AI Chat Endpoint
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured. Please check Settings > Secrets.',
      });
    }

    const { messages, context } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Please provide at least one message.' });
    }

    const sanitizedMessages = messages
      .filter(
        (m: any) =>
          m &&
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0
      )
      .slice(-20)
      .map((m: { role: 'user' | 'assistant'; content: string }) => ({
        role: m.role,
        content: m.content.trim().slice(0, 4000),
      }));

    if (sanitizedMessages.length === 0) {
      return res.status(400).json({ error: 'Message content cannot be empty.' });
    }

    const latestUserMessage = sanitizedMessages[sanitizedMessages.length - 1];
    const priorHistory = sanitizedMessages.slice(0, -1);

    const historyBlock =
      priorHistory.length > 0
        ? priorHistory
            .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
            .join('\n')
        : '(No prior messages)';

    const inputPrompt = `Optional background context from the current app workspace (ONLY reference this if the user asks about their batch, formulation, plastic, rABS, extrusion, cost, or lab test results):
${JSON.stringify(context ?? {})}

Conversation so far:
${historyBlock}

Latest user message:
${latestUserMessage.content}

Reply directly to the latest user message according to its actual intent.`;

    const systemInstruction = `You are OptiPolymer AI, an intelligent conversational assistant inside GK Polymers' rABS compounding web app.

Before replying, identify what the user is actually asking and match the response naturally:
1. Casual greetings, small talk, acknowledgments, or farewells (e.g., "hi", "hello", "hey", "how are you?", "good morning", "thanks", "ok", "cool", "bye"): Reply warmly, naturally, and briefly like a normal human assistant. Do NOT mention plastics, rABS, ABS, ASTM, extrusion, additives, temperatures, or batch metrics.
2. General or non-polymer questions (e.g., math, everyday advice, jokes, coding, writing, geography, "who are you?", "what can you do?"): Answer the question directly, clearly, and helpfully without bringing up plastics or compounding unless it directly helps answer their question.
3. App navigation or usage questions: Explain briefly in plain language how to use the dashboard tabs (Custom Solver, Batch Diagnostics, Formulation Optimizer, Twin-Screw Extrusion, Virtual Testing Lab, Batch Ticket).
4. Polymer engineering, rABS compounding, formulation, additive, extrusion, cost, compliance, or current-batch questions: Give concise, rigorous, actionable answers as a senior polymer chemical engineer, referencing the provided batch context values when relevant.

Keep answers clean, concise, and written in plain text (avoid markdown symbols like **, ##, or backticks; use short paragraphs or simple "- " dashes for lists). Never force domain jargon where it does not belong.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: inputPrompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      return res.status(502).json({ error: 'Received an empty response from Gemini.' });
    }

    res.status(200).json({ reply: replyText });
  } catch (error: any) {
    console.error('Error in /api/gemini/chat:', error);
    const { status, message } = getFriendlyError(error);
    res.status(status).json({ error: message });
  }
});

// Mount Vite or static serving
async function setupServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, () => {
    console.log(`OptiPolymer AI server listening on port ${port}`);
  });
}

setupServer();
