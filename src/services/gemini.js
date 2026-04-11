import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  console.error("Gemini API key is missing! Please check your .env file and ensure it starts with VITE_GEMINI_API_KEY=");
}
const genAI = new GoogleGenerativeAI(apiKey || '');

export async function analyzeNews({ headline, articleBody, imageUrl, sourceType }) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `You are TruthLens, a fake news detection system with three deep learning models.
Analyze the news content below and return ONLY a valid JSON object.
No markdown, no explanation, no code fences — pure JSON only.

NEWS CONTENT:
- Headline: ${headline}
- Article Body: ${articleBody || 'No article body provided'}
- Image URL: ${imageUrl || 'No image provided'}
- Source Type: ${sourceType}

Source credibility weights:
  "Social Media" → 0.3
  "Established News Site" → 0.85
  "Independent Blog" → 0.5
  "Unknown" → 0.4

Simulate these three models sequentially:

CNN MODEL: Evaluate image for manipulation, reuse, or out-of-context usage.
  → cnnScore: number 0-100 (higher = more likely fake)
  → cnnFinding: string (1 sentence about the image)

RNN MODEL: Analyze text for clickbait, emotional language, no sources, false claims.
  → rnnScore: number 0-100 (higher = more likely fake)
  → rnnFinding: string (1 sentence about the text)

ANN FUSION MODEL: Compute using the formula:
  annScore = (cnnScore×0.3) + (rnnScore×0.5) + ((1−credWeight)×100×0.2)
  where credWeight is from the source credibility weights above.
  verdict = annScore >= 55 ? "FAKE" : "REAL"
  confidence = FAKE → Math.round(annScore) | REAL → Math.round(100 − annScore)
  → annScore: number
  → verdict: "FAKE" or "REAL"
  → confidence: number
  → sourceCredibility: "High" | "Medium" | "Low" | "Unknown"

EXPLAINABILITY: Give 3-5 reason objects based on actual signals found.

Return this exact JSON structure:
{
  "cnnScore": number,
  "cnnFinding": "string",
  "rnnScore": number,
  "rnnFinding": "string",
  "annScore": number,
  "verdict": "FAKE" | "REAL",
  "confidence": number,
  "sourceCredibility": "High" | "Medium" | "Low" | "Unknown",
  "explanations": [
    {
      "reason": "short title",
      "detail": "1 sentence explanation",
      "model": "CNN" | "RNN" | "ANN",
      "type": "fake" | "real"
    }
  ]
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();

  // Strip markdown code fences if present
  let cleaned = responseText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*\n?/, '').replace(/\n?```\s*$/, '');
  }

  try {
    const parsed = JSON.parse(cleaned);

    // Validate required fields
    const required = ['cnnScore', 'cnnFinding', 'rnnScore', 'rnnFinding', 'annScore', 'verdict', 'confidence', 'sourceCredibility', 'explanations'];
    for (const field of required) {
      if (parsed[field] === undefined) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    return parsed;
  } catch (e) {
    console.error('Failed to parse Gemini response:', responseText);
    throw new Error('Failed to parse AI response. Please try again.');
  }
}
