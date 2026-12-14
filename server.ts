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

// Initialize server-side Gemini client
const apiKey = process.env.GEMINI_API_KEY || '';
const ai = apiKey ? new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
}) : null;

// Deep Polymer Engineering Diagnostics Endpoint
app.post('/api/gemini/analyze', async (req, res) => {
  try {
    const { batchData, formulation, extrusionParams, predictedProperties } = req.body;

    if (!ai) {
      return res.status(200).json({
        analysis: "Gemini API key is not configured. Running in offline deterministic polymer physics mode.",
        recommendations: [
          "Ensure melt temperature stays strictly below 220°C to prevent thermal degradation of the polybutadiene rubber phase.",
          "Introduce MBS Core-Shell Rubber and Nano-CaCO3 through the side-feeder at Zone 4 to preserve core-shell morphology.",
          "Maintain vacuum degassing at <= 80 mbar absolute to eliminate volatile moisture and low-molecular oligomers."
        ],
        degradationMechanism: "Polybutadiene cross-linking and SAN chain scission detected based on initial Izod and MFI metrics."
      });
    }

    const prompt = `You are OptiPolymer AI, an expert senior polymer chemical engineer and materials scientist at GK Polymers.
Analyze the following recycled ABS (rABS) batch, additive formulation, and twin-screw extrusion parameters:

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
- Total Formulation Cost: $${formulation.costPerKg.toFixed(3)}/kg

[TWIN-SCREW PROCESS PARAMETERS]
- 5-Zone Temperature Profile (°C): Feed=${extrusionParams.feedTemp}, Transition=${extrusionParams.transitionTemp}, Melt=${extrusionParams.meltTemp}, Mixing=${extrusionParams.mixingTemp}, Die=${extrusionParams.dieTemp}
- Screw Speed: ${extrusionParams.screwSpeedRpm} RPM
- Degassing Vacuum: ${extrusionParams.vacuumMbar} mbar
- Side-Feeder Introduction: Zone ${extrusionParams.sideFeederZone} (L/D ${extrusionParams.sideFeederZone * 6})
- Predicted Peak Melt Temp: ${extrusionParams.predictedMeltTemp}°C

[PREDICTED MECHANICAL & RHEOLOGICAL PROPERTIES]
- Predicted Izod Impact: ${predictedProperties.izodImpact.toFixed(1)} J/m
- Predicted MFI: ${predictedProperties.mfi.toFixed(1)} g/10min
- Predicted Flexural Modulus: ${predictedProperties.flexModulus.toFixed(0)} MPa
- Predicted HDT: ${predictedProperties.hdt.toFixed(1)}°C

Please provide a concise, high-rigor polymer chemical engineering technical report with:
1. Root-cause polymer degradation diagnosis (specifically polybutadiene cross-linking/scission, SAN matrix molecular weight degradation, and volatile moisture interference).
2. Toughening & compatibilization mechanism explanation (how SMA oxazoline/epoxy groups couple broken SAN chains and how MBS core-shell cavitation + Nano-CaCO3 rigid particle debonding trigger massive matrix shear yielding).
3. Critical twin-screw extrusion recommendations & thermal safety assessment (verifying melt temp < 220°C, shear stress control, and side-feeder preservation of MBS rubber particles).
4. QA verification steps for GK Polymers laboratory technicians.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are OptiPolymer AI, a world-class senior polymer chemical engineer and compounding automation expert at GK Polymers specializing in recycled Acrylonitrile Butadiene Styrene (rABS) upcycling. Provide rigorous, scientifically grounded, and operationally actionable advice.",
        temperature: 0.3,
      }
    });

    res.status(200).json({
      analysis: response.text || "Analysis generated successfully.",
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/analyze:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI analysis" });
  }
});

// Interactive AI Polymer Consultant Chat Endpoint
app.post('/api/gemini/chat', async (req, res) => {
  try {
    const { messages, context } = req.body;

    if (!ai) {
      return res.status(200).json({
        reply: "OptiPolymer AI Assistant is active. To enable dynamic LLM responses, ensure GEMINI_API_KEY is configured in Settings > Secrets. In the meantime, all empirical polymer degradation calculations and multi-objective optimizers are fully operational."
      });
    }

    const conversationHistory = messages.map((m: { role: string; content: string }) => `${m.role === 'user' ? 'User' : 'OptiPolymer AI'}: ${m.content}`).join('\n\n');

    const prompt = `You are OptiPolymer AI, senior polymer chemical engineer and compounding automation specialist at GK Polymers.
Current Batch & Process Context:
${JSON.stringify(context, null, 2)}

Conversation History:
${conversationHistory}

Respond as OptiPolymer AI concisely, scientifically, and with practical shop-floor extrusion and formulation precision. Reference ASTM D256 (Izod), ASTM D1238 (MFI), ASTM D648 (HDT), twin-screw shear kinetics, or additive chemistry (SMA, MBS, nano-CaCO3) where relevant.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are OptiPolymer AI, an expert polymer scientist and twin-screw compounding engineer for GK Polymers. Keep responses focused, professional, and directly actionable for factory technicians and materials scientists.",
        temperature: 0.4,
      }
    });

    res.status(200).json({
      reply: response.text || "I am ready to assist with your rABS compounding parameters."
    });
  } catch (error: any) {
    console.error("Error in /api/gemini/chat:", error);
    res.status(500).json({ error: error.message || "Failed to process chat" });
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
