import { onCall, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import * as admin from "firebase-admin";
import * as crypto from "crypto";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Firebase Admin API
admin.initializeApp();
const db = admin.firestore();

// Define Gemini API Key secret
const geminiApiKey = defineSecret("GEMINI_API_KEY");

// Exponentional backoff helper
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchFromGeminiWithRetry(prompt: string, apiKey: string, maxRetries = 3) {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error: any) {
      const isRetryable = error.status === 429 || (error.status >= 500 && error.status < 600);
      
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      
      const delay = Math.pow(2, attempt - 1) * 1000;
      console.warn(`Gemini API Error (Attempt ${attempt}). Retrying in ${delay}ms...`);
      await sleep(delay);
    }
  }
}

export const analyzeNews = onCall(
  { secrets: [geminiApiKey], cors: true }, 
  async (request) => {
    const { headline, articleBody, sourceUrl, sourceType, imageUrl } = request.data;

    // Validate inputs
    if (!headline) {
      throw new HttpsError('invalid-argument', 'The "headline" field is required.');
    }

    // Sanitize inputs
    const sanitize = (text?: string) => text?.replace(/<[^>]*>?/gm, "")?.replace(/\s+/g, " ")?.trim() || "";
    const cleanHeadline = sanitize(headline);
    const cleanBody = sanitize(articleBody);
    
    // Hash based on the body, or fallback to the headline if no body is provided
    const contentToHash = cleanBody.length > 0 ? cleanBody : cleanHeadline;
    const hash = crypto.createHash("sha256").update(contentToHash).digest("hex");

    // Check Cloud Firestore Cache
    const cacheRef = db.collection("cached_analyses").doc(hash);
    const cacheDoc = await cacheRef.get();

    if (cacheDoc.exists) {
      console.log(`Cache hit for Hash: ${hash}`);
      return cacheDoc.data();
    }

    const prompt = `You are TruthLens, a fake news detection system with three deep learning models.
Analyze the news content below and return ONLY a valid JSON object.
No markdown, no explanation, no code fences — pure JSON only.

NEWS CONTENT:
- Headline: ${cleanHeadline}
- Article Body: ${cleanBody || 'No article body provided'}
- Image URL: ${imageUrl || 'No image provided'}
- Source Type: ${sourceType || 'Unknown'}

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

    try {
      console.log(`Cache miss. Calling Gemini for Hash: ${hash}`);
      
      const rawResponse = await fetchFromGeminiWithRetry(prompt, geminiApiKey.value());
      
      // Strip markdown codeblocks
      const cleanJsonStr = rawResponse?.replace(/```(?:json)?\s*\n?/g, "")?.replace(/\n?```\s*$/g, "")?.trim() || "{}";
      const parsedResult = JSON.parse(cleanJsonStr);

      // Validate required fields based on TruthLens schema
      const required = ['cnnScore', 'cnnFinding', 'rnnScore', 'rnnFinding', 'annScore', 'verdict', 'confidence', 'sourceCredibility', 'explanations'];
      for (const field of required) {
        if (parsedResult[field] === undefined) {
            throw new Error(`Missing required field: ${field}`);
        }
      }

      const finalData = {
        ...parsedResult,
        hash,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        sourceUrl,
        sourceType
      };

      // Set it in cache 
      await cacheRef.set(finalData);

      return finalData;

    } catch (error: any) {
      console.error("Analysis Failed:", error);
      throw new HttpsError(
        'internal', 
        'Failed to process the analysis securely. Please try again later.'
      );
    }
});
