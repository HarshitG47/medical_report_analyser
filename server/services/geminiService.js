const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');

// Models to try in order — each has its own separate quota pool.
// gemini-2.0-flash is tried first, then falls back to older models.
const MODEL_PRIORITY = [
  'gemini-2.0-flash',
  'gemini-1.5-flash-8b',
  'gemini-1.0-pro',
];

const FALLBACK_ANALYSIS = {
  summary: [],
  keyFindings: [],
  alerts: [],
  severityLevel: 'Unknown',
  rawResponse: '',
};

// Helper to convert local file to GoogleGenerativeAI inline data
function fileToGenerativePart(filePath, mimeType) {
  return {
    inlineData: {
      data: Buffer.from(fs.readFileSync(filePath)).toString('base64'),
      mimeType,
    },
  };
}

const analysisPrompt = `
You are an expert AI Medical Assistant. Analyze this medical report and provide a structured JSON response.
Do NOT use Markdown formatting (like \`\`\`json) in your response, just return the raw JSON object.

The JSON should have exactly this structure:
{
  "summary": ["string point 1", "string point 2"],
  "keyFindings": [
    { "parameter": "string", "value": "string", "status": "string (e.g., Normal, High, Low)" }
  ],
  "severityLevel": "Normal" | "Moderate" | "Critical",
  "alerts": ["warning 1 if any", "warning 2 if any"]
}

Guidelines:
- "summary": A short list of the most important takeaways from the report.
- "keyFindings": Extract specific test parameters, their values, and status.
- "severityLevel": Classify the overall report severity as "Normal", "Moderate", or "Critical".
- "alerts": Generate alerts for any abnormal or critical findings. If all normal, leave empty.
`;

/**
 * Try to call a single Gemini model. Throws on rate-limit or other errors.
 */
async function callModel(modelName, filePath, fileType, textContent) {
  const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

  // gemini-1.0-pro is text-only — skip image uploads for it
  const isTextOnlyModel = modelName === 'gemini-1.0-pro';

  let model;
  let result;

  if (fileType === 'application/pdf' && textContent) {
    model = ai.getGenerativeModel({ model: modelName });
    const prompt = `${analysisPrompt}\n\nHere is the text extracted from the medical report:\n\n${textContent}`;
    result = await model.generateContent(prompt);
  } else if (isTextOnlyModel) {
    // Can't send an image to a text-only model — skip it
    throw Object.assign(new Error('Text-only model, skipping image'), { skipModel: true });
  } else {
    model = ai.getGenerativeModel({ model: modelName });
    const imagePart = fileToGenerativePart(filePath, fileType);
    result = await model.generateContent([analysisPrompt, imagePart]);
  }

  const responseText = result.response.text();
  const cleanedText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();

  let analysisData;
  try {
    analysisData = JSON.parse(cleanedText);
  } catch {
    console.error(`[Gemini:${modelName}] Failed to parse JSON response`);
    throw new Error('AI returned invalid JSON format');
  }

  analysisData.rawResponse = responseText;
  return analysisData;
}

/**
 * Main entry point — tries each model in priority order.
 * Returns FALLBACK_ANALYSIS if all models fail.
 */
const analyzeReportWithGemini = async (filePath, fileType, textContent = null) => {
  for (const modelName of MODEL_PRIORITY) {
    const MAX_RETRIES = 2;
    const RETRY_DELAY_MS = 35000;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        const result = await callModel(modelName, filePath, fileType, textContent);
        console.log(`[Gemini] Success with model: ${modelName} (attempt ${attempt + 1})`);
        return result;

      } catch (error) {
        // Skip models that can't handle this file type
        if (error.skipModel) {
          console.warn(`[Gemini] Skipping ${modelName}: not suitable for this file type.`);
          break; // try next model
        }

        const isRateLimit =
          error?.status === 429 ||
          (error?.message && (
            error.message.includes('429') ||
            /quota|rate.?limit/i.test(error.message)
          ));

        if (isRateLimit) {
          if (attempt < MAX_RETRIES) {
            console.warn(
              `[Gemini:${modelName}] Rate limit hit (attempt ${attempt + 1}/${MAX_RETRIES + 1}). ` +
              `Retrying in ${RETRY_DELAY_MS / 1000}s…`
            );
            await new Promise(r => setTimeout(r, RETRY_DELAY_MS));
            continue; // retry same model
          } else {
            console.warn(`[Gemini:${modelName}] Quota exhausted after ${MAX_RETRIES + 1} attempts. Trying next model.`);
            break; // try next model
          }
        }

        // Non-rate-limit error — log and try next model
        console.error(`[Gemini:${modelName}] Error: ${error.message}`);
        break;
      }
    }
  }

  // All models exhausted
  console.warn('[Gemini] All models failed or quota exceeded. Returning fallback analysis.');
  return FALLBACK_ANALYSIS;
};

module.exports = { analyzeReportWithGemini };
